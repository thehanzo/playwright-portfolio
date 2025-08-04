import { Page } from '@playwright/test';
import { APIResponse} from "@playwright/test";

/**
 * Extracts text content from a webpage using a TreeWalker to traverse the DOM.
 * 
 * @param page - Page object representing the webpage to extract text from
 * @param includeHidden - Optional boolean flag to control whether text from hidden elements 
 *                       should be included (default: false)
 * 
 * @returns Promise<string> - A promise that resolves to the extracted text content, with each
 *                           text node's content trimmed and separated by newlines
 * @throws
 * May throw errors if:
 * - The page object is invalid or closed
 * - DOM manipulation fails
 * - TreeWalker creation fails
 */
export async function extractTextContent(
  page: Page,
  includeHidden: boolean = false
): Promise<string> {
  const textContent = await page.evaluate((includeHidden) => {
    const walk = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node: Node) => {
          const element = node.parentElement;
          if (!element) return NodeFilter.FILTER_REJECT;

          if (!includeHidden) {
            const style = window.getComputedStyle(element);
            if (style.display === 'none' || style.visibility === 'hidden') {
              return NodeFilter.FILTER_REJECT;
            }
          }

          return node.textContent!.trim()
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_REJECT;
        }
      }
    );

    let text = '';
    let node: Node | null;
    while ((node = walk.nextNode())) {
      text += node.textContent!.trim() + '\n';
    }
    return text.trim();
  }, includeHidden);

  return textContent;
}

/**
* Removes HTML elements and their nested content based on tag and class selectors
* @param source - Object mapping line numbers to source code lines
* @param selectors - Array of selectors in 'tag.class' format (e.g. 'div.footer-content')
* @returns Source code with specified elements and their nested content removed
* @example
* const source = {
*   64: '<div class="footer-content">',
*   65: '  <div>',
*   66: '    <h4>About</h4>',
*   67: '  </div>',
*   68: '</div>'
* };
* await hideSelectors(source, ['div.footer-content']); 
* // Returns: {} (removes all lines)
*/
export async function hideSelectors(
  source: Record<number, string>,
  selectors: string[]
): Promise<Record<number, string>> {
  const result = { ...source };
  
  selectors.forEach(selector => {
    const [tag, className] = selector.split('.');
    const openRegex = className 
      ? new RegExp(`<${tag}[^>]*class=['"][^'"]*${className}[^'"]*['"][^>]*>`)
      : new RegExp(`<${tag}(?:\\s+[^>]*)?>`);
    
    let depth = 0;
    let startLine: number | null = null;
    
    Object.entries(result).forEach(([idx, line]) => {
      const i = Number(idx);
      
      if (openRegex.test(line) && depth === 0) {
        startLine = i;
      }
      
      if (line.includes(`<${tag}`)) depth++;
      if (line.includes(`</${tag}>`)) {
        depth--;
        if (depth === 0 && startLine !== null) {
          for (let j = startLine; j <= i; j++) {
            delete result[j];
          }
          startLine = null;
        }
      }
    });
  });

  return result;
}
/**
* Converts page source into line-numbered format and optionally removes specified HTML elements
* 
* @param context - API response containing the page source
* @param includedHead - If false, automatically removes the <head> section
* @param selectorsToHide - Array of selectors to remove (e.g. ['div.footer', 'p'])
* 
* @returns Object with line numbers as keys and source lines as values, 
*          with specified elements removed
* 
* @example
* const source = await getRawPageSourceWithIndex(
*   response,           // APIResponse
*   false,             // Remove <head>
*   ['div.footer']     // Also remove footer
* );
* // Returns: { 1: '<html>', 2: '<body>', ... }
*/
export async function getRawPageSourceWithIndex(
  context: APIResponse,
  includedHead: boolean = true,
  selectorsToHide: string[] = []
 ): Promise<Record<number, string>> {
  const source = await context.text();
  const indexedSource: Record<number, string> = {};
  
  source.split('\n').forEach((line, index) => {
    indexedSource[index + 1] = line;
  });
 
  if (!includedHead) {
    selectorsToHide.push('head');
  }
 
  return selectorsToHide.length > 0 
    ? hideSelectors(indexedSource, selectorsToHide)
    : indexedSource;
 }
