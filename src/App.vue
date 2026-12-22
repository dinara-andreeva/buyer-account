<script setup lang="ts">
import { computed } from 'vue';
import AppHeader from './components/AppHeader.vue';
import DemoStateSwitcher from './components/DemoStateSwitcher.vue';
import OrderHeader from './components/OrderHeader.vue';
import OrderItems from './components/OrderItems.vue';
import OrderSummary from './components/OrderSummary.vue';
import PayerDetails from './components/PayerDetails.vue';
import ProcessingTimeline from './components/ProcessingTimeline.vue';
import { useOrder } from './composables/useOrder';
import { processingStatusMetadata } from './lib/orderScenarios';

const {
  order,
  isLoading,
  errorMessage,
  loadOrder,
  selectedDemoState,
  demoStateWarning,
  changeDemoState,
} = useOrder();

const hasOrderItems = computed(() => Boolean(order.value?.items.length));
const liveMessage = computed(() => {
  if (!order.value || !hasOrderItems.value) {
    return '';
  }

  return `${processingStatusMetadata[order.value.processingStatus].label}. Подобрано ${order.value.processedCount} из ${order.value.totalCount} позиций.`;
});
</script>

<template>
  <div id="top" class="portal">
    <div class="prototype-bar">
      <div class="prototype-bar__inner">
        <p class="educational-notice" role="note">
          Учебный прототип · вымышленные компания, реквизиты и счёт
        </p>
        <DemoStateSwitcher
          v-if="hasOrderItems"
          :selected-state="selectedDemoState"
          @change="changeDemoState"
        />
      </div>
    </div>

    <AppHeader :show-navigation="hasOrderItems" />

    <main class="app-shell" :aria-busy="isLoading">
      <p class="visually-hidden" aria-live="polite">{{ liveMessage }}</p>

      <OrderHeader v-if="order && !isLoading && !errorMessage" :order="order" />

      <p v-if="demoStateWarning" class="query-warning" role="status">
        {{ demoStateWarning }}
      </p>

      <p v-if="isLoading" class="request-state" role="status">
        Загружаем данные заявки…
      </p>

      <section
        v-else-if="errorMessage"
        class="request-state"
        role="alert"
        aria-labelledby="load-error-title"
      >
        <h2 id="load-error-title">Данные заявки недоступны</h2>
        <p>{{ errorMessage }}</p>
        <button type="button" @click="loadOrder">Повторить</button>
      </section>

      <template v-else-if="order">
        <template v-if="order.items.length > 0">
          <section id="overview" class="overview-grid" aria-label="Обзор заявки">
            <ProcessingTimeline
              :current-status="order.processingStatus"
              :has-pending-items="order.processedCount < order.totalCount"
              :invoice-available="Boolean(order.invoice)"
              :processing-note="order.processingNote"
            />
            <OrderSummary :order="order" />
          </section>

          <div class="main-content-grid">
            <OrderItems :items="order.items" />
            <PayerDetails :payer="order.payer" />
          </div>
        </template>

        <section v-else class="request-state" aria-labelledby="empty-title">
          <h2 id="empty-title">Позиции заявки</h2>
          <p>В заявке пока нет позиций</p>
        </section>
      </template>
    </main>

    <footer class="application-footer">
      <div class="application-footer__inner">
        <p>ДемоСнаб · учебный кабинет покупателя</p>
        <a href="#top">Наверх</a>
      </div>
    </footer>
  </div>
</template>
