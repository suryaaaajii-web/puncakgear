"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  addDaysUtcString,
  calculateRentalDays,
  calculateRentalPricing,
  getTodayUtcString,
  normalizeUtcDate,
  RentalPriceBreakdown,
} from "@/lib/pricing";

export interface CartGearItem {
  gearId: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  imageUrl: string;
  pricePerDay: number;
  stock: number;
  quantity: number;
}

interface CartState {
  startDate: string;
  endDate: string;
  items: CartGearItem[];
}

interface CartContextValue {
  startDate: string;
  endDate: string;
  items: CartGearItem[];
  totalItemsCount: number;
  pricing: RentalPriceBreakdown;
  hydrated: boolean;
  setDates: (startDate: string, endDate: string) => void;
  addItem: (
    item: Omit<CartGearItem, "quantity">,
    quantity: number,
    dateRange?: { startDate: string; endDate: string }
  ) => { datesChanged: boolean };
  updateQuantity: (gearId: string, quantity: number) => void;
  removeItem: (gearId: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "puncakgear_cart_v1";

function getDefaultState(): CartState {
  const startDate = getTodayUtcString();
  const endDate = addDaysUtcString(startDate, 2);
  return { startDate, endDate, items: [] };
}

const SERVER_SNAPSHOT: CartState = getDefaultState();
let cachedRaw: string | null = null;
let cachedParsed: CartState = getDefaultState();
const listeners = new Set<() => void>();

function emitStoreChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeCart(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getCartSnapshot(): CartState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = getDefaultState();
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as Partial<CartState>;
    const defaults = getDefaultState();
    cachedParsed = {
      startDate: parsed.startDate || defaults.startDate,
      endDate: parsed.endDate || defaults.endDate,
      items: Array.isArray(parsed.items) ? parsed.items : [],
    };
    return cachedParsed;
  } catch {
    return cachedParsed;
  }
}

function getServerCartSnapshot(): CartState {
  return SERVER_SNAPSHOT;
}

function writeCartState(next: CartState) {
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedParsed = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota issues
  }
  emitStoreChange();
}

const emptySubscribe = () => () => {};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot
  );

  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const setDates = useCallback((startDate: string, endDate: string) => {
    const prev = getCartSnapshot();
    writeCartState({
      ...prev,
      startDate,
      endDate: endDate < startDate ? startDate : endDate,
    });
  }, []);

  const addItem = useCallback(
    (
      item: Omit<CartGearItem, "quantity">,
      quantity: number,
      dateRange?: { startDate: string; endDate: string }
    ) => {
      const prev = getCartSnapshot();
      const nextStart = dateRange?.startDate ?? prev.startDate;
      const nextEnd = dateRange?.endDate ?? prev.endDate;
      const datesChanged =
        prev.items.length > 0 &&
        (nextStart !== prev.startDate || nextEnd !== prev.endDate);

      const existingIndex = prev.items.findIndex(
        (i) => i.gearId === item.gearId
      );
      let nextItems: CartGearItem[];
      if (existingIndex >= 0) {
        nextItems = prev.items.map((existing, idx) =>
          idx === existingIndex
            ? {
                ...existing,
                ...item,
                quantity: Math.min(
                  Math.max(1, item.stock),
                  existing.quantity + quantity
                ),
              }
            : existing
        );
      } else {
        nextItems = [
          ...prev.items,
          {
            ...item,
            quantity: Math.min(Math.max(1, item.stock), Math.max(1, quantity)),
          },
        ];
      }

      writeCartState({
        startDate: nextStart,
        endDate: nextEnd < nextStart ? nextStart : nextEnd,
        items: nextItems,
      });

      return { datesChanged };
    },
    []
  );

  const updateQuantity = useCallback((gearId: string, quantity: number) => {
    const prev = getCartSnapshot();
    if (quantity <= 0) {
      writeCartState({
        ...prev,
        items: prev.items.filter((i) => i.gearId !== gearId),
      });
      return;
    }
    writeCartState({
      ...prev,
      items: prev.items.map((i) =>
        i.gearId === gearId
          ? { ...i, quantity: Math.min(Math.max(1, i.stock), quantity) }
          : i
      ),
    });
  }, []);

  const removeItem = useCallback((gearId: string) => {
    const prev = getCartSnapshot();
    writeCartState({
      ...prev,
      items: prev.items.filter((i) => i.gearId !== gearId),
    });
  }, []);

  const clearCart = useCallback(() => {
    const prev = getCartSnapshot();
    writeCartState({
      ...prev,
      items: [],
    });
  }, []);

  const totalItemsCount = useMemo(
    () => state.items.reduce((sum, item) => sum + item.quantity, 0),
    [state.items]
  );

  const pricing = useMemo(() => {
    let days = 1;
    try {
      days = calculateRentalDays(
        normalizeUtcDate(state.startDate),
        normalizeUtcDate(state.endDate)
      );
    } catch {
      days = 1;
    }
    return calculateRentalPricing(
      state.items.map((i) => ({
        pricePerDay: i.pricePerDay,
        quantity: i.quantity,
      })),
      days
    );
  }, [state.items, state.startDate, state.endDate]);

  return (
    <CartContext.Provider
      value={{
        startDate: state.startDate,
        endDate: state.endDate,
        items: state.items,
        totalItemsCount,
        pricing,
        hydrated,
        setDates,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
