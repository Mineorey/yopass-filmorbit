import { act, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  useForm,
  type UseFormRegister,
  type UseFormSetValue,
} from 'react-hook-form';
import { defaultConfig, type Config } from '@shared/lib/config';
import { useSecretForm } from '@shared/hooks/useSecretForm';
import { SecretOptions } from './SecretOptions';

const state = vi.hoisted(() => ({
  config: {} as Config,
  isAuthenticated: true,
}));
vi.mock('@shared/hooks/useConfig', () => ({ useConfig: () => state.config }));
vi.mock('@shared/hooks/useAuth', () => ({
  useAuth: () => ({ loading: false, isAuthenticated: state.isAuthenticated }),
}));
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
  state.isAuthenticated = true;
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

// What the create forms see, so a test can read the values they would submit.
let form: ReturnType<typeof useSecretForm>;

function Form() {
  const current = useSecretForm();
  useEffect(() => {
    form = current;
  });
  const { register, setValue } = useForm<Fields>();
  return (
    <SecretOptions
      expiration="3600"
      register={register}
      setValue={setValue}
      oneTime={current.oneTime}
      setOneTime={current.setOneTime}
      requireAuth={false}
      setRequireAuth={() => {}}
      readReceipt={current.readReceipt}
      setReadReceipt={current.setReadReceipt}
      emailNotify={current.emailNotify}
    />
  );
}

function enableEmailNotifications() {
  state.config = {
    ...defaultConfig,
    READ_RECEIPTS: true,
    EMAIL_NOTIFICATIONS: true,
    OIDC_ENABLED: true,
  };
}

function notifyCheckbox() {
  const label = [...container.querySelectorAll('label')].find(l =>
    l.textContent?.includes('create.inputEmailNotifyLabel'),
  );
  return label?.querySelector('input') ?? null;
}

it('offers the email option with its label field and hint once ticked', () => {
  enableEmailNotifications();
  act(() => root.render(<Form />));
  const checkbox = notifyCheckbox();
  expect(checkbox?.checked).toBe(false);
  expect(container.querySelector('#emailLabel')).toBeNull();
  expect(form.emailNotify.enabled).toBe(false);

  act(() => checkbox!.click());
  expect(form.emailNotify.enabled).toBe(true);
  const input = container.querySelector<HTMLInputElement>('#emailLabel')!;
  expect(input.maxLength).toBe(100);
  expect(container.querySelector('#emailLabelHint')?.textContent).toBe(
    'create.inputEmailLabelHint',
  );

  act(() => form.emailNotify.setLabel('Prod DB'));
  expect(input.value).toBe('Prod DB');

  act(() => checkbox!.click());
  expect(container.querySelector('#emailLabel')).toBeNull();
});

it.each([
  ['signed out', () => (state.isAuthenticated = false)],
  ['no mail server', () => (state.config.EMAIL_NOTIFICATIONS = false)],
  ['read receipts off', () => (state.config.READ_RECEIPTS = false)],
])('hides the email option when %s', (_, arrange) => {
  enableEmailNotifications();
  arrange();
  act(() => root.render(<Form />));
  expect(notifyCheckbox()).toBeNull();
  expect(form.emailNotify.available).toBe(false);
  // A stale tick must not survive the option going away.
  act(() => form.emailNotify.setEnabled(true));
  expect(form.emailNotify.enabled).toBe(false);
});
