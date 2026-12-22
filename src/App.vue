<script setup lang="ts">
import { computed } from 'vue';
import DemoStateSwitcher from './components/DemoStateSwitcher.vue';
import InvoiceDownload from './components/InvoiceDownload.vue';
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

const statusMetadata = computed(() =>
  order.value
    ? processingStatusMetadata[order.value.processingStatus]
    : null,
);
const nextStepLabel = computed(() => {
  const nextStep = statusMetadata.value?.nextStep;
  return nextStep ? processingStatusMetadata[nextStep].label : null;
});
</script>

<template>
  <main class="app-shell" :aria-busy="isLoading">
    <header class="app-header">
      <h1>Кабинет покупателя</h1>
      <p class="educational-notice" role="note">
        Учебный прототип: реквизиты и счёт вымышлены и не предназначены для
        реальных платежей.
      </p>
      <OrderHeader
        v-if="order && !isLoading && !errorMessage"
        :order="order"
      />
    </header>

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
        <section
          v-if="statusMetadata"
          class="processing-section"
          aria-labelledby="processing-title"
          aria-live="polite"
        >
          <h2 id="processing-title">Обработка заявки</h2>
          <p class="processing-status">
            <span class="status-label">Текущий статус</span>
            <strong>{{ statusMetadata.label }}</strong>
          </p>
          <p>{{ order.processingNote }}</p>
          <p v-if="nextStepLabel">
            <strong>Что дальше:</strong> {{ nextStepLabel }}
          </p>
          <p class="buyer-action">
            <strong>Что делать:</strong> {{ statusMetadata.buyerAction }}
          </p>
        </section>

        <ProcessingTimeline :current-status="order.processingStatus" />
        <PayerDetails :payer="order.payer" />
        <InvoiceDownload
          :invoice="order.invoice"
          :payment-status="order.paymentStatus"
        />
        <OrderSummary :items="order.items" />
        <OrderItems :items="order.items" />
        <DemoStateSwitcher
          :selected-state="selectedDemoState"
          @change="changeDemoState"
        />
      </template>

      <section v-else aria-labelledby="empty-title">
        <h2 id="empty-title">Позиции заявки</h2>
        <p>В заявке пока нет позиций</p>
      </section>
    </template>
  </main>
</template>
