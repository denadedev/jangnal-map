import { describe, expect, it } from "vitest";

import type { PublicMarket } from "./market";
import { filterMarkets, formatDistance, formatMarketTiming, formatMarketType, formatScheduleDates, formatSchedulePattern, getDateRange, getTodayMarkets, sortMarketsByDistance } from "./market-view";

const market: PublicMarket = {
  id: "market",
  name: "테스트시장",
  marketType: "정기시장",
  roadAddress: null,
  lotAddress: null,
  latitude: 37,
  longitude: 127,
  scheduleRaw: "2일+7일",
  schedule: { kind: "digit-pair", days: [2, 7] },
  phone: null,
  hasParking: null,
  referenceDate: null,
  status: "운영",
  statusVerified: true,
  onnuri: null,
  source: { name: "테스트", url: "https://example.com", referenceDate: null },
};

describe("market explorer date semantics", () => {
  it("sorts markets by straight-line distance and keeps missing coordinates last", () => {
    const sorted = sortMarketsByDistance([
      { ...market, id: "far", latitude: 35.1796, longitude: 129.0756 },
      { ...market, id: "missing", latitude: null, longitude: null },
      { ...market, id: "near", latitude: 37.57, longitude: 126.99 },
    ], { latitude: 37.5665, longitude: 126.978 });

    expect(sorted.map((item) => item.id)).toEqual(["near", "far", "missing"]);
  });

  it("formats nearby distances in meters and longer distances in kilometers", () => {
    expect(formatDistance(0.42)).toBe("420m");
    expect(formatDistance(2.34)).toBe("2.3km");
  });

  it("formats normalized schedule patterns for list tags", () => {
    expect(formatSchedulePattern(market)).toBe("2·7일장");
    expect(formatSchedulePattern({ ...market, scheduleRaw: "5일+10일", schedule: { kind: "digit-pair", days: [5, 0] } })).toBe("5·10일장");
    expect(formatSchedulePattern({ ...market, scheduleRaw: "매일", schedule: { kind: "daily" } })).toBe("매일");
    expect(formatSchedulePattern({ ...market, scheduleRaw: "확인 중", schedule: { kind: "unknown", raw: "확인 중" } })).toBe("일정 확인");
  });

  it("explains permanent and periodic market categories in English", () => {
    expect(formatMarketType("상설장", "en")).toBe("Permanent market");
    expect(formatMarketType("상설장+5일장", "en")).toBe("Permanent market + 5-day market");
    expect(formatMarketType("5일장", "en")).toBe("5-day market");
    expect(formatMarketType("상설장+5일장", "ko")).toBe("상설장+5일장");
  });

  it("formats recurring market days as explicit calendar dates", () => {
    expect(formatScheduleDates(market)).toBe("2일·7일·12일·17일·22일·27일");
    expect(formatScheduleDates({ ...market, schedule: { kind: "digit-pair", days: [5, 0] } })).toBe("5일·10일·15일·20일·25일·30일");
    expect(formatScheduleDates({ ...market, schedule: { kind: "digit-pair", days: [1, 6], skipsFirstAfterThirtyFirst: true } }))
      .toBe("1일·6일·11일·16일·21일·26일·31일(31일 장이 선 다음 날 1일은 쉼)");
    expect(formatScheduleDates({ ...market, schedule: { kind: "digit-pair", days: [1, 6], skipsThirtyFirst: true } }))
      .toBe("1일·6일·11일·16일·21일·26일(31일은 장이 서지 않음)");
    expect(formatScheduleDates({ ...market, schedule: { kind: "daily" } })).toBe("매일");
    expect(formatScheduleDates({ ...market, schedule: { kind: "unknown", raw: "확인 중" } })).toBe("일정 확인 필요");
  });

  it("uses all markets without a date range and today and the coming weekend as ranges", () => {
    const sunday = new Date(2026, 8, 6);

    expect(getDateRange("all", sunday)).toBeNull();
    expect(getDateRange("today", sunday)).toEqual({
      start: new Date(2026, 8, 6),
      end: new Date(2026, 8, 6),
    });
    expect(getDateRange("weekend", sunday)).toEqual({
      start: new Date(2026, 8, 12),
      end: new Date(2026, 8, 13),
    });
  });

  it("includes every schedule in all mode and excludes unknown schedules from dated modes", () => {
    const daily = { ...market, id: "daily", scheduleRaw: "매일", schedule: { kind: "daily" as const } };
    const unknown = { ...market, id: "unknown", scheduleRaw: "확인 중", schedule: { kind: "unknown" as const, raw: "확인 중" } };

    expect(filterMarkets([market, daily, unknown], "", null)).toHaveLength(3);
    expect(filterMarkets([market, daily, unknown], "", {
      start: new Date(2026, 8, 8),
      end: new Date(2026, 8, 8),
    })).toEqual([daily]);
  });

  it("can exclude daily markets from jangnal-only date ranges", () => {
    const daily = { ...market, id: "daily", scheduleRaw: "매일", schedule: { kind: "daily" as const } };
    const range = { start: new Date(2026, 8, 7), end: new Date(2026, 8, 7) };

    expect(filterMarkets([market, daily], "", range, { includeDaily: false })).toEqual([market]);
  });

  it("matches an English province alias by address prefix while retaining Korean search", () => {
    const seoul = { ...market, id: "seoul", roadAddress: "서울특별시 중구 시장길 1" };
    const busan = { ...market, id: "busan", roadAddress: "부산광역시 중구 시장길 1" };

    expect(filterMarkets([seoul, busan], "Seoul", null, { regionPrefixes: ["서울특별시"] })).toEqual([seoul]);
    expect(filterMarkets([seoul, busan], "서울", null)).toEqual([seoul]);
  });

  it("shows the next market day for a market open this weekend", () => {
    const today = new Date(2026, 8, 8);
    const range = getDateRange("weekend", today);
    const results = filterMarkets([market], "", range);

    expect(range).toEqual({ start: new Date(2026, 8, 12), end: new Date(2026, 8, 13) });
    expect(results).toEqual([market]);
    expect(formatMarketTiming(results[0], today)).toBe("9/12");
  });

  it("spells out the month for English travelers", () => {
    expect(formatMarketTiming(market, new Date(2026, 8, 8), "en")).toBe("Sep 12");
  });
});

describe("getTodayMarkets", () => {
  it("keeps only markets whose market day is today in Korea, without daily markets", () => {
    const daily = { ...market, id: "daily", schedule: { kind: "daily" as const } };
    const other = { ...market, id: "other", schedule: { kind: "digit-pair" as const, days: [3, 8] as [number, number] } };
    // 2026-11-01 23:30 UTC는 한국 시각 11월 2일 08:30이다.
    const today = getTodayMarkets([market, daily, other], new Date(Date.UTC(2026, 10, 1, 23, 30)));
    expect(today.map((entry) => entry.id)).toEqual(["market"]);
  });
});
