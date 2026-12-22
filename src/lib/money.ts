import type { OrderItem } from '../schemas/order';

const rubFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function getEvaluatedTotalKopecks(items: readonly OrderItem[]): number {
  return items.reduce(
    (total, item) =>
      item.status === 'matched' ? total + item.lineTotalKopecks : total,
    0,
  );
}

export function formatRub(kopecks: number): string {
  return rubFormatter.format(kopecks / 100);
}
