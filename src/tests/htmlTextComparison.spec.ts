import { test, expect } from "@fixtures/fixtures";



test(`Text Comparison`, {tag: '@text'}, async ({page, context, textCompare}) => {
  const URL1 = 'https://www.toyota.com/crownsignia/';
  const URL2 = 'https://www.toyota.com/crownsignia/';
  const includeHidden = false;
  let envOneText : string, envTwoText : string;
    
  await test.step('Load first environment', async () => {
      const envOne = page;
      await envOne.goto(URL1);
      envOneText = await textCompare.extractTextContent(envOne, includeHidden);
    });
      
  await test.step('Load second environment', async () => {
      const envTwo = await context.newPage();
      await envTwo.goto(URL2);
      envTwoText = await textCompare.extractTextContent(envTwo, includeHidden);
    });
    
  await test.step('Compare texts', async () => {
      expect(envOneText).toEqual(envTwoText);
    });
});



test(`HTML Comparison`, {tag: '@html'}, async ({page, textCompare}) => {
  const URL1 = 'https://www.toyota.com/crownsignia/';
  const URL2 = 'https://www.toyota.com/crownsignia/';
  const includeHead = false;
  const selectorsToHide  = []
  let sourceLines1: Record<number, string>, sourceLines2: Record<number, string>;
  
  await test.step('Get first page source', async () => {
    const response1 = await page.request.get(URL1);
    sourceLines1 = await textCompare.getRawPageSourceWithIndex(response1, includeHead, selectorsToHide);
  });
  
  await test.step('Get second page source', async () => {
    const response2 = await page.request.get(URL2);
    sourceLines2 = await textCompare.getRawPageSourceWithIndex(response2, includeHead, selectorsToHide);
  });

  await test.step('Compare HTML sources line by line', async () => {
    expect.soft(sourceLines1).toEqual(sourceLines2);
  });
      
});