import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { UseFormRegister, UseFormSetValue } from 'react-hook-form';
import { defaultConfig, type Config } from '@shared/lib/config';
import { SecretOptions } from './SecretOptions';

const state = vi.hoisted(() => ({ config: {} as Config }));
vi.mock('@shared/hooks/useConfig', () => ({ useConfig: () => state.config }));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { resolvedLanguage: 'de' },
  }),
}));

type Fields = {
  expiration: string;
  oneTime: boolean;
};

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

async function render() {
  function noop() {}
  const register = ((name: string) => ({
    name,
    onChange: async () => {},
    onBlur: async () => {},
    ref: noop,
  })) as unknown as UseFormRegister<Fields>;
  await act(async () =>
    root.render(
      <SecretOptions<Fields>
        register={register}
        setValue={noop as unknown as UseFormSetValue<Fields>}
        oneTime
        setOneTime={noop}
        requireAuth={false}
        setRequireAuth={noop}
        expiration="3600"
      />,
    ),
  );
}

function description(input: Element) {
  return document.getElementById(input.getAttribute('aria-describedby')!)!
    .textContent;
}

function checkbox(label: string) {
  return Array.from(container.querySelectorAll('label'))
    .find(element => element.textContent === label)!
    .querySelector('input')!;
}

it('explains the expiry and one-time options', async () => {
  await render();
  expect(container.textContent).toContain('filmorbit.helpExpiration');
  expect(description(checkbox('create.inputOneTimeLabel'))).toBe(
    'filmorbit.helpOneTime',
  );
});

it('always generates the key: no key toggle and no custom password', async () => {
  await render();
  const labels = Array.from(container.querySelectorAll('label')).map(
    label => label.textContent,
  );
  expect(labels).not.toContain('create.inputGenerateKeyLabel');
  expect(container.querySelector('#customPassword')).toBeNull();
  expect(container.querySelector('input[type="password"]')).toBeNull();
  expect(container.textContent).not.toContain('create.inputCustomPassword');
});

it('omits the one-time explanation when one-time secrets are forced', async () => {
  state.config = { ...defaultConfig, FORCE_ONETIME_SECRETS: true };
  await render();
  expect(container.textContent).not.toContain('filmorbit.helpOneTime');
  expect(container.querySelectorAll('input[type="checkbox"]')).toHaveLength(0);
});
