export const STORAGE_LOCATIONS = ['냉장', '냉동'] as const;
export type StorageLocation = (typeof STORAGE_LOCATIONS)[number];

export const FOOD_CATEGORIES = [
  '채소·과일',
  '육류·수산',
  '유제품·계란',
  '가공·반찬',
  '소스·기타',
] as const;
export type FoodCategory = (typeof FOOD_CATEGORIES)[number];

export interface FridgeItem {
  id: string;
  name: string;
  category: FoodCategory;
  storage: StorageLocation;
  quantity: string;
  purchased_at: string; // YYYY-MM-DD (냉장고에 넣은 날짜)
  memo: string | null;
  user_id?: string | null; // 추후 보너스 인증 단계 대비
  created_at: string;
}

export interface FridgeItemInput {
  name: string;
  category: FoodCategory;
  storage: StorageLocation;
  quantity: string;
  purchased_at: string;
  memo: string;
}

export type FridgeFormErrors = Partial<Record<keyof FridgeItemInput, string>>;