import { test, expect } from '@playwright/test';
import { MockAPI } from './helpers/mock-api';
import { mockResponses, testFiles } from './helpers/test-data';

// FilmOrbit Safe: the ground rules box sits on the create pages only.
const TITLE = 'Kurz vorab: So bleibt es sicher';

test.describe('Safety rules', () => {
  let mockAPI: MockAPI;

  test.beforeEach(async ({ page }) => {
    mockAPI = new MockAPI(page);
  });

  test.afterEach(async () => {
    await mockAPI.clearAllMocks();
  });

  test('shows the rules on the text page and hides them on the result', async ({
    page,
  }) => {
    await mockAPI.mockConfigEndpoint();
    await mockAPI.mockCreateSecret(mockResponses.secretCreated);
    await page.goto('/');
    const rules = page.getByRole('complementary', { name: TITLE });
    await expect(rules).toBeVisible();
    await expect(rules.locator('li')).toHaveText([
      'Trag nur die Zugangsdaten ein, also z. B. Benutzername und Passwort, aber nicht, wofür sie sind (keine Plattform, Webadresse oder Firmennamen).',
      'Wofür die Daten sind, schreibst du uns einfach in die E-Mail, mit der du den Link schickst.',
      'Schick den Link nur an uns, nie in Gruppen-Chats oder öffentlich.',
      'Melden wir dir, dass der Link bei uns nicht mehr funktioniert, ändere das Passwort bitte sofort.',
    ]);

    await page.fill('textarea#secret', 'geheim');
    await page.click('button[type="submit"]');
    await expect(
      page.getByRole('heading', { name: 'Geheimnis sicher gespeichert' }),
    ).toBeVisible();
    await expect(page.getByText(TITLE)).toHaveCount(0);
  });

  test('shows the rules on the file page and hides them on the result', async ({
    page,
  }) => {
    await mockAPI.mockConfigEndpoint();
    await mockAPI.mockUploadFile(mockResponses.fileUploaded);
    await page.goto('/#/upload');
    await expect(
      page.getByRole('complementary', { name: TITLE }),
    ).toBeVisible();

    await page.setInputFiles('input[type="file"]', {
      name: testFiles.textFile.name,
      mimeType: testFiles.textFile.type,
      buffer: Buffer.from(testFiles.textFile.content),
    });
    await page.click('button[type="submit"]');
    await expect(
      page.getByRole('heading', { name: 'Geheimnis sicher gespeichert' }),
    ).toBeVisible();
    await expect(page.getByText(TITLE)).toHaveCount(0);
  });

  test('is not on the access gate', async ({ page }) => {
    await mockAPI.mockConfigEndpoint({ ACCESS_PASSWORD_REQUIRED: true });
    await page.route('**/access', route =>
      route.fulfill({ json: { granted: false } }),
    );
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: 'Zugang für Kundinnen und Kunden' }),
    ).toBeVisible();
    await expect(page.getByText(TITLE)).toHaveCount(0);
  });

  test('is not on display pages', async ({ page }) => {
    await mockAPI.mockConfigEndpoint();
    await page.goto('/#/s/some-id/some-key');
    await expect(page.locator('main')).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('#secret')).toHaveCount(0);
    await expect(page.getByText(TITLE)).toHaveCount(0);
  });
});
