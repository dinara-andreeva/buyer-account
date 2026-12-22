<script setup lang="ts">
import OrderItemCard from './OrderItemCard.vue';
import type { OrderItem } from '../schemas/order';

defineProps<{ items: OrderItem[] }>();
</script>

<template>
  <section class="items-section" aria-labelledby="items-title">
    <h2 id="items-title">Позиции заявки</h2>
    <ol class="items-list">
      <li v-for="item in items" :key="item.id">
        <OrderItemCard :item="item" />
      </li>
    </ol>
  </section>
</template>
