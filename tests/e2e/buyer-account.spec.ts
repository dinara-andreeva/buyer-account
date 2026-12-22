import { readFile } from 'node:fs/promises';
import {
  expect,
  test,
  type Locator,
  type Page,
} from '@playwright/test';
import canonicalOrder from '../../public/data/order.json' with { type: 'json' };

const origin = 'http://127.0.0.1:4173';
const orderDataUrl = `${origin}/buyer-account/data/order.json`;
const invoicePath = '/buyer-account/materials/invoice-demo.pdf';
const evaluatedTotal = '131\u00a0786\u00a0₽';

interface BrowserProblem {
  kind: 'console' | 'pageerror' | 'requestfailed' | 'http';
  url: string;
  detail: string;
  status?: number;
}

function collectBrowserProblems(
  page: Page,
  isExpected: (problem: BrowserProblem) => boolean = () => false,
): BrowserProblem[] {
  const problems: BrowserProblem[] = [];
  const record = (problem: BrowserProblem) => {
    if (!isExpected(problem)) {
      problems.push(problem);
    }
  };

  page.on('pageerror', (error) => {
    record({
      kind: 'pageerror',
      url: page.url(),
      detail: error.message,
    });
  });
  page.on('console', (message) => {
    if (message.type() === 'error') {
      record({
        kind: 'console',
        url: message.location().url,
        detail: message.text(),
      });
    }
  });
  page.on('requestfailed', (request) => {
    record({
      kind: 'requestfailed',
      url: request.url(),
      detail: request.failure()?.errorText ?? 'Unknown request failure',
    });
  });
  page.on('response', (response) => {
    if (response.status() >= 400) {
      record({
        kind: 'http',
        url: response.url(),
        detail: response.statusText(),
        status: response.status(),
      });
    }
  });

  return problems;
}

async function expectVisibleFocus(locator: Locator): Promise<void> {
  await expect(locator).toBeFocused();
  const outline = await locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      style: style.outlineStyle,
      width: Number.parseFloat(style.outlineWidth),
    };
  });
  expect(outline.style).toBe('solid');
  expect(outline.width).toBeGreaterThanOrEqual(3);
}

test('renders the canonical order, pending position, and educational notices', async ({
  page,
}) => {
  const problems = collectBrowserProblems(page);
  await page.goto('./');

  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('.request-number')).toContainText('853933');
  await expect(page.locator('.selection-progress')).toHaveText(
    '9 из 10 позиций подобрано',
  );
  await expect(page.locator('.evaluated-total-value')).toHaveText(
    evaluatedTotal,
  );

  const items = page.locator('ol.items-list article');
  await expect(items).toHaveCount(10);
  const pending = items.nth(9);
  await expect(pending).toContainText('Тройник DN160/110 45°');
  await expect(pending).toContainText('4 шт.');
  await expect(pending).toContainText('Ожидает подбора');
  await expect(pending).toContainText('—');
  await expect(pending.locator('.money-value')).toHaveCount(0);
  await expect(pending).not.toContainText('0 ₽');

  const notices = page.locator('[role="note"]');
  await expect(notices).toHaveCount(3);
  for (const notice of await notices.all()) {
    await expect(notice).toBeVisible();
  }
  await expect(page.locator('.educational-notice')).toContainText(
    'Учебный прототип · вымышленные компания, реквизиты и счёт',
  );
  await expect(page.locator('.payment-status')).toContainText(
    'Счёт не оплачен',
  );
  await expect(page.locator('.invoice-link')).toHaveAttribute(
    'href',
    invoicePath,
  );
  await expect(page.locator('[aria-current="step"]')).toHaveCount(1);
  await expect(page.locator('.timeline-step').last()).toContainText(
    'Обработка завершена',
  );
  await expect(page.locator('.timeline-step').last()).toContainText(
    'Предстоящий этап',
  );

  expect(problems).toEqual([]);
});

