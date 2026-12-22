<script setup lang="ts">
import type { BuyerOrderView } from '../types/order';

defineProps<{ payer: BuyerOrderView['payer'] }>();
</script>

<template>
  <aside id="payer" class="payer-section" aria-labelledby="payer-title">
    <h2 id="payer-title">Реквизиты покупателя</h2>
    <dl class="details-grid">
      <div>
        <dt>Название</dt>
        <dd>{{ payer.name }}</dd>
      </div>
      <div class="requisite-pair">
        <div>
          <dt>ИНН</dt>
          <dd>{{ payer.inn }}</dd>
        </div>
        <div>
          <dt>КПП</dt>
          <dd>{{ payer.kpp }}</dd>
        </div>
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
  </aside>
</template>
