<script setup lang="ts">
import type { BuyerOrderView } from '../types/order';

defineProps<{ payer: BuyerOrderView['payer'] }>();
</script>

<template>
  <section class="payer-section" aria-labelledby="payer-title">
    <h2 id="payer-title">Покупатель и плательщик</h2>
    <dl class="details-grid">
      <div>
        <dt>Название</dt>
        <dd>{{ payer.name }}</dd>
      </div>
      <div>
        <dt>ИНН</dt>
        <dd>{{ payer.inn }}</dd>
      </div>
      <div>
        <dt>КПП</dt>
        <dd>{{ payer.kpp }}</dd>
      </div>
      <div>
        <dt>Адрес</dt>
        <dd>{{ payer.address }}</dd>
      </div>
      <div>
        <dt>Электронная почта</dt>
        <dd>{{ payer.email }}</dd>
      </div>
    </dl>
    <p class="secondary-note" role="note">{{ payer.note }}</p>
  </section>
</template>
