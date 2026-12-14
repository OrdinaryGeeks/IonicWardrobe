import type { Category } from './types';

export const CATEGORIES: { id: Category; label: string; emoji: string }[] = [
  { id: 'hat', label: 'Hats', emoji: '🧢' },
  { id: 'top', label: 'Tops', emoji: '👕' },
  { id: 'outerwear', label: 'Outerwear', emoji: '🧥' },
  { id: 'dress', label: 'Dresses', emoji: '👗' },
  { id: 'bottom', label: 'Bottoms', emoji: '👖' },
  { id: 'shoes', label: 'Shoes', emoji: '👟' },
  { id: 'accessory', label: 'Accessories', emoji: '👜' },
];

export const categoryLabel = (c: Category) => CATEGORIES.find((x) => x.id === c)?.label ?? c;
