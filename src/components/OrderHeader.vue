<script setup lang="ts">
import type { BuyerOrderView } from '../types/order';

defineProps<{ order: BuyerOrderView }>();
</script>

<template>
  <p class="request-number">
    Заявка № <strong>{{ order.number }}</strong>
  </p>
</template>
