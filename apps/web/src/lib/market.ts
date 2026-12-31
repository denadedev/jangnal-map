export type MarketSchedule =
  | { kind: "daily" }
  | { kind: "digit-pair"; days: [number, number]; skipsFirstAfterThirtyFirst?: true; skipsThirtyFirst?: true }
  | { kind: "unknown"; raw: string };

export interface OnnuriMerchantSummary {
  totalCount: number;
  digitalCount: number;
  paperCount: number;
  referenceDate: string;
  source: {
    name: string;
    url: string;
  };
}

export interface PublicMarket {
  id: string;
  name: string;
  marketType: string;
  roadAddress: string | null;
  lotAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  scheduleRaw: string;
  schedule: MarketSchedule;
  scheduleSource?: { name: string; url: string; checkedAt: string };
  phone: string | null;
  hasParking: boolean | null;
  referenceDate: string | null;
  status: "운영" | "폐장";
  statusVerified: boolean;
  onnuri: OnnuriMerchantSummary | null;
  source: {
    name: string;
    url: string;
    referenceDate: string | null;
  };
}
