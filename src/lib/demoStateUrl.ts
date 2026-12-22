import { parseDemoState } from './orderScenarios';
import type { DemoState } from '../types/order';

export interface DemoStateQuery {
  state: DemoState;
  isInvalid: boolean;
}

export function readDemoStateQuery(search: string): DemoStateQuery {
  const rawState = new URLSearchParams(search).get('state');
  const state = parseDemoState(rawState);

  return {
    state,
    isInvalid: rawState !== null && rawState !== state,
  };
}

export function createDemoStateUrl(
  currentUrl: string,
  state: DemoState,
): URL {
  const url = new URL(currentUrl);
  url.searchParams.set('state', state);
  return url;
}
