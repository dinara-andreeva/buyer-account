<script setup lang="ts">
import { computed } from 'vue';
import { formatRub, getEvaluatedTotalKopecks } from '../lib/money';
import type { BuyerOrderView } from '../types/order';
import InvoiceDownload from './InvoiceDownload.vue';

const props = defineProps<{ order: BuyerOrderView }>();

const processedCount = computed(
  () => props.order.items.filter((item) => item.status === 'matched').length,
);
const pendingCount = computed(
  () => props.order.items.length - processedCount.value,
);
const evaluatedTotal = computed(() =>
  processedCount.value === 0
    ? null
    : formatRub(getEvaluatedTotalKopecks(props.order.items)),
);
const includedLabel = computed(() =>
  processedCount.value === 0
    ? 'Оценённых позиций пока нет'
    : `Сумма за ${processedCount.value} оценённых позиций`,
);
</script>

<template>
  <aside class="order-summary" aria-labelledby="summary-title">
    <div class="summary-heading">
      <h2 id="summary-title">Сумма и счёт</h2>
      <p class="selection-progress">
        {{ processedCount }} из {{ order.items.length }} позиций подобрано
      </p>
    </div>

    <div class="evaluated-total">
      <span>{{ includedLabel }}</span>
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
    <p v-else-if="pendingCount > 0" class="summary-note">
      Позиция 10 не включена в сумму. Итог предварительный и может измениться
      после завершения подбора.
    </p>

    <dl class="summary-invoice-number">
      <div>
        <dt>Номер счёта</dt>
        <dd>{{ order.invoice?.number ?? '—' }}</dd>
      </div>
    </dl>

    <InvoiceDownload
      :invoice="order.invoice"
      :payment-status="order.paymentStatus"
    />
  </aside>
</template>
