import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import SafetyRules from './SafetyRules';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

it('lists the four ground rules under a labelled title', async () => {
  await act(async () => root.render(<SafetyRules />));
  const aside = container.querySelector('aside')!;
  const title = document.getElementById(
    aside.getAttribute('aria-labelledby')!,
  )!;
  expect(title.tagName).toBe('H3');
  expect(title.textContent).toBe('filmorbit.safetyTitle');
  expect(
    Array.from(aside.querySelectorAll('li')).map(li => li.textContent),
  ).toEqual([
    'filmorbit.safetyRuleData',
    'filmorbit.safetyRulePurpose',
    'filmorbit.safetyRuleRecipient',
    'filmorbit.safetyRuleCompromised',
  ]);
});
