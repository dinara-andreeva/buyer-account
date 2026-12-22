<script setup lang="ts">
import { formatRub } from '../lib/money';
import type { OrderItem } from '../schemas/order';

defineProps<{ item: OrderItem }>();
</script>

<template>
  <article class="item-card" :aria-label="`Позиция ${item.id}`">
    <div class="item-heading">
      <h3>Позиция {{ item.id }}</h3>
      <span v-if="item.status === 'matched'" class="item-status matched">
        Подобрано
      </span>
      <span v-else class="item-status pending">Ожидает подбора</span>
    </div>

    <dl class="item-details">
      <div class="item-name">
        <dt>Вы запросили</dt>
        <dd>{{ item.clientName }}</dd>
      </div>

      <template v-if="item.status === 'matched'">
        <div class="item-name">
          <dt>Предложенный товар</dt>
          <dd>{{ item.supplierName }}</dd>
        </div>
        <div>
          <dt>Количество</dt>
          <dd>{{ item.quantity }} {{ item.unit }}</dd>
        </div>
        <div>
          <dt>Артикул поставщика</dt>
          <dd>{{ item.supplierSku }}</dd>
        </div>
        <div>
          <dt>Цена за единицу</dt>
          <dd class="money-value">{{ formatRub(item.unitPriceKopecks) }}</dd>
        </div>
        <div>
          <dt>Сумма позиции</dt>
          <dd class="money-value">{{ formatRub(item.lineTotalKopecks) }}</dd>
        </div>
        <div>
          <dt>Срок отгрузки</dt>
          <dd>{{ item.shippingEta }}</dd>
        </div>
      </template>

      <template v-else>
        <div class="item-name">
          <dt>Предложенный товар</dt>
          <dd>—</dd>
        </div>
        <div>
          <dt>Количество</dt>
          <dd>{{ item.quantity }} {{ item.unit }}</dd>
        </div>
        <div>
          <dt>Артикул поставщика</dt>
          <dd>—</dd>
        </div>
        <div>
          <dt>Цена за единицу</dt>
          <dd>—</dd>
        </div>
        <div>
          <dt>Сумма позиции</dt>
          <dd>—</dd>
        </div>
        <div>
          <dt>Срок отгрузки</dt>
          <dd>—</dd>
        </div>
      </template>
    </dl>

    <p v-if="item.status === 'pending'" class="pending-note">
      Поставщик ещё не предложил товар. Эта позиция не включена в текущую
      сумму; итог может измениться после подбора.
    </p>
  </article>
</template>
