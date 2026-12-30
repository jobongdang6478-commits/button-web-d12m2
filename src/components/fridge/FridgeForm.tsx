import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import { formatElapsedLabel, getTodayString } from '../../lib/dateUtils';
import {
  MAX_MEMO_LENGTH,
  MAX_NAME_LENGTH,
  MAX_QUANTITY_LENGTH,
  hasFridgeFormErrors,
  validateFridgeItem,
} from '../../lib/fridgeValidation';
import { FOOD_CATEGORIES, STORAGE_LOCATIONS } from '../../types/fridge';
import type {
  FoodCategory,
  FridgeFormErrors,
  FridgeItemInput,
  StorageLocation,
} from '../../types/fridge';
import styles from './FridgeForm.module.css';

interface FridgeFormProps {
  initialValues?: FridgeItemInput;
  submitLabel: string;
  onSubmit: (values: FridgeItemInput) => Promise<void>;
  onCancel?: () => void;
  isSubmitting?: boolean;
  submitError?: string | null;
}

const CATEGORY_OPTIONS = FOOD_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

const STORAGE_OPTIONS = STORAGE_LOCATIONS.map((storage) => ({
  value: storage,
  label: storage,
}));

function createDefaultValues(): FridgeItemInput {
  return {
    name: '',
    category: '채소·과일',
    storage: '냉장',
    quantity: '',
    purchased_at: getTodayString(),
    memo: '',
  };
}

export default function FridgeForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitError = null,
}: FridgeFormProps) {
  const [values, setValues] = useState<FridgeItemInput>(
    () => initialValues ?? createDefaultValues(),
  );
  const [errors, setErrors] = useState<FridgeFormErrors>({});
  const memoId = useId();

  const updateField = <K extends keyof FridgeItemInput>(
    field: K,
    value: FridgeItemInput[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateFridgeItem(values);
    if (hasFridgeFormErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    await onSubmit(values);
  };

  const dateHelperText = values.purchased_at
    ? `미리보기: ${formatElapsedLabel(values.purchased_at, values.storage)}`
    : undefined;

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {submitError && (
        <div className={styles.submitError} role="alert">
          {submitError}
        </div>
      )}

      <Input
        label="식품명"
        required
        value={values.name}
        onChange={(e) => updateField('name', e.target.value)}
        placeholder="예: 대파, 두부, 닭가슴살"
        maxLength={MAX_NAME_LENGTH + 10}
        error={errors.name}
        disabled={isSubmitting}
      />

      <div className={styles.row}>
        <Select
          label="카테고리"
          required
          value={values.category}
          options={CATEGORY_OPTIONS}
          onChange={(e) =>
            updateField('category', e.target.value as FoodCategory)
          }
          error={errors.category}
          disabled={isSubmitting}
        />

        <Select
          label="보관 구역"
          required
          value={values.storage}
          options={STORAGE_OPTIONS}
          onChange={(e) =>
            updateField('storage', e.target.value as StorageLocation)
          }
          error={errors.storage}
          disabled={isSubmitting}
        />
      </div>

      <div className={styles.row}>
        <Input
          label="현재 수량"
          required
          value={values.quantity}
          onChange={(e) => updateField('quantity', e.target.value)}
          placeholder="예: 1단, 2모, 5팩"
          maxLength={MAX_QUANTITY_LENGTH + 10}
          error={errors.quantity}
          disabled={isSubmitting}
        />

        <Input
          label="입고일"
          type="date"
          required
          value={values.purchased_at}
          onChange={(e) => updateField('purchased_at', e.target.value)}
          helperText={dateHelperText}
          error={errors.purchased_at}
          disabled={isSubmitting}
        />
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label htmlFor={memoId} className={styles.label}>
            메모 (선택)
          </label>
          <span
            className={
              values.memo.length > MAX_MEMO_LENGTH
                ? styles.counterError
                : styles.counter
            }
          >
            {values.memo.length}/{MAX_MEMO_LENGTH}
          </span>
        </div>
        <textarea
          id={memoId}
          rows={3}
          value={values.memo}
          onChange={(e) => updateField('memo', e.target.value)}
          placeholder="예: 소분 보관 중, 찌개용으로 사용 예정"
          className={[
            styles.textarea,
            errors.memo ? styles.textareaError : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={Boolean(errors.memo)}
          disabled={isSubmitting}
        />
        {errors.memo && (
          <p className={styles.error} role="alert">
            {errors.memo}
          </p>
        )}
      </div>

      <div className={styles.actions}>
        {onCancel && (
          <Button
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            취소
          </Button>
        )}
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}