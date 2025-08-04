import { mergeTests } from "@playwright/test";
import { test as BasePage } from "@fixtures/basePage";
import { test as page } from "@fixtures/pages";
import { test as variables } from '@fixtures/variables';
import { test as utilities } from "@fixtures/utilities";

export const test = mergeTests(page, BasePage, variables, utilities);
export { expect } from "@playwright/test";
