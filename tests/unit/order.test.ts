import { describe, expect, it } from 'vitest';
import canonicalOrder from '../../public/data/order.json';
import { getAssetUrl, orderDataUrl } from '../../src/lib/assets';
import { formatRub, getEvaluatedTotalKopecks } from '../../src/lib/money';
import { orderSchema } from '../../src/schemas/order';

const order = orderSchema.parse(canonicalOrder);

describe('canonical order', () => {
  it('validates every matched line using integer kopecks', () => {
    const matchedItems = order.items.filter(
      (item) => item.status === 'matched',
    );

    expect(matchedItems).toHaveLength(9);
    for (const item of matchedItems) {
      expect(item.quantity * item.unitPriceKopecks).toBe(
        item.lineTotalKopecks,
      );
    }
  });

  it('derives nine matched, one pending, and ten total positions', () => {
    const matchedCount = order.items.filter(
      (item) => item.status === 'matched',
    ).length;
    const pendingCount = order.items.filter(
      (item) => item.status === 'pending',
    ).length;

    expect(matchedCount).toBe(9);
    expect(pendingCount).toBe(1);
    expect(order.items).toHaveLength(10);
    expect(order.processedCount).toBe(matchedCount);
    expect(order.totalCount).toBe(order.items.length);
  });

  it('derives and formats the exact evaluated total', () => {
    const total = getEvaluatedTotalKopecks(order.items);

    expect(total).toBe(13178600);
    expect(order.totalKopecks).toBe(total);
    expect(formatRub(total)).toBe('131\u00a0786\u00a0₽');
  });

  it('keeps position 10 pending without a zero-price interpretation', () => {
    const pendingItem = order.items[9];

    expect(pendingItem).toMatchObject({
      id: 10,
      clientName: 'Тройник DN160/110 45°',
      quantity: 4,
      unit: 'шт.',
      status: 'pending',
      supplierName: null,
      supplierSku: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
    });
    expect(getEvaluatedTotalKopecks([pendingItem])).toBe(0);
    expect(getEvaluatedTotalKopecks(order.items)).toBe(
      order.totalKopecks,
    );
  });
});

describe('asset URLs', () => {
  it('uses the Pages base path for JSON and invoice assets', () => {
    expect(orderDataUrl).toBe('/buyer-account/data/order.json');
    expect(getAssetUrl(canonicalOrder.invoice.url)).toBe(
      '/buyer-account/materials/invoice-demo.pdf',
    );
  });
});
