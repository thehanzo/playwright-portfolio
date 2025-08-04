import { test } from "../fixtures/fixtures";
import * as path from 'path';
import * as fs from 'fs';

// Import the alt image validation utility functions
import * as altImage from "@utils/altImage";

// Define a test suite for alt image validations
test.describe(
  "Image accessibility validations",
  { tag: ["@accessibility", "@alt-images"] },
  () => {
    // Test case for validating alt attributes on a live webpage
    test("Validate alt attributes on a URL @online", async ({ 
      page,
      currentOS,
      currentBrowser,
      reportGeneration
    }) => {
      // Get target URL from environment variable or use default
      const targetURL = process.env.TARGET_URL || 'https://harrylatino.com';
      
      console.log(`Running on ${currentOS} using ${currentBrowser}`);

      let retries = 3;
      while (retries > 0) {
        try {
          // Navigate to the target URL and wait for network to settle
          await page.goto(targetURL, { waitUntil: 'networkidle' });
          break;
        } catch (error) {
          retries--;
          if (retries === 0) {
            console.error(`Error navigating to ${targetURL}:`, error);
            throw error;
          }
          console.log(`Retrying... ${retries} attempts left.`);
        }
      }

      // Wait for dynamically loaded images (if any)
      await page.waitForSelector('img', { state: 'attached' });

      // Validate images on the page
      const issues = await altImage.validateImages(page);
      
      // Get report format from environment variable or use default
      const reportFormat = process.env.REPORT_FORMAT as 'txt' | 'csv' | 'html' || 'txt';
      
      // Log the report to the console
      const reportSummary = altImage.generateReport(issues, targetURL);
      console.log(reportSummary);
      
      // Export the report
      const reportFile = altImage.exportReport(issues, reportFormat, targetURL);
      console.log(`Report generated: ${reportFile}`);


      // Uncomment to enforce strict validation (fail test if issues are found)
      // test.expect(issues.length, 'Images with invalid alt attributes found').toBe(0);
    });

    // Test case for validating alt attributes on a local HTML file
    test("Validate alt attributes on a local HTML file @local", async ({ 
      page,
      currentOS,
      currentBrowser,
      reportGeneration
    }) => {
      // Get local file path from environment variable or use default
      const htmlFile = process.env.LOCAL_FILE || path.join(__dirname, 'test-page.html');
      const fullPath = path.resolve(htmlFile);
      
      console.log(`Running on ${currentOS} using ${currentBrowser}`);

      if (!fs.existsSync(fullPath)) {
        throw new Error(`File not found: ${fullPath}`);
      }

      try {
        // Navigate to the local file
        await page.goto(`file://${fullPath}`, { waitUntil: 'domcontentloaded' });
      } catch (error) {
        console.error('Error loading local file:', error);
        throw error;
      }

      // Validate images in the file
      const issues = await altImage.validateImages(page);
      
      // Get report format from environment variable or use default
      const reportFormat = process.env.REPORT_FORMAT as 'txt' | 'csv' | 'html' || 'txt';
      
      // Log the report to the console
      const reportSummary = altImage.generateReport(issues, fullPath);
      console.log(reportSummary);
      
      // Export the report
      const reportFile = altImage.exportReport(issues, reportFormat, fullPath);
      console.log(`Report generated: ${reportFile}`);
    });
},
);