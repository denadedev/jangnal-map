import type { MetadataRoute } from "next";

import { loadCatalog } from "../../lib/catalog/load";
import { createSiteSitemap } from "../../lib/site-sitemap";

export const dynamic = "force-dynamic";

// 네이버 서치어드바이저에 직접 제출하는 /naver/sitemap.xml. 검토 시장 페이지를 모두 담는다.
// Google에는 noindex인 시장이 섞여 있으므로 robots.txt에는 적지 않는다.
export default async function naverSitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await loadCatalog();
  return createSiteSitemap(catalog, catalog.markets.filter(catalog.isMarketIndexable));
}
