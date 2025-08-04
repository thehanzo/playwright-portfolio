import { Page } from "@playwright/test";

export class RtePage {
    private page: Page;
    private rteNameButton = 'a[href="html/email.html"]';
    private linkButton = '//*[contains(@title, "Links")]';

    constructor(page: Page){
        this.page = page;
    }

    async rteNameBtn(): Promise<void>{
        await this.page.click(this.rteNameButton);
    }

    async linkBtn(): Promise<void>{
        await this.page.click(this.linkButton);
    }
}