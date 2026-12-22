import {
  enableAutoUnmount,
  flushPromises,
  mount,
} from '@vue/test-utils';
import { defineComponent, h, nextTick } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import canonicalOrder from '../../public/data/order.json';
import App from '../../src/App.vue';
import { useOrder } from '../../src/composables/useOrder';
import {
  fetchOrder,
  OrderDataError,
} from '../../src/lib/orderRepository';
import { orderSchema, type Order } from '../../src/schemas/order';

vi.mock('../../src/lib/orderRepository', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../src/lib/orderRepository')>();
  return { ...actual, fetchOrder: vi.fn() };
});

enableAutoUnmount(afterEach);

const source = orderSchema.parse(canonicalOrder);
const fetchOrderMock = vi.mocked(fetchOrder);

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });

  return { promise, resolve, reject };
}

beforeEach(() => {
  fetchOrderMock.mockReset();
  fetchOrderMock.mockResolvedValue(source);
  window.history.replaceState(null, '', '/buyer-account/');
});

describe('App request states', () => {
  it('shows accessible loading without a false total and then renders success', async () => {
    const pending = createDeferred<Order>();
    fetchOrderMock.mockReturnValueOnce(pending.promise);
    const wrapper = mount(App);

    expect(wrapper.get('main').attributes('aria-busy')).toBe('true');
    expect(wrapper.get('[role="status"]').text()).toBe(
      'Загружаем данные заявки…',
    );
    expect(wrapper.find('.order-summary').exists()).toBe(false);
    expect(wrapper.find('.invoice-link').exists()).toBe(false);
    expect(wrapper.find('.items-list').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('0 ₽');

    pending.resolve(source);
    await flushPromises();

    expect(wrapper.get('main').attributes('aria-busy')).toBe('false');
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
    expect(wrapper.get('.request-number').text()).toContain('853933');
    expect(wrapper.findAll('.items-list article')).toHaveLength(10);
  });

  it('shows an explicit empty state without total or invoice claims', async () => {
    const emptySource = orderSchema.parse({
      ...structuredClone(canonicalOrder),
      items: [],
      processedCount: 0,
      totalCount: 0,
      totalKopecks: 0,
    });
    fetchOrderMock.mockResolvedValueOnce(emptySource);
    const wrapper = mount(App);
    await flushPromises();

    expect(
      wrapper.get('section[aria-labelledby="empty-title"]').text(),
    ).toContain('В заявке пока нет позиций');
    expect(wrapper.get('.request-number').text()).toContain('853933');

    for (const selector of [
      '.processing-section',
      '.processing-timeline',
      '.payment-section',
      '.order-summary',
      '.items-section',
      '.demo-switcher',
    ]) {
      expect(wrapper.find(selector).exists()).toBe(false);
    }
  });

  it('shows a friendly failure and recovers through the native retry button', async () => {
    fetchOrderMock.mockRejectedValueOnce(new Error('Network details hidden'));
    const wrapper = mount(App, { attachTo: document.body });
    await flushPromises();

    const alert = wrapper.get('[role="alert"]');
    expect(alert.text()).toContain(
      'Не удалось загрузить заявку. Проверьте соединение и попробуйте ещё раз.',
    );
    expect(alert.text()).not.toContain('Network details hidden');
    expect(wrapper.find('.order-summary').exists()).toBe(false);
    expect(wrapper.find('.items-list').exists()).toBe(false);

    const retry = alert.get('button');
    expect(retry.text()).toBe('Повторить');
    expect(retry.attributes('type')).toBe('button');
    retry.element.focus();
    expect(document.activeElement).toBe(retry.element);

    await retry.trigger('click');
    await flushPromises();

    expect(fetchOrderMock).toHaveBeenCalledTimes(2);
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(wrapper.get('.request-number').text()).toContain('853933');
    expect(wrapper.findAll('.items-list article')).toHaveLength(10);
    expect(wrapper.get('.evaluated-total').text()).toContain(
      '131\u00a0786\u00a0₽',
    );
    expect(wrapper.get('.invoice-link').attributes('href')).toBe(
      '/buyer-account/materials/invoice-demo.pdf',
    );
  });

  it('shows a safe data-format error without internal details', async () => {
    fetchOrderMock.mockRejectedValueOnce(
      new OrderDataError({
        cause: new Error('ZodError at items.0.lineTotalKopecks'),
      }),
    );
    const wrapper = mount(App);
    await flushPromises();

    const alert = wrapper.get('[role="alert"]');
    expect(alert.text()).toContain(
      'Данные заявки имеют неверный формат. Попробуйте повторить загрузку.',
    );
    expect(alert.text()).not.toContain('ZodError');
    expect(alert.text()).not.toContain('items.0.lineTotalKopecks');
    expect(alert.get('button').text()).toBe('Повторить');
    expect(wrapper.find('.request-number').exists()).toBe(false);
    expect(wrapper.find('.order-summary').exists()).toBe(false);
  });

  it('clears a previous success before a later request fails', async () => {
    let reload: (() => Promise<void>) | undefined;
    const Harness = defineComponent({
      setup() {
        const { order, isLoading, errorMessage, loadOrder } = useOrder();
        reload = loadOrder;

        return () =>
          h('div', [
            h('span', { id: 'request' }, order.value?.number ?? ''),
            h('span', { id: 'request-loading' }, String(isLoading.value)),
            h('span', { id: 'request-error' }, errorMessage.value ?? ''),
          ]);
      },
    });
    const wrapper = mount(Harness);
    await flushPromises();

    expect(wrapper.get('#request').text()).toBe('853933');

    const pending = createDeferred<Order>();
    fetchOrderMock.mockReturnValueOnce(pending.promise);
    if (!reload) {
      throw new Error('The test harness did not expose retry');
    }
    const loading = reload();
    await nextTick();

    expect(wrapper.get('#request').text()).toBe('');
    expect(wrapper.get('#request-loading').text()).toBe('true');
    expect(wrapper.get('#request-error').text()).toBe('');

    pending.reject(new Error('Connection lost'));
    await loading;
    await nextTick();

    expect(wrapper.get('#request').text()).toBe('');
    expect(wrapper.get('#request-loading').text()).toBe('false');
    expect(wrapper.get('#request-error').text()).toContain(
      'Не удалось загрузить заявку',
    );
  });
});
