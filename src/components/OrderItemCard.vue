<script setup lang="ts">
import { formatRub } from '../lib/money';
import type { OrderItem } from '../schemas/order';

defineProps<{ item: OrderItem }>();
</script>

<template>
  <article
    class="item-card"
    :class="item.status"
    :aria-label="`Позиция ${item.id}`"
  >
    <div class="item-main">
      <div class="item-heading">
        <h3>Позиция {{ item.id }}</h3>
        <span v-if="item.status === 'matched'" class="item-status matched">
          Подобрано
        </span>
        <span v-else class="item-status pending">Ожидает подбора</span>
      </div>

      <dl class="item-details item-products">
        <div class="item-name">
          <dt>Вы запросили</dt>
          <dd>{{ item.clientName }}</dd>
        </div>
        <div class="item-name proposal">
          <dt>Предложенный товар</dt>
          <dd v-if="item.status === 'matched'">
            {{ item.supplierName }}
            <span class="item-sku">Артикул поставщика: {{ item.supplierSku }}</span>
          </dd>
          <dd v-else>
            Поставщик ещё не предложил товар
            <span class="item-sku">Артикул поставщика: —</span>
          </dd>
        </div>
      </dl>

      <p class="shipping-estimate">
        <span>Срок отгрузки</span>
        {{ item.status === 'matched' ? item.shippingEta : 'Пока неизвестен' }}
      </p>
      <p v-if="item.status === 'pending'" class="pending-note">
        <strong>Не включена в сумму.</strong> Цена и срок отгрузки появятся
        после подбора товара.
      </p>
    </div>

    <dl class="item-numeric item-quantity">
      <div>
        <dt>Количество</dt>
        <dd>{{ item.quantity }} {{ item.unit }}</dd>
      </div>
    </dl>
    <dl class="item-numeric item-unit-price">
      <div>
        <dt>Цена за единицу</dt>
        <dd v-if="item.status === 'matched'" class="money-value">
          {{ formatRub(item.unitPriceKopecks) }}
        </dd>
        <dd v-else>—</dd>
      </div>
    </dl>
    <dl class="item-numeric item-line-total">
      <div>
        <dt>Сумма позиции</dt>
        <dd v-if="item.status === 'matched'" class="money-value">
          {{ formatRub(item.lineTotalKopecks) }}
        </dd>
        <dd v-else>—</dd>
      </div>
    </dl>
  </article>
</template>
