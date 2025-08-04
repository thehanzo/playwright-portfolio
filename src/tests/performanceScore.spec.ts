import { expect, test } from "@fixtures/fixtures";
/**
 * Load score for Web pages
 * This test generates a load or performance testing score for a list of URLs
 * Thresholds can be updated in src/test-data/thresholds.ts
 */
test.describe(
  "URL performance score",
  { tag: ["@load"] },
  () => {
    [
      { url: "https://www.lexus.com/" },
    ].forEach(({ url }) => {
      test(`Validate performance score for ${url}`, async ({
        page,
        loadScore
      },) => {
        test.setTimeout(60_000);// Prevent from test timeout errors
        await loadScore.getLoadScoreForUrl(page, url);
      });
    });
  },
);