test('renders all three direct demo URLs with correct status and invoice behavior', async ({
  page,
}) => {
  const problems = collectBrowserProblems(page);
  const scenarios = [
    {
      state: 'received',
      label: 'Заявка получена',
      payment: 'Счёт ещё не выставлен',
      action: 'Заявка зарегистрирована',
      pendingCount: 10,
      timelineLabel: 'Заявка получена',
      total: 'Пока нет оценённых позиций',
      invoiceCount: 0,
    },
    {
      state: 'matching',
      label: 'Подбираем товары',
      payment: 'Счёт ещё не выставлен',
      action: 'Дождитесь, пока мы завершим подбор',
      pendingCount: 1,
      timelineLabel: 'Подбираем товары',
      total: evaluatedTotal,
      invoiceCount: 0,
    },
    {
      state: 'invoice_ready',
      label: 'Счёт по подобранным позициям готов',
      payment: 'Счёт не оплачен',
      action: 'Скачайте учебный счёт',
      pendingCount: 1,
      timelineLabel: 'Подбираем товары',
      total: evaluatedTotal,
      invoiceCount: 1,
    },
  ] as const;

  for (const scenario of scenarios) {
    await page.goto(`./?state=${scenario.state}`);

    await expect(page.locator('#demo-state')).toHaveValue(scenario.state);
    await expect(page.locator('#demo-state option')).toHaveCount(3);
    await expect(page.locator('#processing-title')).toContainText(
      scenario.label,
    );
    await expect(page.locator('.processing-section')).toContainText(
      scenario.action,
    );
    await expect(page.locator('[aria-current="step"]')).toHaveCount(1);
    await expect(page.locator('.timeline-step.current')).toContainText(
      scenario.timelineLabel,
    );
    await expect(page.locator('.timeline-step.current')).toContainText(
      'Текущий этап',
    );
    await expect(page.locator('.timeline-step').last()).toContainText(
      'Обработка завершена',
    );
    await expect(page.locator('.payment-status strong')).toHaveText(
      scenario.payment,
    );
    await expect(page.locator('.item-status.pending')).toHaveCount(
      scenario.pendingCount,
    );
    await expect(page.locator('.evaluated-total-value')).toHaveText(
      scenario.total,
    );
    await expect(page.locator('ol.items-list article')).toHaveCount(10);
    await expect(page.locator('ol.items-list article').first()).toContainText(
      canonicalOrder.items[0].clientName,
    );
    await expect(page.locator('.invoice-link')).toHaveCount(
      scenario.invoiceCount,
    );
    if (scenario.invoiceCount === 0) {
      await expect(page.locator('.invoice-unavailable')).toContainText(
        'Ссылка на скачивание появится',
      );
    }
    await expect(page).toHaveURL(
      `${origin}/buyer-account/?state=${scenario.state}`,
    );
  }

  expect(problems).toEqual([]);
});

test('warns about an invalid query and normalizes the canonical URL', async ({
  page,
}) => {
  const problems = collectBrowserProblems(page);
  await page.goto('./?state=unknown&review=1#positions');

  await expect(page.locator('.query-warning')).toBeVisible();
  await expect(page.locator('.query-warning')).toContainText(
    'Неизвестное состояние в адресе',
  );
  await expect(page.locator('#processing-title')).toContainText(
    'Счёт по подобранным позициям готов',
  );
  await expect(page.locator('.invoice-link')).toBeVisible();
  await expect(page).toHaveURL(
    `${origin}/buyer-account/?state=invoice_ready&review=1#positions`,
  );

  expect(problems).toEqual([]);
});

test('downloads and validates the real educational PDF', async ({ page }) => {
  const problems = collectBrowserProblems(page);
  await page.goto('./');
  const invoiceLink = page.locator('.invoice-link');
  await expect(invoiceLink).toBeVisible();

  const response = await page.request.get(invoicePath);
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('application/pdf');
  const servedFile = await response.body();
  expect(servedFile.length).toBeGreaterThan(0);
  expect(servedFile.subarray(0, 5).toString()).toBe('%PDF-');

  const downloadPromise = page.waitForEvent('download');
  await invoiceLink.focus();
  await expectVisibleFocus(invoiceLink);
  await page.keyboard.press('Enter');
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('invoice-demo.pdf');
  expect(await download.failure()).toBeNull();

  const downloadPath = await download.path();
  expect(downloadPath).not.toBeNull();
  if (!downloadPath) {
    throw new Error('Playwright did not provide the downloaded file path');
  }
  const file = await readFile(downloadPath);
  expect(file.length).toBeGreaterThan(0);
  expect(file.subarray(0, 5).toString()).toBe('%PDF-');
  expect(file.equals(servedFile)).toBe(true);

  expect(problems).toEqual([]);
});

