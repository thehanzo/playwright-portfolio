import { chromium } from "@playwright/test";
import { thresholds } from "@test-data/thresholds";
import dynamicImport from "@utils/dynamicImporter";

export async function getLoadScoreForUrl(page, url: string) {
  const browser = await chromium.launch({
    args: ['--remote-debugging-port=9222'],
    headless: true
  });

  const { playAudit } = await dynamicImport('playwright-lighthouse');
  await page.goto(url);
  await playAudit({
    page: page,
    thresholds: thresholds,
    port: 9222,
    // opts: options,
    reports: {
      formats: {
        html: true,
      },
      name: `ligthouse-${new Date().toISOString()}`, //defaults to `lighthouse-${new Date().getTime()}`
      directory: `${process.cwd()}/lighthouse`, //defaults to `${process.cwd()}/lighthouse`
    },
  });
  await page.close();
  await browser.close();
}
