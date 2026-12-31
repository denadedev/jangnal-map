ALTER TABLE "market_schedules" ADD COLUMN "skips_31st" boolean DEFAULT false NOT NULL;--> statement-breakpoint
comment on column market_schedules.skips_31st is '1·6일장이 31일에는 장을 쉬고 다음 날 1일에 여는지 (반야월종합시장)';--> statement-breakpoint
-- 반야월종합시장은 1·6일장이지만 31일에는 장이 서지 않고 다음 날 1일에 연다(전국시장정보 대구 오일장 가이드, 2026-12-31 확인). data/markets.json도 같은 값이다.
-- 빈 DB(CI·로컬)에서는 고칠 행이 없고, 시드가 JSON 값을 넣는다. 다시 돌려도 결과가 같다.
INSERT INTO "sources" ("name", "url")
SELECT '전국시장정보 대구 오일장 가이드', 'https://mapsgo.co.kr/guide/daegu'
WHERE EXISTS (SELECT 1 FROM "markets" WHERE "legacy_id" = 'market-9c6591e35dfa3dbc')
ON CONFLICT ("url") DO NOTHING;
--> statement-breakpoint
UPDATE "market_schedules"
SET "skips_31st" = true,
    "source_id" = (SELECT "id" FROM "sources" WHERE "url" = 'https://mapsgo.co.kr/guide/daegu'),
    "checked_at" = '2026-12-31',
    "updated_at" = now()
WHERE "market_id" = (SELECT "id" FROM "markets" WHERE "legacy_id" = 'market-9c6591e35dfa3dbc');
