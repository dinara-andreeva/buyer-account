<script setup lang="ts">
import { computed } from 'vue';
import { formatRub, getEvaluatedTotalKopecks } from '../lib/money';
import type { OrderItem } from '../schemas/order';

const props = defineProps<{ items: OrderItem[] }>();

const processedCount = computed(
  () => props.items.filter((item) => item.status === 'matched').length,
);
const evaluatedTotal = computed(() =>
  formatRub(getEvaluatedTotalKopecks(props.items)),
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
      <strong>{{ evaluatedTotal }}</strong>
    </div>
    <p class="summary-note">
      Сумма включает только оценённые позиции. Позиция 10 пока не оценена и в
      сумму не входит; итог может измениться после завершения подбора.
    </p>
  </section>
</template>
