import { Capacitor } from '@capacitor/core';
import { useStore } from '../store';

/** Store product id for the one-time "Pipalo Plus" unlock (non-consumable). Create the same id in
 *  Google Play Console (In-app products) and App Store Connect (Non-Consumable). */
export const PLUS_PRODUCT_ID = 'app.pipalo.kids.plus';

// Minimal typing for the global that cordova-plugin-purchase installs.
/* eslint-disable @typescript-eslint/no-explicit-any */
const cdv = () => (window as any).CdvPurchase as any;

export const canBuy = () => Capacitor.isNativePlatform();

let ready: Promise<void> | null = null;

const grant = () => useStore.getState().set({ plus: true });

function setup(): Promise<void> {
  if (ready) return ready;
  const C = cdv();
  // Not loaded yet: don't remember this attempt, so the next call tries again.
  if (!C) return Promise.resolve();
  ready = new Promise<void>(resolve => {
    const { store, ProductType, Platform } = C;
    const platform = Capacitor.getPlatform() === 'ios' ? Platform.APPLE_APPSTORE : Platform.GOOGLE_PLAY;
    store.register([{ id: PLUS_PRODUCT_ID, type: ProductType.NON_CONSUMABLE, platform }]);
    store.when()
      .approved((t: any) => t.verify())
      .verified((r: any) => r.finish())
      .finished((t: any) => { if (t.products.some((p: any) => p.id === PLUS_PRODUCT_ID)) grant(); });
    store.initialize([platform]).then(() => {
      // Owned purchases are replayed on startup; reflect the store's answer.
      if (store.owned(PLUS_PRODUCT_ID)) grant();
      resolve();
    }).catch(() => resolve());
  });
  return ready;
}

/** Call once at launch (native only). Re-checks ownership with the store. */
export function initPurchases() {
  if (!canBuy()) return;
  // The plugin script loads after the Cordova bridge is ready.
  const run = () => { setup(); };
  if (cdv()) run(); else document.addEventListener('deviceready', run, { once: true });
  setTimeout(run, 3000);
}

export async function priceLabel(): Promise<string | null> {
  await setup();
  const C = cdv();
  return C?.store.get(PLUS_PRODUCT_ID)?.pricing?.price ?? null;
}

export async function buyPlus(): Promise<string | null> {
  await setup();
  const C = cdv();
  const offer = C?.store.get(PLUS_PRODUCT_ID)?.getOffer();
  if (!offer) return 'The store is not available right now. Please try again later.';
  const err = await offer.order();
  return err ? (err.code === C.ErrorCode.PAYMENT_CANCELLED ? null : err.message) : null;
}

export async function restorePurchases(): Promise<boolean> {
  await setup();
  const C = cdv();
  if (!C) return false;
  await C.store.restorePurchases();
  const ok = !!C.store.owned(PLUS_PRODUCT_ID);
  if (ok) grant();
  return ok;
}
