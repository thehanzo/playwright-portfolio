import { test as base } from "@playwright/test";
import * as os from "@utils/os";
import * as compareImages from "@utils/compareImages";
import * as textCompare from "@utils/htmlTextComparison"
import * as loadScore from "@utils/loadScore"
import * as dynamicImporter from "@utils/dynamicImporter"
import * as consoleErrorMessage from "@utils/consoleErrorMessage"
import * as reportGeneration from "@utils/reportGeneration"
import * as altImage from "@utils/altImage" 
import * as adaCompliance from "@utils/adaCompliance"

type utilitiesFixture = {
  os: typeof os;
  currentOS: string;
  currentBrowser: string;
  compareImages: typeof compareImages;
  textCompare: typeof textCompare;
  loadScore: typeof loadScore;
  dynamicImporter: typeof dynamicImporter;
  consoleErrorMessage: typeof consoleErrorMessage;
  reportGeneration: typeof reportGeneration;
  altImage: typeof altImage; 
  adaCompliance: typeof adaCompliance;
};
  
export const test = base.extend<utilitiesFixture>({
  os: async ({}, use) => {
    await use(os);
  },
  currentOS: async ({ page, os }, use) => {
    const osName = await os.getOsName(page);
    await use(osName);
  },
  currentBrowser: async ({ page, os }, use) => {
    const browserName = await os.getBrowserName(page);
    await use(browserName);
  },
  compareImages: async ({}, use) => {
    await use(compareImages);
  },
  textCompare: async ({}, use) => {
    await use(textCompare);
  },
  loadScore: async ({}, use) => {
    await use(loadScore);
  },
  dynamicImporter: async ({}, use) => {
    await use(dynamicImporter);
  },
  consoleErrorMessage: async ({}, use) => {
    await use(consoleErrorMessage);
  },
  reportGeneration: async ({}, use) => {
    await use(reportGeneration)
  },
  altImage: async ({}, use) => {
    await use(altImage)
  },
  adaCompliance: async ({}, use) => {
    await use(adaCompliance)
  }
});

export { expect } from "@playwright/test";
