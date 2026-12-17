import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { Business } from '../lib/types';

interface Ctx {
  businesses: Business[];
  selected: number; // 0 = all businesses
  setSelected: (id: number) => void;
  byId: (id: number | null | undefined) => Business | undefined;
}

const BusinessCtx = createContext<Ctx>({ businesses: [], selected: 0, setSelected: () => {}, byId: () => undefined });
const KEY = 'bms_selected_business';

export function BusinessProvider({ children }: { children: ReactNode }) {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [selected, setSel] = useState<number>(Number(localStorage.getItem(KEY)) || 0);

  useEffect(() => {
    api.get<Business[]>('/businesses').then(setBusinesses).catch(() => {});
  }, []);

  const setSelected = (id: number) => {
    setSel(id);
    localStorage.setItem(KEY, String(id));
  };
  const byId = (id: number | null | undefined) => businesses.find((b) => b.id === id);

  return <BusinessCtx.Provider value={{ businesses, selected, setSelected, byId }}>{children}</BusinessCtx.Provider>;
}

export const useBusinesses = () => useContext(BusinessCtx);
