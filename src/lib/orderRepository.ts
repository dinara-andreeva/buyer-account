import { orderDataUrl } from './assets';
import { orderSchema, type Order } from '../schemas/order';

export class OrderDataError extends Error {
  constructor(options?: ErrorOptions) {
    super('Order response data is invalid', options);
    this.name = 'OrderDataError';
  }
}

export async function fetchOrder(
  fetchImplementation: typeof fetch = fetch,
): Promise<Order> {
  const response = await fetchImplementation(orderDataUrl);

  if (!response.ok) {
    throw new Error(`Order request failed with status ${response.status}`);
  }

  try {
    const data: unknown = await response.json();
    return orderSchema.parse(data);
  } catch (error) {
    throw new OrderDataError({ cause: error });
  }
}