test('recovers from an intercepted static-data failure with keyboard retry', async ({
  page,
}) => {
  const problems = collectBrowserProblems(
    page,
    (problem) =>
      problem.url === orderDataUrl &&
      ((problem.kind === 'http' && problem.status === 503) ||
        (problem.kind === 'console' && problem.detail.includes('503'))),
  );
  let attempts = 0;
  await page.route(`**${new URL(orderDataUrl).pathname}`, async (route) => {
    attempts += 1;
    if (attempts === 1) {
      await route.fulfill({
        status: 503,
        contentType: 'text/plain',
        body: 'Deliberate test outage',
      });
      return;
    }
    await route.continue();
  });

  await page.goto('./');
  const alert = page.getByRole('alert');
  await expect(alert).toContainText(
    'Не удалось загрузить заявку. Проверьте соединение и попробуйте ещё раз.',
  );
  await expect(page.locator('.request-number')).toHaveCount(0);
  await expect(page.locator('.order-summary')).toHaveCount(0);

  await page.keyboard.press('Tab');
  const retry = page.getByRole('button', { name: 'Повторить' });
  await expectVisibleFocus(retry);
  const retryResponse = page.waitForResponse(
    (response) => response.url() === orderDataUrl && response.status() === 200,
  );
  await page.keyboard.press('Enter');
  await retryResponse;

  expect(attempts).toBe(2);
  await expect(alert).toHaveCount(0);
  await expect(page.locator('.request-number')).toContainText('853933');
  await expect(page.locator('.items-list article')).toHaveCount(10);
  await expect(page.locator('.evaluated-total-value')).toHaveText(
    evaluatedTotal,
  );
  await expect(page.locator('.invoice-link')).toBeVisible();

  expect(problems).toEqual([]);
});

test('shows a safe error for intercepted malformed source data', async ({
  page,
}) => {
  const problems = collectBrowserProblems(page);
  const malformedOrder = structuredClone(canonicalOrder);
  malformedOrder.processedCount = 8;
  await page.route(`**${new URL(orderDataUrl).pathname}`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(malformedOrder),
    });
  });

  await page.goto('./');
  const alert = page.getByRole('alert');
  await expect(alert).toContainText(
    'Данные заявки имеют неверный формат. Попробуйте повторить загрузку.',
  );
  await expect(alert).not.toContainText('ZodError');
  await expect(alert).not.toContainText('processedCount');
  await expect(alert.getByRole('button', { name: 'Повторить' })).toBeVisible();
  await expect(page.locator('.request-number')).toHaveCount(0);
  await expect(page.locator('.order-summary')).toHaveCount(0);

  expect(problems).toEqual([]);
});

test('shows only the empty state for intercepted valid empty items', async ({
  page,
}) => {
  const problems = collectBrowserProblems(page);
  const emptyOrder = {
    ...structuredClone(canonicalOrder),
    items: [],
    processedCount: 0,
    totalCount: 0,
    totalKopecks: 0,
  };
  await page.route(`**${new URL(orderDataUrl).pathname}`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(emptyOrder),
    });
  });

  await page.goto('./');
  await expect(
    page.locator('section[aria-labelledby="empty-title"]'),
  ).toContainText('В заявке пока нет позиций');
  await expect(page.locator('.request-number')).toContainText('853933');
  for (const selector of [
    '.processing-section',
    '.processing-timeline',
    '.payment-section',
    '.order-summary',
    '.items-section',
    '.demo-switcher',
  ]) {
    await expect(page.locator(selector)).toHaveCount(0);
  }

  expect(problems).toEqual([]);
});

