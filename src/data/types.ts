export type Category = 'hat' | 'top' | 'outerwear' | 'dress' | 'bottom' | 'shoes' | 'accessory';

export interface ClothingItem {
  id: string;
  name: string;
  category: Category;
  image: string; // data URL
  createdAt: number;
}

/** An outfit maps each body slot (category) to a clothing item id. */
export type OutfitSlots = Partial<Record<Category, string>>;

export interface Outfit {
  id: string;
  name: string;
  slots: OutfitSlots;
  createdAt: number;
}

export interface ScheduleEntry {
  id: string;
  date: string; // YYYY-MM-DD
  outfitId: string;
  note?: string;
}
