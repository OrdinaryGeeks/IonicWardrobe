import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { get, set } from 'idb-keyval';
import type { Category, ClothingItem, Outfit, OutfitSlots, ScheduleEntry } from './types';

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

interface WardrobeCtx {
  ready: boolean;
  items: ClothingItem[];
  outfits: Outfit[];
  schedule: ScheduleEntry[];
  addItem: (image: string, category: Category, name: string) => void;
  updateItem: (id: string, patch: Partial<Omit<ClothingItem, 'id'>>) => void;
  removeItem: (id: string) => void;
  saveOutfit: (name: string, slots: OutfitSlots) => Outfit;
  removeOutfit: (id: string) => void;
  scheduleOutfit: (date: string, outfitId: string, note?: string) => void;
  unschedule: (id: string) => void;
  getItem: (id?: string) => ClothingItem | undefined;
  getOutfit: (id?: string) => Outfit | undefined;
}

const Ctx = createContext<WardrobeCtx | null>(null);

// IndexedDB (via idb-keyval) is used instead of localStorage because photos are large.
function usePersisted<T>(key: string, initial: T, ready: boolean, setReady: () => void) {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    get<T>(key).then((v) => {
      if (v !== undefined) setValue(v);
      setReady();
    });
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (ready) set(key, value);
  }, [key, value, ready]);
  return [value, setValue] as const;
}

export const WardrobeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loaded, setLoaded] = useState(0);
  const ready = loaded >= 3;
  const markLoaded = () => setLoaded((n) => n + 1);

  const [items, setItems] = usePersisted<ClothingItem[]>('items', [], ready, markLoaded);
  const [outfits, setOutfits] = usePersisted<Outfit[]>('outfits', [], ready, markLoaded);
  const [schedule, setSchedule] = usePersisted<ScheduleEntry[]>('schedule', [], ready, markLoaded);

  const addItem = useCallback((image: string, category: Category, name: string) => {
    setItems((prev) => [{ id: uid(), image, category, name, createdAt: Date.now() }, ...prev]);
  }, [setItems]);

  const updateItem = useCallback((id: string, patch: Partial<Omit<ClothingItem, 'id'>>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    // If the category changed, the item may no longer fit the slot it occupies in outfits.
    if (patch.category) {
      setOutfits((prev) =>
        prev.map((o) => {
          const slots = { ...o.slots };
          (Object.keys(slots) as Category[]).forEach((k) => {
            if (slots[k] === id && k !== patch.category) delete slots[k];
          });
          return { ...o, slots };
        }),
      );
    }
  }, [setItems, setOutfits]);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    setOutfits((prev) =>
      prev.map((o) => {
        const slots = { ...o.slots };
        (Object.keys(slots) as Category[]).forEach((k) => {
          if (slots[k] === id) delete slots[k];
        });
        return { ...o, slots };
      }),
    );
  }, [setItems, setOutfits]);

  const saveOutfit = useCallback((name: string, slots: OutfitSlots) => {
    const outfit: Outfit = { id: uid(), name, slots: { ...slots }, createdAt: Date.now() };
    setOutfits((prev) => [outfit, ...prev]);
    return outfit;
  }, [setOutfits]);

  const removeOutfit = useCallback((id: string) => {
    setOutfits((prev) => prev.filter((o) => o.id !== id));
    setSchedule((prev) => prev.filter((s) => s.outfitId !== id));
  }, [setOutfits, setSchedule]);

  const scheduleOutfit = useCallback((date: string, outfitId: string, note?: string) => {
    setSchedule((prev) => [...prev, { id: uid(), date, outfitId, note }]);
  }, [setSchedule]);

  const unschedule = useCallback((id: string) => {
    setSchedule((prev) => prev.filter((s) => s.id !== id));
  }, [setSchedule]);

  const getItem = useCallback((id?: string) => items.find((i) => i.id === id), [items]);
  const getOutfit = useCallback((id?: string) => outfits.find((o) => o.id === id), [outfits]);

  return (
    <Ctx.Provider
      value={{
        ready, items, outfits, schedule,
        addItem, updateItem, removeItem, saveOutfit, removeOutfit,
        scheduleOutfit, unschedule, getItem, getOutfit,
      }}
    >
      {children}
    </Ctx.Provider>
  );
};

export const useWardrobe = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useWardrobe must be used inside WardrobeProvider');
  return ctx;
};
