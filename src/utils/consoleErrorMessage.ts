import { ConsoleMessage, Page } from "@playwright/test";

export async function getConsoleErrors(errorReport:{}, page: Page, msg: ConsoleMessage) {
    if (!errorReport[page.url()]) { 
        errorReport[page.url()] = {}
    }

    if(msg.type() === 'error'){
        const locationUrl = msg.location();
        const filePathError = locationUrl.url;
        const error = msg.text();
        console.log(error, locationUrl)

       if (!errorReport[page.url()][filePathError]) {
            errorReport[page.url()][filePathError] = {
                errors: [error]
            };
       } else {
        if (!errorReport[page.url()][filePathError].errors.includes(error)) {
            errorReport[page.url()][filePathError].errors.push(error)
        }
       }
    }
}