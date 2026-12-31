// Google 색인에 올리는 시장. 나머지 검토 시장 페이지는 그대로 열리지만 googlebot에만 noindex로 두고 sitemap에서 뺀다.
// 네이버 등 다른 검색엔진에는 검토 시장을 모두 열고, 네이버에는 /naver/sitemap.xml을 따로 제출한다.
// Google이 사이트 전체를 얕다고 보고 색인을 거둬 간 뒤(2026-10 중순) 수요가 확인된 페이지에 크롤링을 모으려는 것이다.
// 근거: Search Console 실적 3개월(2026-09-21~11-26)에 노출이 5회 이상 잡힌 시장. 승인된 방문자 제보가 있는 시장은 따로 자동 포함한다.
export const SEARCH_FOCUS_MARKET_IDS: ReadonlySet<string> = new Set([
  "market-0b1ee7b765707fb2", // 온양온천시장(온양전통시장)
  "market-389b4a24f06ccd11", // 용인중앙시장
  "market-46fa9022c9bff08d", // 공주산성시장
  "market-2279d714eda1634a", // 정이있는구포시장
  "market-00f8629bf12716ac", // 음성시장
  "market-d8d1a37e4d63609b", // 광명전통시장
  "market-a096b1a38138db75", // 세종전통시장
  "market-f9785614947c1065", // 광장시장
  "market-5207a19f315d3216", // 경동시장
  "market-2adc6a0bdfc73a7b", // 서귀포향토오일시장
  "market-ac45198fd61b05ce", // 부산진시장
  "market-46dd8e03711ba7b6", // 북평민속시장
  "market-989da9eee01d8dda", // 중앙신시장
  "market-54abc96559102d3e", // 경주성동공설시장
  "market-5f7c435508d5a3b5", // 나주목사고을시장
  "market-263aa2113b292a27", // 양동복개상가
  "market-c3983f871839ecc8", // 속초종합중앙시장
  "market-863a810b24632a10", // 서문시장2지구종합상가
]);
