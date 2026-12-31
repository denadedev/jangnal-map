import { describe, expect, it, vi } from "vitest";

import { createCatalog } from "../lib/catalog/catalog";
import { loadJsonSnapshot } from "../lib/catalog/json-source";
import { getMarketPagePath, SITE_URL } from "../lib/market-seo";

const snapshot = loadJsonSnapshot();
vi.mock("../lib/catalog/load", () => ({
  loadCatalog: async () => createCatalog({
    ...snapshot,
    highlights: [
      { marketId: "market-389b4a24f06ccd11", name: "백암순대", description: null, category: "specialty", createdAt: "2099-01-02T03:04:05.000Z" },
      { marketId: "market-709aad4bc63dacf7", name: "건어물", description: null, category: "specialty", createdAt: "2099-01-02T03:04:05.000Z" },
    ],
  }),
}));

const { default: sitemap } = await import("./sitemap");
const { default: naverSitemap } = await import("./naver/sitemap");

describe("sitemap", () => {
  it("moves lastModified to the latest approved visitor story, as a YYYY-MM-DD date", async () => {
    const entries = await sitemap();

    expect(entries.find(({ url }) => url === `${SITE_URL}${encodeURI("/markets/용인중앙시장-389b4a24")}`)?.lastModified).toBe("2099-01-02");
  });

  it("adds a reviewed market outside the search focus once it has an approved visitor story", async () => {
    const urls = (await sitemap()).map(({ url }) => url);

    expect(urls).toContain(`${SITE_URL}${encodeURI("/markets/고성오일시장-709aad4b")}`);
    expect(urls).not.toContain(`${SITE_URL}${encodeURI("/markets/곡성기차마을전통시장-63284498")}`);
  });
});

describe("Naver sitemap", () => {
  it("adds every reviewed market page on top of the Google sitemap", async () => {
    const { markets, isMarketIndexable } = createCatalog(snapshot);
    const marketUrls = markets.filter(isMarketIndexable).map((market) => `${SITE_URL}${encodeURI(getMarketPagePath(market))}`);
    const naverUrls = (await naverSitemap()).map(({ url }) => url);
    const googleUrls = (await sitemap()).map(({ url }) => url);

    expect(marketUrls).toHaveLength(92);
    expect(new Set(naverUrls)).toEqual(new Set([...googleUrls, ...marketUrls]));
    expect(new Set(naverUrls)).toHaveLength(naverUrls.length);
    expect(naverUrls).toContain(`${SITE_URL}${encodeURI("/markets/곡성기차마을전통시장-63284498")}`);
  });
});
