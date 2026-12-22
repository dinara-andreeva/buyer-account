<script setup lang="ts">
import type { BuyerOrderView } from '../types/order';

defineProps<{ order: BuyerOrderView }>();
</script>

<template>
  <section class="request-heading" aria-labelledby="request-title">
    <div>
      <p class="request-kicker">Кабинет покупателя</p>
      <h1 id="request-title" class="request-number">
        Заявка №{{ order.number }}
      </h1>
      <p class="request-meta">
        {{ order.totalCount }} позиций · {{ order.processedCount }} предложений
        готовы
      </p>
    </div>
    <span class="request-progress">
      {{ order.processedCount }} из {{ order.totalCount }} подобрано
    </span>
  </section>
</template>
