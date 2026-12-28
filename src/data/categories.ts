import type { Category } from '../types';

export const CATEGORIES: Category[] = [
  { id: 'dairy', name: 'ألبان وبيض', emoji: '🥛', color: '#2E7DD1', tint: '#E8F1FC' },
  { id: 'produce', name: 'خضار وفاكهة', emoji: '🍅', color: '#E0632F', tint: '#FDF0E8' },
  { id: 'groceries', name: 'بقالة وأساسيات', emoji: '🛒', color: '#B7791F', tint: '#FCF4E3' },
  { id: 'beverages', name: 'مشروبات', emoji: '🥤', color: '#0E8A63', tint: '#E5F5EE' },
  { id: 'tea', name: 'شاي وقهوة', emoji: '☕', color: '#7A4B2A', tint: '#F5ECE5' },
  { id: 'meat', name: 'لحوم ودواجن وأسماك', emoji: '🍗', color: '#C0392B', tint: '#FBEAE8' },
  { id: 'frozen', name: 'مجمدات', emoji: '🧊', color: '#2C7FA3', tint: '#E6F3F8' },
  { id: 'bakery', name: 'مخبوزات', emoji: '🍞', color: '#B9772E', tint: '#FAF0E4' },
  { id: 'snacks', name: 'سناكس وحلويات', emoji: '🍫', color: '#9C4A8C', tint: '#F7EAF5' },
  { id: 'canned', name: 'معلبات', emoji: '🥫', color: '#A45A2A', tint: '#F8EDE3' },
  { id: 'detergents', name: 'منظفات', emoji: '🧼', color: '#1E88A8', tint: '#E5F4F8' },
  { id: 'personal', name: 'عناية شخصية', emoji: '🧴', color: '#C2607A', tint: '#FBECF0' },
  { id: 'baby', name: 'مستلزمات أطفال', emoji: '🍼', color: '#4B9BC4', tint: '#EAF4FA' },
  { id: 'spices', name: 'بهارات وتوابل', emoji: '🧂', color: '#C77C1E', tint: '#FCF2E3' },
  { id: 'home', name: 'مستلزمات منزلية', emoji: '🧻', color: '#5E7A8C', tint: '#ECF2F5' },
  { id: 'other', name: 'أخرى', emoji: '📦', color: '#5F7A70', tint: '#EDF3F0' },
];

export const CATEGORY_MAP: Record<string, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
);

export function getCategory(id: string): Category {
  return CATEGORY_MAP[id] ?? CATEGORY_MAP.other;
}
