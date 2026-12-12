"use server";

import { dismissUpgradePromo } from "./api/upgrade-promo";

/** Tutup banner upgrade di sidebar sampai login berikutnya. */
export async function dismissUpgradePromoAction(): Promise<void> {
  await dismissUpgradePromo();
}
