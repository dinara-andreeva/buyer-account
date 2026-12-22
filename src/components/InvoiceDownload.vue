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
  <section class="payment-section" aria-labelledby="invoice-title">
    <h2 id="invoice-title">Счёт и оплата</h2>
    <p>
      Статус оплаты: <strong>{{ paymentLabel }}</strong>
    </p>

    <template v-if="invoice">
      <p>
        Счёт {{ invoice.number }} включает девять подобранных позиций. Позиция
        10 в документ не входит.
      </p>
      <a
        class="invoice-link"
        :href="invoiceUrl"
        :download="invoice.filename"
      >
        Скачать счёт {{ invoice.number }} (PDF)
      </a>
      <p class="secondary-note">{{ invoice.note }}</p>
    </template>

    <p v-else>
      Счёт ещё не выставлен. Ссылка на скачивание появится, когда будет готов
      счёт по подобранным позициям.
    </p>
  </section>
</template>
