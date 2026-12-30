import { FOOD_CATEGORIES, STORAGE_LOCATIONS } from '../types/fridge';
import type { FridgeFormErrors, FridgeItemInput } from '../types/fridge';

export const MAX_NAME_LENGTH = 50;
export const MAX_QUANTITY_LENGTH = 30;
export const MAX_MEMO_LENGTH = 200;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateString(dateStr: string): boolean {
  if (!DATE_PATTERN.test(dateStr)) {
    return false;
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function validateFridgeItem(input: FridgeItemInput): FridgeFormErrors {
  const errors: FridgeFormErrors = {};

  const trimmedName = input.name.trim();
  if (!trimmedName) {
    errors.name = '식품명을 입력해 주세요.';
  } else if (trimmedName.length > MAX_NAME_LENGTH) {
    errors.name = `식품명은 ${MAX_NAME_LENGTH}자 이하로 입력해 주세요.`;
  }

  if (!FOOD_CATEGORIES.includes(input.category)) {
    errors.category = '올바른 카테고리를 선택해 주세요.';
  }

  if (!STORAGE_LOCATIONS.includes(input.storage)) {
    errors.storage = '올바른 보관 구역을 선택해 주세요.';
  }

  const trimmedQuantity = input.quantity.trim();
  if (!trimmedQuantity) {
    errors.quantity = '수량을 입력해 주세요. (예: 1단, 200g, 3개)';
  } else if (trimmedQuantity.length > MAX_QUANTITY_LENGTH) {
    errors.quantity = `수량은 ${MAX_QUANTITY_LENGTH}자 이하로 입력해 주세요.`;
  }

  if (!input.purchased_at) {
    errors.purchased_at = '입고일을 선택해 주세요.';
  } else if (!isValidDateString(input.purchased_at)) {
    errors.purchased_at = '올바른 날짜 형식(YYYY-MM-DD)으로 입력해 주세요.';
  }

  if (input.memo.length > MAX_MEMO_LENGTH) {
    errors.memo = `메모는 ${MAX_MEMO_LENGTH}자 이하로 입력해 주세요.`;
  }

  return errors;
}

export function hasFridgeFormErrors(errors: FridgeFormErrors): boolean {
  return Object.keys(errors).length > 0;
}