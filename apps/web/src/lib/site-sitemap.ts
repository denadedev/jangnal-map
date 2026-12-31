import type { MetadataRoute } from "next";

import type { Catalog } from "./catalog/catalog";
import { DAY_PATTERNS } from "./jangnal-landing";
import { getMarketPagePath, SITE_URL } from "./market-seo";
import type { PublicMarket } from "./market";

/** 공통 페이지와 넘겨받은 시장 페이지로 sitemap을 만든다. Google용과 네이버용은 시장 목록만 다르다. */
export function createSiteSitemap(
  { launchRegions, findMarketEditorial, findMarketHighlights }: Catalog,
  markets: PublicMarket[],
): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/onnuri`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/en`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/jangnal`, changeFrequency: "daily", priority: 0.9 },
    ...launchRegions().map((region) => ({ url: `${SITE_URL}/jangnal/${region.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...DAY_PATTERNS.map((pattern) => ({ url: `${SITE_URL}/jangnal/days/${pattern}`, changeFrequency: "daily" as const, priority: 0.7 })),
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.3 },
    ...markets.map((market) => ({
      // 페이지 canonical과 같은 퍼센트 인코딩 주소로 낸다.
      url: `${SITE_URL}${encodeURI(getMarketPagePath(market))}`,
      // 방문자 제보가 승인되면 페이지 내용이 바뀌므로 승인 시각도 후보에 넣는다. 형식은 YYYY-MM-DD로 맞춘다.
      lastModified: [
        market.referenceDate ?? market.source.referenceDate ?? "",
        findMarketEditorial(market.id)!.reviewedAt,
        ...findMarketHighlights(market.id).map((highlight) => highlight.createdAt),
      ].sort().at(-1)?.slice(0, 10),
      changeFrequency: "monthly" as const,
      priority: market.schedule.kind === "digit-pair" ? 0.8 : 0.6,
    })),
  ];
}
