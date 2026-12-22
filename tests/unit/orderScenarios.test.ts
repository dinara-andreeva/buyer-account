import { describe, expect, it } from 'vitest';
import canonicalOrder from '../../public/data/order.json';
import {
  defaultDemoState,
  demoStates,
  getProcessingTimeline,
  parseDemoState,
  paymentStatusLabels,
  processingStatusMetadata,
  projectOrder,
} from '../../src/lib/orderScenarios';
import { orderSchema } from '../../src/schemas/order';
import type { DemoState } from '../../src/types/order';

const source = orderSchema.parse(canonicalOrder);

describe('parseDemoState', () => {
  it.each(demoStates)('accepts %s', (state) => {
    expect(parseDemoState(state)).toBe(state);
  });

  it.each([null, '', 'unknown', 'completed'])(
    'falls back from invalid value %s',
    (value) => {
      expect(parseDemoState(value)).toBe('invoice_ready');
    },
  );

  it('offers exactly three demo states with the canonical default', () => {
    expect(demoStates).toEqual(['received', 'matching', 'invoice_ready']);
    expect(defaultDemoState).toBe('invoice_ready');
    expect(demoStates).not.toContain('completed');
  });
});

describe('projectOrder', () => {
  it('projects received with all original positions pending and no invoice', () => {
    const view = projectOrder(source, 'received');

    expect(view.processingStatus).toBe('received');
    expect(view.paymentStatus).toBe('not_issued');
    expect(view.invoice).toBeNull();
    expect(view.processedCount).toBe(0);
    expect(view.totalCount).toBe(10);
    expect(view.evaluatedTotalKopecks).toBe(0);
    expect(
      view.items.map(({ id, clientName, quantity, unit }) => ({
        id,
        clientName,
        quantity,
        unit,
      })),
    ).toEqual(
      source.items.map(({ id, clientName, quantity, unit }) => ({
        id,
        clientName,
        quantity,
        unit,
      })),
    );

    for (const item of view.items) {
      expect(item).toMatchObject({
        status: 'pending',
        supplierName: null,
        supplierSku: null,
        unitPriceKopecks: null,
        lineTotalKopecks: null,
        shippingEta: null,
      });
    }
  });

  it('projects matching with canonical selection but no issued invoice', () => {
    const view = projectOrder(source, 'matching');

    expect(view.processingStatus).toBe('matching');
    expect(view.paymentStatus).toBe('not_issued');
    expect(view.invoice).toBeNull();
    expect(view.items).toEqual(source.items);
    expect(view.processedCount).toBe(9);
    expect(view.totalCount).toBe(10);
    expect(view.evaluatedTotalKopecks).toBe(13178600);
    expect(view.items[9]).toMatchObject({
      id: 10,
      status: 'pending',
      supplierName: null,
      supplierSku: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
    });
  });

  it('projects invoice_ready with the exact total and supplied invoice', () => {
    const view = projectOrder(source, 'invoice_ready');

    expect(view.processingStatus).toBe('invoice_ready');
    expect(view.paymentStatus).toBe('unpaid');
    expect(view.items).toEqual(source.items);
    expect(view.processedCount).toBe(9);
    expect(view.totalCount).toBe(10);
    expect(view.evaluatedTotalKopecks).toBe(13178600);
    expect(view.invoice).toEqual(source.invoice);
    expect(view.invoice?.number).toBe('DEMO-853933');
    expect(view.invoice?.url).toBe('/materials/invoice-demo.pdf');
    expect(view.items[9]).toEqual(source.items[9]);
  });

  it('does not mutate the source and returns independent nested objects', () => {
    const sourceSnapshot = structuredClone(source);
    const views = demoStates.map((state: DemoState) =>
      projectOrder(source, state),
    );

    expect(source).toEqual(sourceSnapshot);

    for (const view of views) {
      expect(view.items).not.toBe(source.items);
      expect(view.payer).not.toBe(source.payer);
      view.items.forEach((item, index) => {
        expect(item).not.toBe(source.items[index]);
      });
    }

    expect(views[2].invoice).not.toBe(source.invoice);
    expect(source.items[9]).toEqual(sourceSnapshot.items[9]);
  });
});

describe('status metadata', () => {
  it('maps exact Russian processing labels and next steps', () => {
    expect(
      Object.fromEntries(
        Object.entries(processingStatusMetadata).map(
          ([status, metadata]) => [status, metadata.label],
        ),
      ),
    ).toEqual({
      received: 'Заявка получена',
      matching: 'Подбираем товары',
      invoice_ready: 'Счёт по подобранным позициям готов',
      completed: 'Обработка завершена',
    });

    expect(
      Object.fromEntries(
        Object.entries(processingStatusMetadata).map(
          ([status, metadata]) => [status, metadata.nextStep],
        ),
      ),
    ).toEqual({
      received: 'matching',
      matching: 'invoice_ready',
      invoice_ready: 'completed',
      completed: null,
    });
  });

  it('provides buyer-action explanations for every processing status', () => {
    for (const metadata of Object.values(processingStatusMetadata)) {
      expect(metadata.buyerAction.length).toBeGreaterThan(0);
    }
    expect(processingStatusMetadata.received.buyerAction).toContain(
      'Оплачивать сейчас не нужно',
    );
    expect(processingStatusMetadata.matching.buyerAction).toContain(
      'Действий по оплате не требуется',
    );
    expect(processingStatusMetadata.invoice_ready.buyerAction).toContain(
      'Реальная оплата в прототипе недоступна',
    );
  });

  it('keeps payment labels separate and has no paid state', () => {
    expect(paymentStatusLabels).toEqual({
      not_issued: 'Счёт ещё не выставлен',
      unpaid: 'Счёт не оплачен',
    });
  });
});

describe('getProcessingTimeline', () => {
  it('keeps matching current while the invoice is ready and an item is pending', () => {
    expect(getProcessingTimeline('invoice_ready', true)).toEqual([
      { status: 'received', label: 'Заявка получена', state: 'complete' },
      { status: 'matching', label: 'Подбираем товары', state: 'current' },
      {
        status: 'invoice_ready',
        label: 'Счёт по подобранным позициям готов',
        state: 'complete',
      },
      {
        status: 'completed',
        label: 'Обработка завершена',
        state: 'upcoming',
      },
    ]);
  });

  it('supports completed as a processing step only', () => {
    const timeline = getProcessingTimeline('completed');

    expect(timeline.map((step) => step.state)).toEqual([
      'complete',
      'complete',
      'complete',
      'current',
    ]);
    expect(demoStates).not.toContain(timeline[3].status);
  });
});
