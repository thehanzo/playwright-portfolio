import { test } from "../fixtures/fixtures";

import * as csv from 'fast-csv';

let errorReport = {}
test.describe('Navigate to multiple URLs', async () => {
    const pageList = process.env.URLS ?  process.env.URLS.split(',') : []
    
    if (pageList.length === 0) {
        throw new Error('The URLS environment variable is not defined or is empty.');
    }

     pageList.forEach((pageUrl) => {
        test(`Console Error ${pageUrl}`, async({consoleErrorMessage, page, reportGeneration}) => {
            page.on('console', msg => {
                consoleErrorMessage.getConsoleErrors(errorReport, page, msg);
            })
          
            await page.goto(pageUrl, {waitUntil: 'networkidle'});

            const dataCSV = []
            reportGeneration.generateReport(errorReport, dataCSV, 'errorsReport');
        })
    })

})
