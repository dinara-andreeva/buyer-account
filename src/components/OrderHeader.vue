<script setup lang="ts">
import type { BuyerOrderView } from '../types/order';

defineProps<{ order: BuyerOrderView }>();
</script>

<template>
  <section aria-labelledby="request-title">
    <h2 id="request-title">Заявка № {{ order.number }}</h2>

    <h3>Покупатель и плательщик</h3>
    <dl class="details-grid">
      <div>
        <dt>Название</dt>
        <dd>{{ order.payer.name }}</dd>
      </div>
      <div>
        <dt>ИНН</dt>
        <dd>{{ order.payer.inn }}</dd>
      </div>
      <div>
        <dt>КПП</dt>
        <dd>{{ order.payer.kpp }}</dd>
      </div>
      <div>
        <dt>Адрес</dt>
        <dd>{{ order.payer.address }}</dd>
      </div>
      <div>
        <dt>Электронная почта</dt>
        <dd>{{ order.payer.email }}</dd>
      </div>
    </dl>
    <p class="secondary-note">{{ order.payer.note }}</p>
  </section>
</template>
