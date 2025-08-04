import { test } from "@fixtures/fixtures";
import { expect, Locator } from "@playwright/test";
import * as fs from "fs";
import { getComparator } from 'playwright-core/lib/utils';
import axios from 'axios'

const comparator = getComparator('image/jpg');
/**
 * This function receives a string of 2 images' path and compares them
 * @param image1
 * @param image2
 */
export async function compareImagesByPath(image1: string, image2: string) {
  // Load images as buffers and compare them
  const img1File = await fs.readFileSync(image1)
  const img2File = await fs.readFileSync(image2)
  const img1Buffer = await Buffer.from(img1File)
  const img2Buffer = await Buffer.from(img2File)
  const comparison = await comparator(img1Buffer, img2Buffer)
  console.log(`Comparator returned value: ` + JSON.stringify(comparison))
  await expect(await comparison).toBeNull();
}

/**
 * This function receives a string of 2 images' url/href and compares them
 * @param image1
 * @param image2
 */
export async function compareImagesByUrl(image1: string, image2: string) {
  // Load images as buffers and compare them
  const img1Buffer = await Buffer.from(await _imageEncode(image1), 'base64')
  const img2Buffer = await Buffer.from(await _imageEncode(image2), 'base64')
  const comparison = await comparator(img1Buffer, img2Buffer)
  console.log(`Comparator returned value: ` + JSON.stringify(comparison))
  await expect(await comparison).toBeNull();
}

function _imageEncode (imageUrl: string) {
  return axios.get(imageUrl, { responseType: 'arraybuffer' })
  .then((response) => {
    let image = btoa(
      new Uint8Array(response.data)
        .reduce((data, byte) => data + String.fromCharCode(byte), '')
    );
    return `data:${response.headers['content-type'].toLowerCase()};base64,${image}`;
  });
}

/**
 * This function receives an Element in page and performs visual regression
 * Optional: use hideElements to mask elements in element's screenshot
 * @param element
 * @param hideElements
 */
export async function elementVisualRegression(element: Locator, hideElements=[]) {
  await expect(element).toHaveScreenshot({ mask: hideElements });
}

/**
 * This function receives an image path and compares it the page element. 
 * Optional: use hideElements to mask elements in element's screenshot
 * @param element
 * @param image
 * @param hideElements
 */
export async function compareElementToImage(element: Locator, image: string, hideElements=[]) {
  await expect(element).toHaveScreenshot(image, { mask: hideElements });
}

  /**
   * This function returns a list of URLs for all the images present in the current page
   */
  export async function getUrlOfImagesInPage() {
    let imageList = []
    let pageImages = await this.page.getByRole('img').all()
    for (const image of pageImages){
      imageList.push(image.getAttribute('src'))
    }
    return imageList
  }