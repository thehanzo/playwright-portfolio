import { Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import * as fs from 'fs';
import * as path from 'path';

// Define the structure of Axe results
export interface ViolationNode {
  html: string;
  target: string[];
  failureSummary: string;
}

export interface ViolationResult {
  id: string;
  impact: string;
  description: string;
  nodes: ViolationNode[];
}

export interface AxeResults {
  violations: ViolationResult[];
  passes: any[];
  incomplete: any[];
  inapplicable: any[];
}

export interface FormattedViolation {
  rule: string;
  impact: string;
  description: string;
  elements: {
    html: string;
    selector: string;
    fix: string;
  }[];
}

export interface ComplianceReport {
  url: string;
  timestamp: string;
  score: number;
  summary: {
    total: number;
    critical: number;
    serious: number;
    moderate: number;
    minor: number;
  };
  categorizedViolations: {
    [key: string]: FormattedViolation[];
  };
  violations: FormattedViolation[];
}

// Categories for common accessibility issues
export const violationCategories: { [key: string]: string } = {
  'image-alt': 'Images',
  'aria-roles': 'ARIA',
  'aria-hidden-focus': 'ARIA',
  'aria-required-attr': 'ARIA',
  'aria-required-children': 'ARIA',
  'aria-required-parent': 'ARIA',
  'aria-valid-attr': 'ARIA',
  'aria-valid-attr-value': 'ARIA',
  'color-contrast': 'Contrast',
  'link-name': 'Links',
  'button-name': 'Forms',
  'label': 'Forms',
  'form-field-multiple-labels': 'Forms',
  'frame-title': 'Frames',
  'heading-order': 'Structure',
  'landmark-one-main': 'Structure',
  'region': 'Structure',
  'page-has-heading-one': 'Structure',
};

/**
 * Calculate a compliance score based on violations
 * @param results The Axe results
 * @returns A score between 0 and 100
 */
export function calculateScore(results: AxeResults): number {
  const { violations, passes } = results;
  
  // Weight violations by impact
  const weights = {
    critical: 10,
    serious: 6,
    moderate: 3,
    minor: 1
  };
  
  // Count total violations by impact
  const impactCounts = violations.reduce((acc, violation) => {
    acc[violation.impact] = (acc[violation.impact] || 0) + 1;
    return acc;
  }, {} as { [key: string]: number });
  
  // Calculate weighted penalty
  let penaltyPoints = 0;
  for (const impact in impactCounts) {
    if (impact in weights) {
      penaltyPoints += impactCounts[impact] * weights[impact as keyof typeof weights];
    }
  }
  
  // Base score calculation
  // More passes and fewer violations = higher score
  const baseScore = 100;
  const passingPoints = passes.length * 0.5;
  
  // Calculate final score, ensuring it's between 0 and 100
  const score = Math.max(0, Math.min(100, baseScore - penaltyPoints + passingPoints));
  
  return Math.round(score * 10) / 10; // Round to one decimal place
}

/**
 * Format the violations into a more readable structure
 * @param violations The violations from Axe
 * @returns Formatted violations
 */
export function formatViolations(violations: ViolationResult[]): FormattedViolation[] {
  return violations.map(violation => {
    return {
      rule: violation.id,
      impact: violation.impact,
      description: violation.description,
      elements: violation.nodes.map(node => {
        return {
          html: node.html,
          selector: node.target.join(', '),
          fix: node.failureSummary
        };
      })
    };
  });
}

/**
 * Categorize violations by type
 * @param violations The formatted violations
 * @returns Violations grouped by category
 */
export function categorizeViolations(violations: FormattedViolation[]): { [key: string]: FormattedViolation[] } {
  const categories: { [key: string]: FormattedViolation[] } = {};
  
  violations.forEach(violation => {
    const category = violationCategories[violation.rule] || 'Other';
    
    if (!categories[category]) {
      categories[category] = [];
    }
    
    categories[category].push(violation);
  });
  
  return categories;
}

/**
 * Count violations by impact level
 * @param violations The formatted violations
 * @returns Summary of violation counts by impact
 */
export function summarizeViolations(violations: FormattedViolation[]): { total: number; critical: number; serious: number; moderate: number; minor: number } {
  const summary = {
    total: violations.length,
    critical: 0,
    serious: 0,
    moderate: 0,
    minor: 0
  };
  
  violations.forEach(violation => {
    if (violation.impact === 'critical') summary.critical++;
    else if (violation.impact === 'serious') summary.serious++;
    else if (violation.impact === 'moderate') summary.moderate++;
    else if (violation.impact === 'minor') summary.minor++;
  });
  
  return summary;
}

/**
 * Export the report to a file
 * @param report The compliance report
 * @param format The export format (json, csv, html)
 * @param outputPath The path to save the report
 * @returns The path to the saved report file
 */
export function exportReport(
  report: ComplianceReport, 
  format: 'json' | 'csv' | 'html', 
  outputPath: string = './reports'
): string {
  const timestamp = new Date().toISOString().replace(/:/g, '-');
  const filename = `ada-report-${timestamp}.${format}`;
  const fullPath = outputPath ? path.join(outputPath, filename) : filename;
  
  // Ensure output directory exists
  if (!fs.existsSync(outputPath)) {
    fs.mkdirSync(outputPath, { recursive: true });
  }
  
  if (format === 'json') {
    fs.writeFileSync(fullPath, JSON.stringify(report, null, 2));
  } else if (format === 'csv') {
    // Create CSV content
    let csv = 'Rule,Impact,Description,Element,Selector,Fix\n';
    
    report.violations.forEach(violation => {
      violation.elements.forEach(element => {
        csv += `"${violation.rule}","${violation.impact}","${violation.description.replace(/"/g, '""')}","${element.html.replace(/"/g, '""')}","${element.selector.replace(/"/g, '""')}","${element.fix.replace(/"/g, '""')}"\n`;
      });
    });
    
    fs.writeFileSync(fullPath, csv);
  } else if (format === 'html') {
    // Create a simple HTML report
    let html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>ADA Compliance Report for ${report.url}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 20px; color: #333; }
          h1, h2, h3 { color: #2c3e50; }
          .container { max-width: 1200px; margin: 0 auto; }
          .score { font-size: 2em; font-weight: bold; }
          .good { color: #27ae60; }
          .average { color: #f39c12; }
          .poor { color: #e74c3c; }
          .summary { display: flex; gap: 20px; margin-bottom: 20px; }
          .summary-box { padding: 15px; border-radius: 4px; width: 150px; text-align: center; }
          .critical { background-color: #e74c3c; color: white; }
          .serious { background-color: #f39c12; color: white; }
          .moderate { background-color: #3498db; color: white; }
          .minor { background-color: #95a5a6; color: white; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { padding: 12px 15px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background-color: #f8f9fa; }
          .element-code { font-family: monospace; background-color: #f8f9fa; padding: 10px; border-radius: 4px; overflow-x: auto; }
          .fix { background-color: #f8f9fa; padding: 10px; border-radius: 4px; white-space: pre-line; }
          .category { margin-top: 40px; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>ADA Compliance Report</h1>
          <p><strong>URL:</strong> ${report.url}</p>
          <p><strong>Date:</strong> ${report.timestamp}</p>
          
          <h2>Compliance Score: <span class="score ${report.score >= 80 ? 'good' : report.score >= 60 ? 'average' : 'poor'}">${report.score}</span>/100</h2>
          
          <h2>Summary</h2>
          <div class="summary">
            <div class="summary-box critical">
              <h3>${report.summary.critical}</h3>
              <p>Critical</p>
            </div>
            <div class="summary-box serious">
              <h3>${report.summary.serious}</h3>
              <p>Serious</p>
            </div>
            <div class="summary-box moderate">
              <h3>${report.summary.moderate}</h3>
              <p>Moderate</p>
            </div>
            <div class="summary-box minor">
              <h3>${report.summary.minor}</h3>
              <p>Minor</p>
            </div>
          </div>
          
          <h2>Violations by Category</h2>`;
          
    // Add each category of violations
    for (const [category, violations] of Object.entries(report.categorizedViolations)) {
      html += `
        <div class="category">
          <h3>${category} Issues (${violations.length})</h3>
          <table>
            <thead>
              <tr>
                <th>Rule</th>
                <th>Impact</th>
                <th>Description</th>
                <th>Element</th>
                <th>Fix</th>
              </tr>
            </thead>
            <tbody>`;
            
      violations.forEach(violation => {
        violation.elements.forEach(element => {
          html += `
            <tr>
              <td>${violation.rule}</td>
              <td>${violation.impact}</td>
              <td>${violation.description}</td>
              <td>
                <div class="element-code">${element.html}</div>
                <small>Selector: ${element.selector}</small>
              </td>
              <td><div class="fix">${element.fix}</div></td>
            </tr>`;
        });
      });
            
      html += `
            </tbody>
          </table>
        </div>`;
    }
          
    html += `
        </div>
      </body>
      </html>`;
    
    fs.writeFileSync(fullPath, html);
  }
  
  console.log(`Report exported to ${fullPath}`);
  return fullPath;
}

/**
 * Runs AXE accessibility analysis on a page
 * @param page The Playwright page to analyze
 * @returns AXE analysis results
 */
export async function runAxeAnalysis(page: Page): Promise<AxeResults> {
  try {
    // Run axe analysis on the page
    const axeBuilder = new AxeBuilder({ page });
    const results = await axeBuilder
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    
    // Create a properly typed object with the results
    // This ensures TypeScript recognizes the structure correctly
    const axeResults: AxeResults = {
      violations: results.violations as ViolationResult[],
      passes: results.passes || [],
      incomplete: results.incomplete || [],
      inapplicable: results.inapplicable || []
    };
    
    return axeResults;
  } catch (error) {
    console.error('Error running AXE analysis:', error);
    throw error;
  }
}

/**
 * Main function to run the ADA compliance check on a page
 * @param page The Playwright page to analyze
 * @param url The URL that was analyzed (for reporting)
 * @param exportFormats The formats to export (json, csv, html)
 * @param outputPath The path to save reports
 * @returns The generated compliance report
 */
export async function checkAdaCompliance(
  page: Page,
  url: string, 
  exportFormats: Array<'json' | 'csv' | 'html'> = ['json'], 
  outputPath: string = './reports'
): Promise<ComplianceReport> {
  try {
    console.log(`Analyzing ${url} for ADA compliance...`);
    
    // Run axe analysis on the page
    const axeResults = await runAxeAnalysis(page);
    
    // Calculate compliance score
    const score = calculateScore(axeResults);
    
    // Format and categorize violations
    const formattedViolations = formatViolations(axeResults.violations);
    const categorizedViolations = categorizeViolations(formattedViolations);
    const summary = summarizeViolations(formattedViolations);
    
    // Create the compliance report
    const report: ComplianceReport = {
      url,
      timestamp: new Date().toISOString(),
      score,
      summary,
      categorizedViolations,
      violations: formattedViolations
    };
    
    // Print a summary to the console
    console.log('\n=== ADA Compliance Report Summary ===');
    console.log(`URL: ${url}`);
    console.log(`Score: ${score}/100`);
    console.log(`Total violations: ${summary.total}`);
    console.log(`- Critical: ${summary.critical}`);
    console.log(`- Serious: ${summary.serious}`);
    console.log(`- Moderate: ${summary.moderate}`);
    console.log(`- Minor: ${summary.minor}`);
    console.log('Categories:');
    for (const category in categorizedViolations) {
      console.log(`- ${category}: ${categorizedViolations[category].length} issues`);
    }
    
    // Export the report in the specified formats
    for (const format of exportFormats) {
      exportReport(report, format, outputPath);
    }
    
    console.log('\nADA compliance check completed successfully.');
    
    return report;
  } catch (error) {
    console.error('Error during ADA compliance check:', error);
    throw error;
  }
}