test('supports filters, empty reset, and working section anchors', async ({
  page,
}) => {
  const problems = collectBrowserProblems(page);
  await page.goto('./');

  const allFilter = page.getByRole('button', { name: 'Все — 10', exact: true });
  const matchedFilter = page.getByRole('button', {
    name: 'Подобраны — 9',
    exact: true,
  });
  const pendingFilter = page.getByRole('button', {
    name: 'Ожидают — 1',
    exact: true,
  });

  await pendingFilter.focus();
  await expectVisibleFocus(pendingFilter);
  await page.keyboard.press('Enter');
  await expect(pendingFilter).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.items-list article')).toHaveCount(1);
  await expect(page.locator('.items-list article')).toContainText('Позиция 10');

  await matchedFilter.click();
  await expect(page.locator('.items-list article')).toHaveCount(9);
  await allFilter.click();
  await expect(page.locator('.items-list article')).toHaveCount(10);

  for (const [label, hash] of [
    ['Обзор', '#overview'],
    ['Позиции', '#positions'],
    ['Реквизиты', '#payer'],
  ] as const) {
    const link = page.locator('.header-nav a', { hasText: label });
    await expect(link).toHaveAttribute('href', hash);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${hash}$`));
    await expect(page.locator(hash)).toBeVisible();
  }

  await page.locator('.application-footer a', { hasText: 'Наверх' }).click();
  await expect(page).toHaveURL(/#top$/);

  await page.goto('./?state=received');
  await page
    .getByRole('button', { name: 'Подобраны — 0', exact: true })
    .click();
  await expect(page.locator('.filter-empty')).toBeVisible();
  await expect(page.locator('.items-list')).toHaveCount(0);
  const reset = page.getByRole('button', { name: 'Показать все' });
  await reset.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.items-list article')).toHaveCount(10);
  await expect(
    page.getByRole('button', { name: 'Все — 10', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');

  expect(problems).toEqual([]);
});

test('supports keyboard focus and native demo-state changes', async ({
  page,
}) => {
  const problems = collectBrowserProblems(page);
  await page.goto('./');

  const invoiceLink = page.locator('.invoice-link');
  await invoiceLink.focus();
  await expectVisibleFocus(invoiceLink);
  expect((await invoiceLink.boundingBox())?.height).toBeGreaterThanOrEqual(44);

  const selector = page.locator('#demo-state');
  await selector.focus();
  await expectVisibleFocus(selector);
  expect((await selector.boundingBox())?.height).toBeGreaterThanOrEqual(44);

  await page.keyboard.press('ArrowUp');
  await expect(selector).toHaveValue('matching');
  await expect(page).toHaveURL(
    `${origin}/buyer-account/?state=matching`,
  );
  await expect(page.locator('#processing-title')).toContainText(
    'Подбираем товары',
  );

  await page.keyboard.press('ArrowUp');
  await expect(selector).toHaveValue('received');
  await expect(page).toHaveURL(
    `${origin}/buyer-account/?state=received`,
  );
  await expect(page.locator('.invoice-link')).toHaveCount(0);

  await page.keyboard.press('ArrowDown');
  await expect(selector).toHaveValue('matching');
  await page.keyboard.press('ArrowDown');
  await expect(selector).toHaveValue('invoice_ready');
  await expect(page).toHaveURL(
    `${origin}/buyer-account/?state=invoice_ready`,
  );
  await expect(invoiceLink).toBeVisible();

  expect(problems).toEqual([]);
});

for (const viewport of [
  { name: 'phone', width: 375, height: 800 },
  { name: 'tablet', width: 768, height: 900 },
  { name: 'small-desktop', width: 1024, height: 900 },
  { name: 'desktop', width: 1440, height: 900 },
]) {
  test(`contains content and captures a ${viewport.name} screenshot`, async ({
    page,
  }, testInfo) => {
    const problems = collectBrowserProblems(page);
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    await page.goto('./');
    await expect(page.locator('.items-list article')).toHaveCount(10);

    const layout = await page.evaluate(() => {
      const viewportWidth = document.documentElement.clientWidth;
      const outOfBounds = [
        ...document.querySelectorAll(
          'h1, h2, h3, p, dt, dd, a, select, button, .item-status',
        ),
      ]
        .filter((element) => {
          const rect = element.getBoundingClientRect();
          return (
            element.getClientRects().length > 0 &&
            (rect.left < -0.5 || rect.right > viewportWidth + 0.5)
          );
        })
        .map((element) => element.textContent?.trim().slice(0, 80));
      const internalOverflow = [
        ...document.querySelectorAll(
          '.item-name dd, .money-value, .evaluated-total-value',
        ),
      ]
        .filter((element) => element.scrollWidth > element.clientWidth + 1)
        .map((element) => element.textContent?.trim());
      const undersizedText = [
        ...document.querySelectorAll(
          'h1, h2, h3, p, dt, dd, a, select, button, .timeline-step',
        ),
      ]
        .filter(
          (element) =>
            element.getClientRects().length > 0 &&
            Number.parseFloat(getComputedStyle(element).fontSize) < 12,
        )
        .map((element) => element.textContent?.trim().slice(0, 80));
      const undersizedControls = [
        ...document.querySelectorAll(
          'button, select, .header-nav a, .invoice-link, .application-footer a',
        ),
      ]
        .filter(
          (element) =>
            element.getClientRects().length > 0 &&
            element.getBoundingClientRect().height < 44,
        )
        .map((element) => element.textContent?.trim().slice(0, 80));

      return {
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth,
        outOfBounds,
        internalOverflow,
        undersizedText,
        undersizedControls,
      };
    });

    expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
    expect(layout.outOfBounds).toEqual([]);
    expect(layout.internalOverflow).toEqual([]);
    expect(layout.undersizedText).toEqual([]);
    expect(layout.undersizedControls).toEqual([]);

    await page.screenshot({
      path: testInfo.outputPath(`buyer-${viewport.name}.png`),
      fullPage: true,
    });

    expect(problems).toEqual([]);
  });
}
