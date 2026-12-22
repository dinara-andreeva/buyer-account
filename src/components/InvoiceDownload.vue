<script setup lang="ts">
import { computed } from 'vue';
import { getAssetUrl } from '../lib/assets';
import { paymentStatusLabels } from '../lib/orderScenarios';
import type { BuyerOrderView, ViewPaymentStatus } from '../types/order';

const props = defineProps<{
  invoice: BuyerOrderView['invoice'];
  paymentStatus: ViewPaymentStatus;
}>();

const invoiceUrl = computed(() =>
  props.invoice ? getAssetUrl(props.invoice.url) : undefined,
);
const paymentLabel = computed(() => paymentStatusLabels[props.paymentStatus]);
</script>

<template>
  <div class="payment-section">
    <dl class="payment-status">
      <div>
        <dt>Статус оплаты</dt>
        <dd>
          <strong>{{ paymentLabel }}</strong>
        </dd>
      </div>
    </dl>

    <template v-if="invoice">
      <a class="invoice-link" :href="invoiceUrl" :download="invoice.filename">
        Скачать счёт (PDF)
      </a>
      <p class="invoice-note" role="note">{{ invoice.note }}</p>
    </template>

    <p v-else class="invoice-unavailable">
      Счёт ещё не выставлен. Ссылка на скачивание появится, когда будет готов
      счёт по подобранным позициям.
    </p>
  </div>
</template>
