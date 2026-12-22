import { z } from 'zod';

const itemBaseFields = {
  id: z.number().int().positive(),
  clientName: z.string().min(1),
  quantity: z.number().int().positive(),
  unit: z.string().min(1),
};

const matchedItemSchema = z
  .object({
    ...itemBaseFields,
    supplierName: z.string().min(1),
    supplierSku: z.string().min(1),
    unitPriceKopecks: z.number().int().nonnegative(),
    lineTotalKopecks: z.number().int().nonnegative(),
    shippingEta: z.string().min(1),
    status: z.literal('matched'),
  })
  .strict();

const pendingItemSchema = z
  .object({
    ...itemBaseFields,
    supplierName: z.null(),
    supplierSku: z.null(),
    unitPriceKopecks: z.null(),
    lineTotalKopecks: z.null(),
    shippingEta: z.null(),
    status: z.literal('pending'),
  })
  .strict();

export const orderItemSchema = z.discriminatedUnion('status', [
  matchedItemSchema,
  pendingItemSchema,
]);

export const orderSchema = z
  .object({
    number: z.string().min(1),
    paymentStatus: z.literal('unpaid'),
    processedCount: z.number().int().nonnegative(),
    totalCount: z.number().int().nonnegative(),
    currency: z.literal('RUB'),
    totalKopecks: z.number().int().nonnegative(),
    payer: z
      .object({
        name: z.string().min(1),
        inn: z.string().min(1),
        kpp: z.string().min(1),
        address: z.string().min(1),
        email: z.email(),
        isFictional: z.literal(true),
        note: z.string().min(1),
      })
      .strict(),
    invoice: z
      .object({
        number: z.string().min(1),
        filename: z.string().min(1),
        url: z.string().min(1),
        isTraining: z.literal(true),
        note: z.string().min(1),
      })
      .strict(),
    items: z.array(orderItemSchema),
    processingNote: z.string().min(1),
  })
  .strict()
  .superRefine((order, ctx) => {
    for (const [index, item] of order.items.entries()) {
      if (
        item.status === 'matched' &&
        item.quantity * item.unitPriceKopecks !== item.lineTotalKopecks
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['items', index, 'lineTotalKopecks'],
          message: 'Line total must equal quantity multiplied by unit price',
        });
      }
    }

    const matchedItems = order.items.filter(
      (item) => item.status === 'matched',
    );
    const evaluatedTotal = matchedItems.reduce(
      (total, item) => total + item.lineTotalKopecks,
      0,
    );

    if (order.processedCount !== matchedItems.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['processedCount'],
        message: 'Processed count must equal the number of matched items',
      });
    }

    if (order.totalCount !== order.items.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['totalCount'],
        message: 'Total count must equal the number of items',
      });
    }

    if (order.totalKopecks !== evaluatedTotal) {
      ctx.addIssue({
        code: 'custom',
        path: ['totalKopecks'],
        message: 'Order total must equal the sum of matched line totals',
      });
    }
  });

export type OrderItem = z.infer<typeof orderItemSchema>;
export type Order = z.infer<typeof orderSchema>;
