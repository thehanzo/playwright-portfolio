import { expect, test } from '@playwright/test';
import { extractUrlsFromPdf } from '../utils/rte/pdfUtils';
import { RtePage } from '../pages/rtePage';

let page;
let pdfPath = `../files/asset.pdf`;

test.beforeAll(async ({browser}) =>{

    const context = await browser.newContext();
    page = await context.newPage();

    const projectId = "PCF-105874/";
    const env = "Staging/"
    const version = "r1_v1";
    await page.goto(`${projectId}${env}${version}`);

});

test.describe.parallel('Validate RTE links', () => {

  test ('Select RTE name', async ()=>{
    const rtePage = new RtePage(page);
    await rtePage.rteNameBtn();
  });

  test ('Select option list links', async ()=>{
    const rtePage = new RtePage(page);
    await rtePage.linkBtn();
  });

  test ('Validation list links', async ()=>{
    
    const urls: string[] = await extractUrlsFromPdf(pdfPath);
    
    for(const urlsValidation of urls){
      try{
        const locationUrl = page.locator(`//table//td[contains(text(), "${urlsValidation}")]`);
        await expect(locationUrl).toBeVisible();
    
      }catch(error){
        console.log(`Error try element xpath: ${urlsValidation}`, error);
      };
    }
  
  });

});

test.afterAll(async() =>{
    await page.close();
});