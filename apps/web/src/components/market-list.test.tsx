import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { PublicMarket } from "../lib/market";
import { MarketList } from "./market-list";

const market: PublicMarket = {
  id: "nearby",
  name: "가까운시장",
  marketType: "정기시장",
  roadAddress: "서울특별시 테스트로 1",
  lotAddress: null,
  latitude: 37.01,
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

describe("MarketList", () => {
  it("asks visitors to check a 1·6 market's unconfirmed 31st", () => {
    const pair = { ...market, schedule: { kind: "digit-pair" as const, days: [1, 6] as [number, number] } };
    const props = { selectedId: null, onSelect: () => undefined, onReset: () => undefined, currentLocation: null };
    const { rerender } = render(<MarketList markets={[pair]} referenceDate={new Date(2026, 11, 31)} {...props} />);
    expect(screen.getByText("31일은 시장에 확인하세요")).toBeInTheDocument();

    rerender(<MarketList markets={[pair]} referenceDate={new Date(2027, 0, 1)} {...props} />);
    expect(screen.queryByText("31일은 시장에 확인하세요")).not.toBeInTheDocument();

    rerender(<MarketList markets={[{ ...pair, schedule: { ...pair.schedule, skipsFirstAfterThirtyFirst: true as const } }]} referenceDate={new Date(2026, 11, 31)} {...props} />);
    expect(screen.queryByText("31일은 시장에 확인하세요")).not.toBeInTheDocument();
  });


  it("uses the home selection URL for an unreviewed market", () => {
    render(<MarketList
      markets={[market]}
      referenceDate={new Date(2026, 8, 7)}
      selectedId={null}
      onSelect={() => undefined}
      onReset={() => undefined}
      currentLocation={null}
    />);

    expect(screen.getByRole("link", { name: /가까운시장/ })).toHaveAttribute(
      "href",
      "/?when=all&market=nearby",
    );
  });

  it("uses the canonical detail page for a reviewed market", () => {
    render(<MarketList
      markets={[market]}
      reviewedMarketIds={new Set([market.id])}
      referenceDate={new Date(2026, 8, 7)}
      selectedId={null}
      onSelect={() => undefined}
      onReset={() => undefined}
      currentLocation={null}
    />);

    expect(screen.getByRole("link", { name: /가까운시장/ })).toHaveAttribute(
      "href",
      "/markets/가까운시장-nearby",
    );
  });

  it("labels markets that have visitor stories", () => {
    render(<MarketList
      markets={[market, { ...market, id: "quiet", name: "조용한시장" }]}
      storyCounts={new Map([[market.id, 2]])}
      referenceDate={new Date(2026, 8, 7)}
      selectedId={null}
      onSelect={() => undefined}
      onReset={() => undefined}
      currentLocation={null}
    />);

    expect(screen.getByRole("link", { name: /가까운시장/ })).toHaveTextContent("이야기 2");
    expect(screen.getByRole("link", { name: /조용한시장/ })).not.toHaveTextContent("이야기");
  });

  it("shows straight-line distance when a current location is available", () => {
    render(<MarketList
      markets={[market]}
      referenceDate={new Date(2026, 8, 7)}
      selectedId={null}
      onSelect={() => undefined}
      onReset={() => undefined}
      currentLocation={{ latitude: 37, longitude: 127 }}
    />);

    expect(screen.getByText("1.1km")).toBeInTheDocument();
  });
});
