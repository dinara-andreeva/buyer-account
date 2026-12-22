import type { Order, OrderItem } from '../schemas/order';

export type ItemStatus = 'matched' | 'pending';
export type SourcePaymentStatus = 'unpaid';
export type ViewPaymentStatus = SourcePaymentStatus | 'not_issued';
export type ProcessingStatus =
  | 'received'
  | 'matching'
  | 'invoice_ready'
  | 'completed';
export type DemoState = 'received' | 'matching' | 'invoice_ready';

export interface BuyerOrderView {
  number: Order['number'];
  processingStatus: ProcessingStatus;
  paymentStatus: ViewPaymentStatus;
  processedCount: number;
  totalCount: number;
  currency: Order['currency'];
  evaluatedTotalKopecks: number;
  payer: Order['payer'];
  invoice: Order['invoice'] | null;
  items: OrderItem[];
  processingNote: string;
}
