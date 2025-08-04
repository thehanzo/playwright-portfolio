import { Page } from '@playwright/test';
import * as fs from 'fs';

// Interface to define the structure of an image alt issue
export interface ImageAltIssue {
  src: string;     // Source URL of the image
  alt: string | null;   // Alt attribute value (can be null if missing)
  type: 'missing' | 'empty' | 'malformed';  // Type of issue: 'missing', 'empty', or 'malformed'
  tag: string;     // The full HTML tag for malformed issues
}

/**
 * Validates image alt attributes on a webpage
 * @param page - Playwright page object
 * @returns Array of image alt issues
 */
export async function validateImages(page: Page): Promise<ImageAltIssue[]> {
  const issues: ImageAltIssue[] = [];
  
  try {
    // Get the HTML content of the page
    const htmlContent = await page.content();

    // Check for malformed <img> tags
    const malformedImgTags = checkForMalformedImgTags(htmlContent);
    if (malformedImgTags.length > 0) {
      malformedImgTags.forEach(tag => {
        const src = extractSrcFromTag(tag); // Extract src from the malformed tag
        const alt = extractAltFromTag(tag); // Extract alt from the malformed tag
        issues.push({
          src: src || 'N/A', // Use 'N/A' if src is not available
          alt: alt || null,
          type: 'malformed',
          tag: tag // Include the full HTML tag
        });
        console.error(`Malformed <img> tag found: ${tag}`);
      });
    }

    // Evaluate all <img> elements on the page
    const imageData = await page.$$eval('img', (images: any[]) => 
      images.map((img) => ({
        src: img.src,
        alt: img.getAttribute('alt')
      }))
    );
    
    // Filter and map images with alt issues
    imageData.forEach(img => {
      if (img.alt === null) {
        // Missing alt attribute
        issues.push({
          src: img.src,
          alt: null,
          type: 'missing',
          tag: 'N/A' // Not applicable for missing/empty issues
        });
      } else if (img.alt.trim() === '') {
        // Empty alt attribute
        issues.push({
          src: img.src,
          alt: img.alt,
          type: 'empty',
          tag: 'N/A' // Not applicable for missing/empty issues
        });
      }
    });
    
    return issues;
  } catch (error) {
    console.error('Error validating images:', error);
    throw error;
  }
}

/**
 * Helper function to check for malformed <img> tags in the HTML content
 * @param htmlContent - HTML content as string
 * @returns Array of malformed image tags
 */
function checkForMalformedImgTags(htmlContent: string): string[] {
  const malformedTags: string[] = [];
  const imgTagRegex = /<img\s[^>]*>/g; // Regex to match <img> tags

  // Find all <img> tags in the HTML content
  const imgTags = htmlContent.match(imgTagRegex) || [];

  // Check each <img> tag for malformation
  imgTags.forEach(tag => {
    // Check if the tag is self-closing (valid in HTML5)
    if (!tag.endsWith('/>') && !tag.endsWith('>')) {
      malformedTags.push(tag);
    }

    // Check if the tag is missing the src attribute
    const srcRegex = /src\s*=\s*(["'])(.*?)\1/;
    const srcMatch = tag.match(srcRegex);
    if (!srcMatch) {
      malformedTags.push(tag);
    }
  });

  return malformedTags;
}

/**
 * Helper function to extract the src attribute from a malformed <img> tag
 * @param tag - HTML image tag
 * @returns Source URL or null if not found
 */
function extractSrcFromTag(tag: string): string | null {
  const srcRegex = /src\s*=\s*(["'])(.*?)\1/;
  const srcMatch = tag.match(srcRegex);
  return srcMatch ? srcMatch[2] : null; // Return the src value or null if not found
}

/**
 * Helper function to extract the alt attribute from a malformed <img> tag
 * @param tag - HTML image tag
 * @returns Alt text or null if not found
 */
function extractAltFromTag(tag: string): string | null {
  const altRegex = /alt\s*=\s*(["'])(.*?)\1/;
  const altMatch = tag.match(altRegex);
  return altMatch ? altMatch[2] : null; // Return the alt value or null if not found
}

/**
 * Generates a validation report based on the issues found
 * @param issues - Array of image alt issues
 * @param source - Source URL or file path
 * @returns Formatted report string
 */
export function generateReport(issues: ImageAltIssue[], source: string): string {
  // Create a summary of the validation results
  const summary = `
  Image Alt Attribute Validation Report
  -------------------------------------
  Source: ${source}
  Total Images Checked: ${issues.length}
  
  Issues Found:
  - Missing Alt: ${issues.filter(i => i.type === 'missing').length}
  - Empty Alt: ${issues.filter(i => i.type === 'empty').length}
  - Malformed <img> Tags: ${issues.filter(i => i.type === 'malformed').length}
  `;
  
  // Create a detailed report listing each issue
  const detailedReport = issues.map(issue => 
    `[${issue.type.toUpperCase()}] ${issue.src}
    Alt value: ${issue.alt || 'N/A'}
    HTML Tag: ${issue.tag || 'N/A'}
    `
  ).join('\n');
  
  // Combine summary and detailed report
  return `${summary}\n\nDetailed Issues:\n${detailedReport}`;
}

/**
 * Exports the report in a specified format (txt, csv, or html)
 * @param issues - Array of image alt issues
 * @param format - Report format: 'txt', 'csv', or 'html'
 * @param source - Source URL or file path
 * @returns Filename of the generated report
 */
export function exportReport(issues: ImageAltIssue[], format: 'txt' | 'csv' | 'html' = 'txt', source: string): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-'); // Timestamp for filename
  const filename = `alt-report-${timestamp}.${format}`;  // Generate filename
  const reportContent = generateReport(issues, source); // Generate report content

  try {
    switch (format) {
      case 'csv':
        // Create CSV content
        const csvHeader = 'Type,Source,Alt,HTML Tag\n';
        const csvData = issues.map(issue => 
          `${issue.type},${issue.src},${issue.alt || ''},${issue.tag || ''}`
        ).join('\n');
        fs.writeFileSync(filename, csvHeader + csvData); // Write CSV file
        break;
      case 'html':
        // Create HTML content
        const htmlContent = `
          <html>
            <head><title>Alt Attribute Report</title></head>
            <body>
              <h1>Alt Attribute Validation Report</h1>
              <h2>Source: ${source}</h2>
              <pre>${reportContent}</pre>
            </body>
          </html>`;
        fs.writeFileSync(filename, htmlContent);  // Write HTML file
        break;
      default:
        // Default to plain text format
        fs.writeFileSync(filename, reportContent); // Write text file
    }
    return filename; // Return the filename of the generated report
  } catch (error) {
    console.error('Error exporting report:', error);  // Log errors
    throw error;  // Rethrow the error for handling upstream
  }
}
