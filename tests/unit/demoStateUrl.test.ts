import { describe, expect, it } from 'vitest';
import {
  createDemoStateUrl,
  readDemoStateQuery,
} from '../../src/lib/demoStateUrl';
import { demoStates } from '../../src/lib/orderScenarios';

describe('readDemoStateQuery', () => {
  it('uses the canonical default without warning when state is missing', () => {
    expect(readDemoStateQuery('')).toEqual({
      state: 'invoice_ready',
      isInvalid: false,
    });
  });

  it.each(demoStates)('reads valid state %s', (state) => {
    expect(readDemoStateQuery(`?state=${state}`)).toEqual({
      state,
      isInvalid: false,
    });
  });

  it.each(['', 'unknown', 'completed'])(
    'falls back and reports invalid state %s',
    (value) => {
      expect(readDemoStateQuery(`?state=${value}`)).toEqual({
        state: 'invoice_ready',
        isInvalid: true,
      });
    },
  );
});

describe('createDemoStateUrl', () => {
  it('normalizes invalid state and preserves unrelated URL parts', () => {
    const currentUrl =
      'https://dinara-andreeva.github.io/buyer-account/?state=unknown&review=1#positions';
    const query = readDemoStateQuery(new URL(currentUrl).search);
    const normalized = createDemoStateUrl(currentUrl, query.state);

    expect(normalized.searchParams.get('state')).toBe('invoice_ready');
    expect(normalized.searchParams.get('review')).toBe('1');
    expect(normalized.hash).toBe('#positions');
  });

  it('serializes a selected state without a reload-specific route', () => {
    const url = createDemoStateUrl(
      'http://localhost:5173/buyer-account/',
      'received',
    );

    expect(url.pathname).toBe('/buyer-account/');
    expect(url.search).toBe('?state=received');
  });
});
