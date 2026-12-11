// sortingVisualizer.test.js
// Basic Selenium WebDriver (JavaScript) tests for the Sorting Visualizer
//
// SETUP (once):
//   1. Install Node.js and Google Chrome
//   2. In an empty folder:  npm init -y
//   3. npm install selenium-webdriver
//   4. Save this file there, fix the SELECTORS below, then run:  node sortingVisualizer.test.js
//
// HOW TO FIND THE SELECTORS:
//   Open https://sortingvisualizer-v.netlify.app/ in Chrome, right-click a bar or a button > Inspect.
//   Look at the element's class, id or text, and update SELECTORS to match.

const { Builder, By } = require('selenium-webdriver');
const assert = require('assert');

const URL = 'https://sortingvisualizer-v.netlify.app/';

// ---- SELECTORS: UPDATE THESE TO MATCH YOUR APP ----
const SELECTORS = {
  bars: By.css('div.h-64.bg-gray-900 .rounded-t'),
  generateBtn: By.xpath("//button[contains(., 'Reset')]"),
  sortBtn: By.xpath("//button[contains(., 'Play')]"),
};
// ---------------------------------------------------

async function getBarHeights(driver) {
  const bars = await driver.findElements(SELECTORS.bars);
  const heights = [];
  for (const bar of bars) {
    const rect = await bar.getRect();
    heights.push(rect.height);
  }
  return heights;
}

function isSortedAscending(arr) {
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i] > arr[i + 1] + 0.5) return false;
  }
  return true;
}

const tests = [
  {
    name: 'TC01: Page loads and shows bars',
    run: async (driver) => {
      const heights = await getBarHeights(driver);
      assert.ok(heights.length > 0, 'Expected at least one bar on the page');
    },
  },
  {
    name: 'TC02: Generate button creates a new array',
    run: async (driver) => {
      const before = await getBarHeights(driver);
      await driver.findElement(SELECTORS.generateBtn).click();
      await driver.sleep(500);
      const after = await getBarHeights(driver);
      assert.ok(after.length > 0, 'Bars should still be present after generating');
      assert.notDeepStrictEqual(before, after, 'Bars should change after clicking Generate');
    },
  },
  {
    name: 'TC03: Sort button sorts the bars in ascending order',
    run: async (driver) => {
      await driver.findElement(SELECTORS.generateBtn).click();
      await driver.sleep(500);
      const before = await getBarHeights(driver);
      assert.ok(!isSortedAscending(before), 'Array should start unsorted (click Generate again if this fails)');

      await driver.findElement(SELECTORS.sortBtn).click();

      // wait up to 60 seconds for the animation to finish
      await driver.wait(async () => isSortedAscending(await getBarHeights(driver)), 60000,
        'Bars were not sorted within 60 seconds');

      const after = await getBarHeights(driver);
      assert.ok(isSortedAscending(after), 'Bars should be in ascending order after sorting');
    },
  },
];

(async function main() {
  let passed = 0;
  for (const t of tests) {
    const driver = await new Builder().forBrowser('chrome').build();
    try {
      await driver.get(URL);
      await driver.sleep(1000);
      await t.run(driver);
      console.log('PASS  ' + t.name);
      passed++;
    } catch (err) {
      console.log('FAIL  ' + t.name + '\n      ' + err.message);
    } finally {
      await driver.quit();
    }
  }
  console.log(`\n${passed}/${tests.length} tests passed`);
  process.exit(passed === tests.length ? 0 : 1);
})();