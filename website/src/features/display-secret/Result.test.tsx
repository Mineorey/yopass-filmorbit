import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { defaultConfig, type Config } from '@shared/lib/config';
import Result from './Result';

const state = vi.hoisted(() => ({ config: {} as Config }));
vi.mock('@shared/hooks/useConfig', () => ({ useConfig: () => state.config }));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  state.config = { ...defaultConfig };
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

async function render({ customPassword = false, oneTime = true } = {}) {
  await act(async () =>
    root.render(
      <Result
        password="key"
        uuid="uuid"
        prefix="s"
        customPassword={customPassword}
        oneTime={oneTime}
      />,
    ),
  );
}

function sections() {
  return Array.from(container.querySelectorAll('section'));
}

function heading(section: Element) {
  const id = section.getAttribute('aria-labelledby')!;
  return document.getElementById(id)!;
}

function values(section: Element) {
  return Array.from(section.querySelectorAll('code')).map(
    code => code.textContent,
  );
}

function copyLabels(section: Element) {
  return Array.from(section.querySelectorAll('button')).map(button =>
    button.getAttribute('aria-label'),
  );
}

it('puts the reminder at the top, right after the title', async () => {
  await render();
  const title = container.querySelector('h2')!;
  expect(title.textContent).toBe('result.title');
  const note = container.querySelector('[role="note"]')!;
  expect(note.textContent).toContain('result.reminderTitle');
  expect(note.textContent).toContain('filmorbit.reminderText');
  expect(
    title.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(
    note.compareDocumentPosition(sections()[0]) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
});

it('leads with the one-click link in an emphasized box', async () => {
  await render();
  const [primary, secondary] = sections();
  expect(sections()).toHaveLength(2);
  expect(heading(primary).tagName).toBe('H3');
  expect(heading(primary).textContent).toBe('filmorbit.sendTitle');
  expect(primary.className).toContain('border-primary');
  expect(primary.textContent).toContain('filmorbit.sendText');
  expect(primary.textContent).toContain('filmorbit.sendReassurance');
  const origin = window.location.origin;
  expect(values(primary)).toEqual([`${origin}/#/s/uuid/key`]);
  const copy = primary.querySelector('button')!;
  expect(copy.className).toContain('btn-primary');
  expect(copyLabels(primary)).toEqual(['filmorbit.copyOneClick']);
  expect(secondary.className).not.toContain('border-primary');
});

it('groups short link and key in one secondary box', async () => {
  await render();
  const secondary = sections()[1];
  expect(heading(secondary).textContent).toBe('filmorbit.separateTitle');
  expect(secondary.textContent).toContain('filmorbit.separateText');
  const steps = secondary.querySelectorAll('ol > li');
  expect(steps).toHaveLength(2);
  expect(steps[0].textContent).toContain('result.rowLabelShortLink');
  expect(steps[1].textContent).toContain('result.rowLabelDecryptionKey');
  const origin = window.location.origin;
  expect(values(secondary)).toEqual([`${origin}/#/s/uuid`, 'key']);
  expect(copyLabels(secondary)).toEqual([
    'filmorbit.copyShortLink',
    'filmorbit.copyKey',
  ]);
});

it('no longer shows the old "what now" box', async () => {
  await render();
  expect(container.textContent).not.toContain('filmorbit.next');
});

it('makes the separate box the primary one without a one-click link', async () => {
  state.config = { ...defaultConfig, DISABLE_ONE_CLICK_LINK: true };
  await render();
  expect(sections()).toHaveLength(1);
  const [only] = sections();
  expect(heading(only).textContent).toBe('filmorbit.separateOnlyTitle');
  expect(only.className).toContain('border-primary');
  expect(container.textContent).not.toContain('filmorbit.sendTitle');
  expect(container.querySelectorAll('code')).toHaveLength(2);
});

it('never puts a custom password into a link', async () => {
  await render({ customPassword: true });
  expect(sections()).toHaveLength(1);
  expect(container.textContent).not.toContain('/#/s/uuid/key');
});

it('drops the once-only statements for secrets that can be opened again', async () => {
  await render({ oneTime: false });
  expect(container.querySelector('[role="note"]')).toBeNull();
  expect(container.textContent).not.toContain('filmorbit.sendReassurance');
  expect(container.textContent).toContain('filmorbit.sendTitle');
});
