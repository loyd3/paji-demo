import { computed } from 'vue';
import { FINISH_OPTIONS, PRODUCT_TYPES, SIZE_OPTIONS } from '../config.js';

export function useOrderPricing(productType, sizeId, finishId, quantity) {
  const sizeOption = computed(() =>
    SIZE_OPTIONS.find((s) => s.id === sizeId.value) ?? SIZE_OPTIONS[1],
  );

  const finishOption = computed(() =>
    FINISH_OPTIONS.find((f) => f.id === finishId.value) ?? FINISH_OPTIONS[0],
  );

  const productLabel = computed(
    () => PRODUCT_TYPES.find((p) => p.id === productType.value)?.name ?? '吧唧',
  );

  const unitPrice = computed(() => {
    const size = sizeOption.value;
    const base = productType.value === 'standee' ? size.standeePrice : size.badgePrice;
    return base + finishOption.value.extra;
  });

  const discount = computed(() => {
    const q = quantity.value;
    if (q >= 50) return 0.85;
    if (q >= 20) return 0.9;
    if (q >= 10) return 0.95;
    return 1;
  });

  const subtotal = computed(() => unitPrice.value * quantity.value);
  const total = computed(() => Math.round(subtotal.value * discount.value * 100) / 100);
  const saved = computed(() => Math.round((subtotal.value - total.value) * 100) / 100);

  return {
    sizeOption,
    finishOption,
    productLabel,
    unitPrice,
    discount,
    subtotal,
    total,
    saved,
  };
}
