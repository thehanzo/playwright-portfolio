import { expect, test } from "@fixtures/fixtures";
/**
 * Image comparison for Web pages
 * This set of tests exemplify the usage of the Image Comparison Util
 * Test 1: Visual regression for all images in a Web Page for a given list of URLs
 * Test 2: Validates 2 images by href/URL. Supports multiple
 * Test 3: Compares 2 images using local path. Supports multiple
 */
test.describe(
  "Image comparison examples",
  { tag: ["@visual"] },
  () => {
    [
      { url: "https://www.lexus.com/" },
    ].forEach(({ url }) => {
      test(`Validate all images in ${url}`, async ({
        page,
        compareImages
      }) => {
        await test.step("Navigate to url", async () => {
          await page.goto(`${url}`);
          await page.waitForLoadState()
        });
        await test.step("Validate images in page", async () => {
          await expect(page.getByTestId('HomepageHero')).toBeVisible()
          const imageList = await page.getByTestId('Image').all()
          console.log(imageList.length)
          for(const image of imageList){
            // if (!image.isVisible()) continue
            await compareImages.elementVisualRegression(image)
          }
        });
      });
    });

    [
      { image1: "https://tmna.aemassets.toyota.com/is/image/toyota/lexus/images/homepage/content-tile/2023/Lexus-RZ-homepage-tile-750x460-LEX-RZV-MY23-0399.jpg?wid=750&hei=460", 
        image2: "https://tmna.aemassets.toyota.com/is/image/toyota/lexus/images/homepage/content-tile/2023/Lexus-RZ-homepage-tile-750x460-LEX-RZV-MY23-0399.jpg?wid=750&hei=460" },
    ].forEach(({ image1, image2 }) => {
      const imageName1 = image1.split('/').pop()
      const imageName2 = image2.split('/').pop()
      test(`Comparing images: ${imageName1} && ${imageName2} using url`, async ({
        compareImages,
      }) => {
        await test.step("Validate images against each other", async () => {
          await compareImages.compareImagesByUrl(image1, image2)
        });
      });
    });

    [
      { image1: "src/tests/snapshots/examples/Lexus-IS-homepage-vehicles-and-current-offers-1.avif", 
        image2: "src/tests/snapshots/examples/Lexus-IS-homepage-vehicles-and-current-offers-2.avif" },
    ].forEach(({ image1, image2 }) => {
      const imageName1 = image1.split('/').pop()
      const imageName2 = image2.split('/').pop()
      test(`Comparing local images: ${imageName1} && ${imageName2}`, async ({
        compareImages,
      }) => {
        await test.step("Validate images against each other", async () => {
          await compareImages.compareImagesByPath(image1, image2)
        });
      });
    });
  },
);
