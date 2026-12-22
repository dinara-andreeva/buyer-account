<script setup lang="ts">
import { computed, ref } from 'vue';
import OrderItemCard from './OrderItemCard.vue';
import type { OrderItem } from '../schemas/order';

type ItemFilter = 'all' | 'matched' | 'pending';

const props = defineProps<{ items: OrderItem[] }>();
const selectedFilter = ref<ItemFilter>('all');
const filterAnnouncement = ref('');

const counts = computed(() => ({
  all: props.items.length,
  matched: props.items.filter((item) => item.status === 'matched').length,
  pending: props.items.filter((item) => item.status === 'pending').length,
}));
const filteredItems = computed(() =>
  selectedFilter.value === 'all'
    ? props.items
    : props.items.filter((item) => item.status === selectedFilter.value),
);

function selectFilter(filter: ItemFilter): void {
  selectedFilter.value = filter;
  filterAnnouncement.value = `Показано позиций: ${filteredItems.value.length}`;
}
</script>

<template>
  <section id="positions" class="items-section" aria-labelledby="items-title">
    <div class="items-heading">
      <div>
        <h2 id="items-title">Позиции заявки</h2>
        <p>{{ items.length }} позиций в запросе</p>
      </div>
      <div class="item-filters" aria-label="Фильтр позиций">
        <button
          type="button"
          :aria-pressed="selectedFilter === 'all'"
          @click="selectFilter('all')"
        >
          Все — {{ counts.all }}
        </button>
        <button
          type="button"
          :aria-pressed="selectedFilter === 'matched'"
          @click="selectFilter('matched')"
        >
          Подобраны — {{ counts.matched }}
        </button>
        <button
          type="button"
          :aria-pressed="selectedFilter === 'pending'"
          @click="selectFilter('pending')"
        >
          Ожидают — {{ counts.pending }}
        </button>
      </div>
    </div>

    <p class="visually-hidden" aria-live="polite">{{ filterAnnouncement }}</p>

    <div v-if="filteredItems.length > 0">
      <div class="items-columns" aria-hidden="true">
        <span>Товар и предложение</span>
        <span>Количество</span>
        <span>Цена за единицу</span>
        <span>Сумма</span>
      </div>
      <ol class="items-list">
        <li v-for="item in filteredItems" :key="item.id">
          <OrderItemCard :item="item" />
        </li>
      </ol>
    </div>

    <div v-else class="filter-empty">
      <p>В этом состоянии нет позиций с выбранным статусом.</p>
      <button type="button" @click="selectFilter('all')">Показать все</button>
    </div>
  </section>
</template>
