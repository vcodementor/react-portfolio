import { expect, test } from '@playwright/test';

const site = (page) => page.locator('.site');
const current = (page) => page.locator('.menu-list [aria-current="true"]'); // hidden behind "Menu" on phones, still marked
const enter = async (page) => {
  await page.goto('/');
  await expect(site(page)).toHaveAttribute('data-mode', 'world', { timeout: 25000 });
};
const toEnd = (page) => page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
const readable = async (page) => {
  await expect(page.getByRole('heading', { name: 'Vivek Patel' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /How can I help/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: "Hi, I'm Vivek." })).toBeVisible();
};

test('scrolls from gate to manager', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await enter(page);
  await expect(current(page)).toHaveText('Gate');
  await toEnd(page);
  await expect(current(page)).toHaveText("Manager's office");
  expect(errors).toEqual([]);
});

test('works with the keyboard', async ({ page, browserName }) => {
  await enter(page);
  const choice = page.getByRole('button', { name: "I'm hiring" });
  const key = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'; // Safari's key for reaching buttons and links
  const reach = async (target) => {
    for (let i = 0; i < 15; i += 1) {
      if (await target.evaluate((el) => el === document.activeElement)) return;
      await page.keyboard.press(key);
    }
    await expect(target).toBeFocused();
  };
  await reach(choice);
  await page.keyboard.press('Enter');
  await expect(current(page)).toHaveText("Manager's office", { timeout: 10000 });
  const email = page.getByRole('link', { name: 'Email me' });
  await expect(email).toBeInViewport();
  await reach(email);
});

test('works without WebGL', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await page.goto('/');
  await page.waitForTimeout(2500);
  await expect(site(page)).toHaveAttribute('data-mode', 'page');
  await readable(page);
});

test('works when models fail', async ({ page }) => {
  await page.route('**/*.glb', (route) => route.abort());
  await page.goto('/');
  await page.waitForTimeout(2500);
  await expect(site(page)).toHaveAttribute('data-mode', 'page');
  await readable(page);
});

test('returns to the readable page when the browser drops the 3D', async ({ page }) => {
  await enter(page);
  await page.evaluate(() => document.querySelector('.world canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await expect(site(page)).toHaveAttribute('data-mode', 'page');
  await readable(page);
});

test('respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enter(page);
  await page.getByRole('button', { name: 'I have a project' }).click();
  await expect(current(page)).toHaveText("Manager's office", { timeout: 1000 });
});

test('keeps the scene when the screen changes', async ({ page }) => {
  await enter(page);
  await toEnd(page);
  await expect(current(page)).toHaveText("Manager's office");
  const { width, height } = page.viewportSize();
  await page.setViewportSize({ width: height, height: width });
  await page.waitForTimeout(800);
  await expect(current(page)).toHaveText("Manager's office");
});

test('stays in the same scene after a reload', async ({ page }) => {
  await enter(page);
  await toEnd(page);
  await expect(current(page)).toHaveText("Manager's office");
  await page.reload();
  await expect(site(page)).toHaveAttribute('data-mode', 'world', { timeout: 25000 });
  await expect(current(page)).toHaveText("Manager's office");
  // and from the middle of the journey
  await page.getByRole('button', { name: 'Just looking around' }).focus();
  await page.evaluate(() => window.scrollTo({ top: (2.6 / 5.5) * (document.documentElement.scrollHeight - window.innerHeight), behavior: 'instant' }));
  await expect(current(page)).toHaveText('Reception');
  await page.reload();
  await expect(site(page)).toHaveAttribute('data-mode', 'world', { timeout: 25000 });
  await page.waitForTimeout(700);
  await expect(current(page)).toHaveText('Reception');
});

test('page never scrolls sideways', async ({ page }) => {
  await enter(page);
  const [scroll, client] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(scroll).toBe(client);
});

test('clicking the entrance walks in, clicking a panel does not', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same code, positions measured for the wide screen');
  await enter(page);
  await page.getByText('One developer. A team of AI agents.').click();
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.mouse.click(300, 215); // the front wall
  await expect(current(page)).toHaveText('Reception', { timeout: 8000 });
});
