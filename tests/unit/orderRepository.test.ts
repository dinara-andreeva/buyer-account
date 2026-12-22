import { describe, expect, it, vi } from 'vitest';
import canonicalOrder from '../../public/data/order.json';
import {
  fetchOrder,
  OrderDataError,
} from '../../src/lib/orderRepository';

function fetchResponse(response: Response): typeof fetch {
  return vi.fn<typeof fetch>().mockResolvedValue(response);
}

describe('fetchOrder', () => {
  it('loads and validates the canonical order without mutating it', async () => {
    const sourceSnapshot = structuredClone(canonicalOrder);
    const fetchMock = fetchResponse(Response.json(canonicalOrder));

    await expect(fetchOrder(fetchMock)).resolves.toEqual(canonicalOrder);
    expect(fetchMock).toHaveBeenCalledWith('/buyer-account/data/order.json');
    expect(canonicalOrder).toEqual(sourceSnapshot);
  });

  it('rejects a non-OK HTTP response', async () => {
    const fetchMock = fetchResponse(new Response(null, { status: 503 }));

    await expect(fetchOrder(fetchMock)).rejects.toThrow('503');
  });

  it('preserves a network failure as a request error', async () => {
    const networkError = new Error('Connection lost');
    const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(networkError);

    await expect(fetchOrder(fetchMock)).rejects.toBe(networkError);
  });

  it('rejects malformed JSON', async () => {
    const fetchMock = fetchResponse(
      new Response('{invalid', {
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await expect(fetchOrder(fetchMock)).rejects.toBeInstanceOf(OrderDataError);
  });

  it('rejects incorrect counts and total metadata', async () => {
    const invalidOrder = structuredClone(canonicalOrder);
    invalidOrder.processedCount = 8;
    invalidOrder.totalCount = 9;
    invalidOrder.totalKopecks = 0;
    const fetchMock = fetchResponse(Response.json(invalidOrder));

    await expect(fetchOrder(fetchMock)).rejects.toBeInstanceOf(OrderDataError);
  });

  it('rejects a matched line with incorrect arithmetic', async () => {
    const invalidOrder = structuredClone(canonicalOrder);
    invalidOrder.items[0].lineTotalKopecks = 1;
    const fetchMock = fetchResponse(Response.json(invalidOrder));

    await expect(fetchOrder(fetchMock)).rejects.toThrow();
  });

  it('rejects a matched item without supplier data', async () => {
    const invalidOrder = structuredClone(canonicalOrder);
    invalidOrder.items[0].supplierName = null;
    const fetchMock = fetchResponse(Response.json(invalidOrder));

    await expect(fetchOrder(fetchMock)).rejects.toThrow();
  });

  it('rejects a pending item with invented proposal data', async () => {
    const invalidOrder = structuredClone(canonicalOrder);
    invalidOrder.items[9].supplierName = 'Несуществующий товар';
    const fetchMock = fetchResponse(Response.json(invalidOrder));

    await expect(fetchOrder(fetchMock)).rejects.toThrow();
  });
});
