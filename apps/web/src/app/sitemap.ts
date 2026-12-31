import type { MetadataRoute } from "next";

import { loadCatalog } from "../lib/catalog/load";
import { createSiteSitemap } from "../lib/site-sitemap";

// 요청 때 메모리의 시장 데이터 스냅샷으로 그린다. 빌드 때는 데이터를 읽지 않는다.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await loadCatalog();
  return createSiteSitemap(catalog, catalog.markets.filter(catalog.isMarketInSearch));
}
