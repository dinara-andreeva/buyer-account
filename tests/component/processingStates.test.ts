import {
  enableAutoUnmount,
  flushPromises,
  mount,
} from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import canonicalOrder from '../../public/data/order.json';
import App from '../../src/App.vue';
import DemoStateSwitcher from '../../src/components/DemoStateSwitcher.vue';
import InvoiceDownload from '../../src/components/InvoiceDownload.vue';
import ProcessingTimeline from '../../src/components/ProcessingTimeline.vue';
import { projectOrder } from '../../src/lib/orderScenarios';
import { fetchOrder } from '../../src/lib/orderRepository';
import { orderSchema } from '../../src/schemas/order';

vi.mock('../../src/lib/orderRepository', () => ({
  fetchOrder: vi.fn(),
}));

enableAutoUnmount(afterEach);

const source = orderSchema.parse(canonicalOrder);
const fetchOrderMock = vi.mocked(fetchOrder);

beforeEach(() => {
  fetchOrderMock.mockReset();
  fetchOrderMock.mockResolvedValue(source);
  window.history.replaceState(null, '', '/buyer-account/');
});

describe('DemoStateSwitcher', () => {
  it('renders a labeled native select and emits the selected state', async () => {
    const wrapper = mount(DemoStateSwitcher, {
      props: { selectedState: 'invoice_ready' },
    });
    const select = wrapper.get('select');

    expect(wrapper.get('label').text()).toBe('Демо-состояние');
    expect(wrapper.get('label').attributes('for')).toBe(
      select.attributes('id'),
    );
    expect(select.findAll('option').map((option) => option.attributes('value')))
      .toEqual(['received', 'matching', 'invoice_ready']);

    await select.setValue('received');

    expect(wrapper.emitted('change')).toEqual([['received']]);
  });
});

describe('ProcessingTimeline', () => {
  it('renders four textual steps and one current step', () => {
    const wrapper = mount(ProcessingTimeline, {
      props: { currentStatus: 'invoice_ready' },
    });
    const steps = wrapper.findAll('ol > li');

    expect(steps).toHaveLength(4);
    expect(steps[0].text()).toContain('Завершено');
    expect(steps[2].text()).toContain('Текущий этап');
    expect(steps[2].attributes('aria-current')).toBe('step');
    expect(steps[3].text()).toContain('Обработка завершена');
    expect(steps[3].text()).toContain('Предстоящий этап');
    expect(wrapper.findAll('[aria-current="step"]')).toHaveLength(1);
  });
});

describe('InvoiceDownload', () => {
  it.each(['received', 'matching'] as const)(
    'shows not_issued and no active invoice link for %s',
    (state) => {
      const view = projectOrder(source, state);
      const wrapper = mount(InvoiceDownload, {
        props: {
          invoice: view.invoice,
          paymentStatus: view.paymentStatus,
        },
      });

      expect(wrapper.text()).toContain('Счёт ещё не выставлен');
      expect(wrapper.text()).toContain('Ссылка на скачивание появится');
      expect(wrapper.find('a').exists()).toBe(false);
    },
  );

  it('shows unpaid and the real download only for invoice_ready', () => {
    const view = projectOrder(source, 'invoice_ready');
    const wrapper = mount(InvoiceDownload, {
      props: {
        invoice: view.invoice,
        paymentStatus: view.paymentStatus,
      },
    });
    const link = wrapper.get('a');

    expect(wrapper.text()).toContain('Счёт не оплачен');
    expect(link.attributes('href')).toBe(
      '/buyer-account/materials/invoice-demo.pdf',
    );
    expect(link.attributes('download')).toBe('invoice-demo.pdf');
  });
});

describe('App processing-state integration', () => {
  it.each([
    { state: 'received', label: 'Заявка получена' },
    { state: 'matching', label: 'Подбираем товары' },
    {
      state: 'invoice_ready',
      label: 'Счёт по подобранным позициям готов',
    },
  ] as const)('renders a directly opened $state URL', async ({ state, label }) => {
    window.history.replaceState(null, '', `/buyer-account/?state=${state}`);
    const wrapper = mount(App);
    await flushPromises();

    expect(wrapper.text()).toContain(label);
    expect(
      (wrapper.get('#demo-state').element as HTMLSelectElement).value,
    ).toBe(state);
    expect(wrapper.findAll('[aria-current="step"]')).toHaveLength(1);
  });

  it('updates the URL and rendered order after selector changes', async () => {
    const wrapper = mount(App);
    await flushPromises();

    expect(wrapper.find('.invoice-link').exists()).toBe(true);

    await wrapper.get('#demo-state').setValue('received');
    await flushPromises();

    expect(window.location.search).toBe('?state=received');
    expect(wrapper.text()).toContain('Заявка получена');
    expect(wrapper.text()).toContain('Пока нет оценённых позиций');
    expect(wrapper.findAll('.item-status.pending')).toHaveLength(10);
    expect(wrapper.find('.invoice-link').exists()).toBe(false);
    expect(wrapper.text()).toContain('Счёт ещё не выставлен');
  });

  it('warns, falls back, and normalizes an invalid query', async () => {
    window.history.replaceState(
      null,
      '',
      '/buyer-account/?state=unknown&review=1#positions',
    );
    const wrapper = mount(App);
    await flushPromises();

    expect(wrapper.get('[role="status"].query-warning').text()).toContain(
      'Неизвестное состояние в адресе',
    );
    expect(wrapper.text()).toContain('Счёт по подобранным позициям готов');
    expect(wrapper.find('.invoice-link').exists()).toBe(true);
    expect(window.location.search).toBe('?state=invoice_ready&review=1');
    expect(window.location.hash).toBe('#positions');
  });
});
