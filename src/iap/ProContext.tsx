import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchProducts, finishTransaction, getAvailablePurchases, requestPurchase, useIAP } from 'expo-iap';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { logIap, logIapFailed, logIapProductsFailed } from '../analytics';
import type { IapRevenue } from '../analytics';
import { retry, toErrorCode } from './retry';

export const REMOVE_ADS_SKU = 'free_ads';
const STORAGE_KEY = 'adFree_v1';

export type PurchaseSource = 'header' | 'bookmark' | 'teaser' | 'expiry_notice' | 'tools' | 'onboarding' | 'settings';

/** Whether the Pro product could be loaded from the store, which a purchase requires. */
export type ProductStatus = 'loading' | 'ready' | 'unavailable';

/** The store data of the Pro product that the purchase flow needs. */
interface StoreProduct {
  displayPrice: string;
  revenue?: IapRevenue;
}

interface ProContextValue {
  isPro: boolean;
  /** False until the persisted Pro state has been read from storage. */
  isProResolved: boolean;
  isPending: boolean;
  price: string | null;
  productStatus: ProductStatus;
  buy: (source: PurchaseSource) => Promise<void>;
  restore: () => Promise<void>;
  /** Loads the product again after it could not be loaded. */
  reloadProduct: () => Promise<void>;
}

const ProContext = createContext<ProContextValue>({
  isPro: false,
  isProResolved: false,
  isPending: false,
  price: null,
  productStatus: 'loading',
  buy: async () => {},
  restore: async () => {},
  reloadProduct: async () => {},
});

export function usePro() {
  return useContext(ProContext);
}

async function loadStoreProduct(): Promise<StoreProduct> {
  const items = await fetchProducts({ skus: [REMOVE_ADS_SKU], type: 'in-app' });
  const item = (items ?? []).find(candidate => candidate.id === REMOVE_ADS_SKU);
  if (!item) throw { code: 'product-not-found' };
  const { displayPrice, price, currency } = item as { displayPrice: string; price?: number | null; currency: string };
  return {
    displayPrice,
    revenue: price == null ? undefined : { value: price, currency },
  };
}

export function ProProvider({ children }: { children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [isProResolved, setIsProResolved] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [product, setProduct] = useState<StoreProduct | null>(null);
  const [productStatus, setProductStatus] = useState<ProductStatus>('loading');
  const purchaseSourceRef = useRef<PurchaseSource | undefined>(undefined);
  // Refs instead of state so the store callbacks always see the current values.
  const productRef = useRef<StoreProduct | null>(null);
  // expo-iap also reports failed product queries through onPurchaseError; only a started purchase counts as failed.
  const isPurchaseInFlightRef = useRef(false);

  const { connected, reconnect } = useIAP({
    onPurchaseSuccess: async purchase => {
      isPurchaseInFlightRef.current = false;
      await finishTransaction({ purchase, isConsumable: false });
      await AsyncStorage.setItem(STORAGE_KEY, '1');
      setIsPro(true);
      setIsPending(false);
      logIap('purchase', purchaseSourceRef.current, productRef.current?.revenue);
    },
    onPurchaseError: error => {
      if (!isPurchaseInFlightRef.current) return;
      isPurchaseInFlightRef.current = false;
      setIsPending(false);
      logIapFailed(toErrorCode(error), purchaseSourceRef.current);
    },
  });

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(v => {
        if (v === '1') setIsPro(true);
      })
      .catch(() => {})
      .finally(() => setIsProResolved(true));
  }, []);

  /** Loads the product with retries. Resolves to the product, or null when the store did not deliver it. */
  const loadProduct = useCallback(async (): Promise<StoreProduct | null> => {
    setProductStatus('loading');
    try {
      const loaded = await retry(loadStoreProduct);
      productRef.current = loaded;
      setProduct(loaded);
      setProductStatus('ready');
      return loaded;
    } catch (error) {
      setProductStatus('unavailable');
      logIapProductsFailed(toErrorCode(error));
      return null;
    }
  }, []);

  useEffect(() => {
    if (connected) loadProduct();
  }, [connected, loadProduct]);

  const buy = useCallback(
    async (source: PurchaseSource) => {
      if (isPending) return;
      purchaseSourceRef.current = source;
      setIsPending(true);

      const isConnected = connected || (await reconnect().catch(() => false));
      if (!isConnected) {
        setIsPending(false);
        setProductStatus('unavailable');
        logIapFailed('not-connected', source);
        return;
      }

      const loaded = productRef.current ?? (await loadProduct());
      if (!loaded) {
        setIsPending(false);
        logIapFailed('product-unavailable', source);
        return;
      }

      isPurchaseInFlightRef.current = true;
      try {
        await requestPurchase({
          type: 'in-app',
          request: {
            apple: { sku: REMOVE_ADS_SKU },
            google: { skus: [REMOVE_ADS_SKU] },
          },
        });
      } catch (error) {
        // Usually reported through onPurchaseError as well; the in-flight flag makes sure it is only logged once.
        if (!isPurchaseInFlightRef.current) return;
        isPurchaseInFlightRef.current = false;
        setIsPending(false);
        logIapFailed(toErrorCode(error), source);
      }
    },
    [connected, isPending, loadProduct, reconnect],
  );

  const reloadProduct = useCallback(async () => {
    const isConnected = connected || (await reconnect().catch(() => false));
    if (!isConnected) {
      setProductStatus('unavailable');
      return;
    }
    await loadProduct();
  }, [connected, loadProduct, reconnect]);

  const restore = useCallback(async () => {
    if (!connected) return;
    setIsPending(true);
    try {
      const purchases = await getAvailablePurchases();
      const found = purchases.some(p => p.productId === REMOVE_ADS_SKU);
      if (found) {
        await AsyncStorage.setItem(STORAGE_KEY, '1');
        setIsPro(true);
        logIap('restore');
      }
    } finally {
      setIsPending(false);
    }
  }, [connected]);

  return (
    <ProContext.Provider
      value={{
        isPro,
        isProResolved,
        isPending,
        price: product?.displayPrice ?? null,
        productStatus,
        buy,
        restore,
        reloadProduct,
      }}
    >
      {children}
    </ProContext.Provider>
  );
}
