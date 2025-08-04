import { test as base } from "@playwright/test";
import * as os from "@utils/os";

type fixtures = {
  os: typeof os;
};

export const test = base.extend<fixtures>({
  os: async ({}, use) => {
    await use(os);
  },
  page: async ({ context, page }, use) => {
    await use(page);
  },
});

export { expect } from "@playwright/test";