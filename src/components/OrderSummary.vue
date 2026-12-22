<script setup lang="ts">
import { computed } from 'vue';
import { formatRub, getEvaluatedTotalKopecks } from '../lib/money';
import type { OrderItem } from '../schemas/order';

const props = defineProps<{ items: OrderItem[] }>();

const processedCount = computed(
  () => props.items.filter((item) => item.status === 'matched').length,
);
const evaluatedTotal = computed(() =>
  processedCount.value === 0
    ? null
    : formatRub(getEvaluatedTotalKopecks(props.items)),
);
</script>

<template>
  <section class="order-summary" aria-labelledby="summary-title">
    <div>
      <h2 id="summary-title">Подбор товаров</h2>
      <p class="selection-progress">
        {{ processedCount }} из {{ items.length }} позиций подобрано
      </p>
    </div>
    <div class="evaluated-total">
      <span>Сумма оценённых позиций</span>
      <strong
        class="evaluated-total-value"
        :class="{ 'evaluated-amount': evaluatedTotal !== null }"
      >
        {{ evaluatedTotal ?? 'Пока нет оценённых позиций' }}
      </strong>
    </div>
    <p v-if="processedCount === 0" class="summary-note">
      Все исходные позиции ожидают подбора. Цены и сумма появятся после оценки
      предложений поставщиков.
    </p>
    <p v-else class="summary-note">
      Сумма включает только оценённые позиции. Позиция 10 пока не оценена и в
      сумму не входит; итог может измениться после завершения подбора.
    </p>
  </section>
</template>
