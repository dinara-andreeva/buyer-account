import { onMounted, ref } from 'vue';
import { fetchOrder } from '../lib/orderRepository';
import type { Order } from '../schemas/order';

export function useOrder() {
  const order = ref<Order | null>(null);
  const isLoading = ref(true);
  const errorMessage = ref<string | null>(null);

  async function loadOrder(): Promise<void> {
    order.value = null;
    errorMessage.value = null;
    isLoading.value = true;

    try {
      order.value = await fetchOrder();
    } catch {
      errorMessage.value =
        'Не удалось загрузить заявку. Проверьте соединение и попробуйте ещё раз.';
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
  };
}
