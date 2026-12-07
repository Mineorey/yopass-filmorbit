import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { defaultConfig, type Config } from '../lib/config';
import { ThemeProvider } from '../theme/ThemeProvider';
import Navbar from './Navbar';

const state = vi.hoisted(() => ({
  config: {} as Config,
  isAuthenticated: false,
}));
vi.mock('../hooks/useConfig', () => ({ useConfig: () => state.config }));
vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ isAuthenticated: state.isAuthenticated }),
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('./SettingsMenu', () => ({ default: () => null }));

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  state.config = { ...defaultConfig };
  state.isAuthenticated = false;
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

async function render(path = '/') {
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <ThemeProvider>
          <Navbar />
        </ThemeProvider>
      </MemoryRouter>,
    );
  });
  return container.querySelector<HTMLAnchorElement>('a[href="/"]')!;
}

it('links the FilmOrbit logo and the app name to the app home', async () => {
  const home = await render();
  expect(container.querySelectorAll('a[href="/"]')).toHaveLength(1);
  expect(home.textContent).toBe('FilmOrbit Safe');
  const image = home.querySelector('img')!;
  expect(image.getAttribute('src')).toBe('/filmorbit-logo.png');
  // Decorative inside the link, whose text already says FilmOrbit Safe.
  expect(image.alt).toBe('');
  expect(container.querySelector('a[href^="https://filmorbit.de"]')).toBeNull();
  expect(container.textContent).not.toContain('Yopass');
});

it('ignores the license-gated logo and app name options', async () => {
  state.config = {
    ...defaultConfig,
    LOGO_URL: '/custom.svg',
    APP_NAME: 'Acme Secrets',
    HIDE_APP_NAME: true,
  };
  const home = await render();
  expect(home.textContent).toBe('FilmOrbit Safe');
  expect(container.querySelector('img[src="/custom.svg"]')).toBeNull();
  expect(container.querySelector('img')!.getAttribute('src')).toBe(
    '/filmorbit-logo.png',
  );
});

it('keeps existing requests accessible while an expired license drains', async () => {
  state.config.SECRET_REQUESTS = false;
  state.config.SECRET_REQUESTS_DRAINING = true;
  await render();
  expect(container.querySelector('a[href="#/requests"]')).not.toBeNull();
});

it('has no upload link (the text/file switch sits above the card)', async () => {
  await render();
  expect(container.querySelector('a[href="#/upload"]')).toBeNull();
  expect(container.textContent).not.toContain('header.buttonUpload');
});

it('signs out with a credentialed fetch, not a form', async () => {
  state.config.OIDC_ENABLED = true;
  state.isAuthenticated = true;
  const fetchMock = vi.fn().mockResolvedValue(new Response(null));
  vi.stubGlobal('fetch', fetchMock);
  await render();
  expect(container.querySelector('form')).toBeNull();
  await act(async () =>
    container
      .querySelector<HTMLButtonElement>('button[title="auth.logout"]')!
      .click(),
  );
  expect(fetchMock).toHaveBeenCalledWith('/auth/logout', {
    method: 'POST',
    credentials: 'include',
    redirect: 'manual',
  });
});

it.each(['/s/key', '/f/key/password'])(
  'drops navigation on a received secret (%s)',
  async path => {
    state.config.SECRET_REQUESTS = true;
    await render(path);
    expect(container.querySelector('a[href="/"]')).not.toBeNull();
    expect(container.querySelector('a[href="#/upload"]')).toBeNull();
    expect(container.querySelector('a[href="#/requests"]')).toBeNull();
  },
);

it('keeps navigation on single-segment pages', async () => {
  state.config.SECRET_REQUESTS = true;
  await render('/upload');
  expect(container.querySelector('a[href="#/requests"]')).not.toBeNull();
});
