import { computed, onMounted, ref } from 'vue';
import {
  createDemoStateUrl,
  readDemoStateQuery,
} from '../lib/demoStateUrl';
import { projectOrder } from '../lib/orderScenarios';
import { fetchOrder, OrderDataError } from '../lib/orderRepository';
import type { Order } from '../schemas/order';
import type { BuyerOrderView, DemoState } from '../types/order';

export function useOrder() {
  const sourceOrder = ref<Order | null>(null);
  const isLoading = ref(true);
  const errorMessage = ref<string | null>(null);

  const initialQuery = readDemoStateQuery(window.location.search);
  const selectedDemoState = ref<DemoState>(initialQuery.state);
  const demoStateWarning = ref<string | null>(
    initialQuery.isInvalid
      ? 'Неизвестное состояние в адресе. Показан вариант «Счёт по подобранным позициям готов»; ссылка исправлена.'
      : null,
  );

  if (initialQuery.isInvalid) {
    window.history.replaceState(
      null,
      '',
      createDemoStateUrl(window.location.href, initialQuery.state),
    );
  }

  const order = computed((): BuyerOrderView | null => {
    return sourceOrder.value
      ? projectOrder(sourceOrder.value, selectedDemoState.value)
      : null;
  });

  function changeDemoState(state: DemoState): void {
    selectedDemoState.value = state;
    demoStateWarning.value = null;
    window.history.replaceState(
      null,
      '',
      createDemoStateUrl(window.location.href, state),
    );
  }

  async function loadOrder(): Promise<void> {
    sourceOrder.value = null;
    errorMessage.value = null;
    isLoading.value = true;

    try {
      sourceOrder.value = await fetchOrder();
    } catch (error) {
      errorMessage.value =
        error instanceof OrderDataError
          ? 'Данные заявки имеют неверный формат. Попробуйте повторить загрузку.'
          : 'Не удалось загрузить заявку. Проверьте соединение и попробуйте ещё раз.';
    } finally {
      isLoading.value = false;
    }
  }

  onMounted(loadOrder);

  return {
    order,
    isLoading,
    errorMessage,
    loadOrder,
    selectedDemoState,
    demoStateWarning,
    changeDemoState,
  };
}
