import { test } from "../fixtures/fixtures";
import * as path from 'path';
import * as fs from 'fs';

// Import the ADA compliance utility functions
import * as adaCompliance from "@utils/adaCompliance";

// Define a test suite for ADA compliance testing
test.describe(
  "ADA Compliance validations",
  { tag: ["@accessibility", "@ada-compliance"] },
  () => {
    // Test case for validating ADA compliance on a live webpage
    test("Validate ADA compliance on a URL @online", async ({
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
      
      // Get report format from environment variables or use default
      const formatInput = process.env.REPORT_FORMAT ? process.env.REPORT_FORMAT.split(',') : ['html'];
      const formats: Array<'json' | 'csv' | 'html'> = formatInput.filter(
        (format): format is 'json' | 'csv' | 'html' => 
          format === 'json' || format === 'csv' || format === 'html'
      );
      
      // Get output path from environment variables or use default
      const outputPath = process.env.OUTPUT_PATH || './reports';
      
      // Run the compliance check
      const report = await adaCompliance.checkAdaCompliance(page, targetURL, formats, outputPath);
      
      // Optional: Assert on the report results
      // For example, fail test if score is below threshold
      // test.expect(report.score, 'ADA compliance score is too low').toBeGreaterThan(70);
      
      // Or fail test if critical violations are found
      // test.expect(report.summary.critical, 'Critical ADA violations found').toBe(0);
    });
    
    // Test case for validating ADA compliance on a local HTML file
    test("Validate ADA compliance on a local HTML file @local", async ({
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
      
      // Get report format from environment variables or use default
      const formatInput = process.env.REPORT_FORMAT ? process.env.REPORT_FORMAT.split(',') : ['html'];
      const formats: Array<'json' | 'csv' | 'html'> = formatInput.filter(
        (format): format is 'json' | 'csv' | 'html' => 
          format === 'json' || format === 'csv' || format === 'html'
      );
      
      // Get output path from environment variables or use default
      const outputPath = process.env.OUTPUT_PATH || './reports';
      
      // Run the compliance check using the file path as the URL for reporting purposes
      const report = await adaCompliance.checkAdaCompliance(page, `file://${fullPath}`, formats, outputPath);
    });
  },
);