import { orderDataUrl } from './assets';
import { orderSchema, type Order } from '../schemas/order';

export async function fetchOrder(
  fetchImplementation: typeof fetch = fetch,
): Promise<Order> {
  const response = await fetchImplementation(orderDataUrl);

  if (!response.ok) {
    throw new Error(`Order request failed with status ${response.status}`);
  }

  const data: unknown = await response.json();
  return orderSchema.parse(data);
}
