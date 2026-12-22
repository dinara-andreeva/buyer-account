import { getEvaluatedTotalKopecks } from './money';
import type { Order, OrderItem } from '../schemas/order';
import type {
  BuyerOrderView,
  DemoState,
  ProcessingStatus,
  ViewPaymentStatus,
} from '../types/order';

export const demoStates = [
  'received',
  'matching',
  'invoice_ready',
] as const satisfies readonly DemoState[];

export const defaultDemoState: DemoState = 'invoice_ready';

export function parseDemoState(value: string | null): DemoState {
  return demoStates.find((state) => state === value) ?? defaultDemoState;
}

export interface ProcessingStatusMetadata {
  label: string;
  nextStep: ProcessingStatus | null;
  buyerAction: string;
}

export const processingStatusMetadata = {
  received: {
    label: 'Заявка получена',
    nextStep: 'matching',
    buyerAction:
      'Действий не требуется. Заявка зарегистрирована; следующим этапом будет подбор товаров. Оплачивать сейчас не нужно.',
  },
  matching: {
    label: 'Подбираем товары',
    nextStep: 'invoice_ready',
    buyerAction:
      'Действий по оплате не требуется. Дождитесь, пока мы завершим подбор оставшихся позиций.',
  },
  invoice_ready: {
    label: 'Счёт по подобранным позициям готов',
    nextStep: 'completed',
    buyerAction:
      'Скачайте учебный счёт для ознакомления. Реальная оплата в прототипе недоступна; итог может измениться после подбора позиции 10.',
  },
  completed: {
    label: 'Обработка завершена',
    nextStep: null,
    buyerAction:
      'Действий в учебном прототипе не требуется. Подбор и обновление предложения завершены.',
  },
} as const satisfies Record<ProcessingStatus, ProcessingStatusMetadata>;

export const paymentStatusLabels = {
  not_issued: 'Счёт ещё не выставлен',
  unpaid: 'Счёт не оплачен',
} as const satisfies Record<ViewPaymentStatus, string>;

export type ProcessingStepState = 'complete' | 'current' | 'upcoming';

export interface ProcessingTimelineStep {
  status: ProcessingStatus;
  label: string;
  state: ProcessingStepState;
}

export const processingSteps = [
  'received',
  'matching',
  'invoice_ready',
  'completed',
] as const satisfies readonly ProcessingStatus[];

export function getProcessingTimeline(
  currentStatus: ProcessingStatus,
  hasPendingItems = false,
): ProcessingTimelineStep[] {
  const currentIndex = processingSteps.indexOf(currentStatus);
  const selectionContinues =
    currentStatus === 'invoice_ready' && hasPendingItems;

  return processingSteps.map(
    (status, index): ProcessingTimelineStep => ({
      status,
      label: processingStatusMetadata[status].label,
      state: selectionContinues
        ? status === 'matching'
          ? 'current'
          : status === 'received' || status === 'invoice_ready'
            ? 'complete'
            : 'upcoming'
        : index < currentIndex
          ? 'complete'
          : index === currentIndex
            ? 'current'
            : 'upcoming',
    }),
  );
}

function copyItems(items: readonly OrderItem[]): OrderItem[] {
  return items.map((item): OrderItem => ({ ...item }));
}

function makePendingItem(item: OrderItem): OrderItem {
  return {
    id: item.id,
    clientName: item.clientName,
    quantity: item.quantity,
    unit: item.unit,
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending',
  };
}

function createBuyerOrderView(
  source: Order,
  processingStatus: DemoState,
  paymentStatus: ViewPaymentStatus,
  items: OrderItem[],
  invoice: Order['invoice'] | null,
  processingNote: string,
): BuyerOrderView {
  return {
    number: source.number,
    processingStatus,
    paymentStatus,
    processedCount: items.filter((item) => item.status === 'matched').length,
    totalCount: items.length,
    currency: source.currency,
    evaluatedTotalKopecks: getEvaluatedTotalKopecks(items),
    payer: { ...source.payer },
    invoice,
    items,
    processingNote,
  };
}

export function projectOrder(
  source: Order,
  state: DemoState,
): BuyerOrderView {
  if (state === 'received') {
    return createBuyerOrderView(
      source,
      state,
      'not_issued',
      source.items.map(makePendingItem),
      null,
      'Учебный более ранний снимок: заявка зарегистрирована, все исходные позиции ожидают подбора. Счёт ещё не выставлен.',
    );
  }

  if (state === 'matching') {
    return createBuyerOrderView(
      source,
      state,
      'not_issued',
      copyItems(source.items),
      null,
      'Учебный более ранний снимок: девять позиций подобраны, одна ожидает подбора. Счёт ещё не выставлен.',
    );
  }

  return createBuyerOrderView(
    source,
    state,
    source.paymentStatus,
    copyItems(source.items),
    { ...source.invoice },
    'Подобраны 9 из 10 позиций. Счёт на оценённые товары готов, а по оставшейся позиции подбор продолжается.',
  );
}
