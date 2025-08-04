import { test } from "../fixtures/fixtures";

// Define a test suite for environment validations with a specific tag
test.describe(
  "Environment validations",
  { tag: ["@environment"] },
  () => {
    // Hook that runs before each test in this suite
    test.beforeEach(async ({ page }) => {
      // Navigate to Google's homepage before starting each test
      await page.goto('https://www.google.com/');
    });
    
    // Test to detect the operating system
    test("Detect operating system", async ({
      os,
      page
    }) => {
      // Log the operating system name to the console
      console.log(await os.getOsName(page))
    });
    
    // Test to detect the browser name
    test("Detect browser", async ({
      os,
      page
    }) => {
      // Log the browser name to the console
      console.log(await os.getBrowserName(page))
    });

    // Test demonstrating the usage of test.skip
    test("Skip test example", async ({
      os,
      page
    }) => {
      const browserName = await os.getBrowserName(page);
      const isFirefox = browserName === 'Firefox';
      // Skip the test if the browser is Firefox
      test.skip(isFirefox)
      // Log a message if the test is not skipped
      console.log('Test not skipped')
    });
  },
);