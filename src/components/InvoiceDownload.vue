<script setup lang="ts">
import { computed } from 'vue';
import { getAssetUrl } from '../lib/assets';
import type { Order } from '../schemas/order';

const props = defineProps<{
  invoice: Order['invoice'];
  paymentStatus: Order['paymentStatus'];
}>();

const invoiceUrl = computed(() => getAssetUrl(props.invoice.url));
const paymentLabel = computed(() =>
  props.paymentStatus === 'unpaid' ? 'Счёт не оплачен' : props.paymentStatus,
);
</script>

<template>
  <section aria-labelledby="invoice-title">
    <h2 id="invoice-title">Счёт и оплата</h2>
    <p>
      Статус оплаты: <strong>{{ paymentLabel }}</strong>
    </p>
    <p>
      Счёт {{ invoice.number }} включает девять подобранных позиций. Позиция 10
      в документ не входит.
    </p>
    <a
      class="invoice-link"
      :href="invoiceUrl"
      :download="invoice.filename"
    >
      Скачать счёт {{ invoice.number }} (PDF)
    </a>
    <p class="secondary-note">{{ invoice.note }}</p>
  </section>
</template>
