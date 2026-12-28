import { test } from '@playwright/test';

test('UI Audit - Capture screenshots at different viewports', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/');
  await page.waitForSelector('#flipbook .stf__item', { state: 'attached', timeout: 15000 });
  await page.waitForTimeout(800);
  
  // Test different viewport sizes
  const viewports = [
    { width: 1920, height: 1080, name: 'desktop-fullhd' },
    { width: 1440, height: 900, name: 'desktop-1440' },
    { width: 1366, height: 768, name: 'laptop-1366' },
    { width: 1024, height: 768, name: 'tablet-landscape' },
    { width: 768, height: 1024, name: 'tablet-portrait' },
    { width: 390, height: 844, name: 'mobile-iphone' },
    { width: 375, height: 667, name: 'mobile-se' },
  ];
  
  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(500);
    
    // Capture full page
    await page.screenshot({ 
      path: `test-results/ui-audit/${vp.name}-full.png`, 
      fullPage: true 
    });
    
    // Capture just the flipbook area
    const flipbook = page.locator('#flipbook');
    await flipbook.screenshot({ 
      path: `test-results/ui-audit/${vp.name}-flipbook.png` 
    });
    
    // Get flipbook dimensions and position
    const fbBox = await flipbook.boundingBox();
    const fbStyle = await flipbook.evaluate((el) => {
      const h = el as HTMLElement;
      return {
        width: h.offsetWidth,
        height: h.offsetHeight,
        style: h.style.cssText,
        className: h.className,
      };
    });
    
    // Get page dimensions
    const pages = page.locator('.stf__item');
    const pageCount = await pages.count();
    interface PageDebugInfo {
      index: number;
      box: { x: number; y: number; width: number; height: number } | null;
      style: {
        display: string;
        width: number;
        height: number;
        left: string;
        top: string;
        transform: string;
        zIndex: string;
      };
    }
    const visiblePages: PageDebugInfo[] = [];
    for (let i = 0; i < pageCount; i++) {
      const p = pages.nth(i);
      const box = await p.boundingBox();
      const style = await p.evaluate((el) => {
        const h = el as HTMLElement;
        return {
          display: h.style.display,
          width: h.offsetWidth,
          height: h.offsetHeight,
          left: h.style.left,
          top: h.style.top,
          transform: h.style.transform,
          zIndex: h.style.zIndex,
        };
      });
      visiblePages.push({ index: i, box, style });
    }
    
    console.log(`\n=== ${vp.name} (${vp.width}x${vp.height}) ===`);
    console.log('Flipbook:', fbBox);
    console.log('Flipbook style:', fbStyle);
    console.log('Visible pages:', visiblePages.filter(p => p.box && p.box.width > 0).length);
    visiblePages.forEach(p => {
      if (p.box && p.box.width > 0) {
        console.log(`  Page ${p.index}: ${p.box.width}x${p.box.height} at (${p.box.x}, ${p.box.y})`);
      }
    });
  }
});

test('Check content overflow on pages', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('#flipbook .stf__item', { state: 'attached', timeout: 15000 });
  await page.waitForTimeout(800);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(500);
  
  // Check each page for content overflow
  const pages = page.locator('.stf__item');
  const pageCount = await pages.count();
  
  for (let i = 0; i < pageCount; i++) {
    const p = pages.nth(i);
    const pageId = await p.getAttribute('id');
    const hasScroll = await p.evaluate(el => el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight);
    const styles = await p.evaluate(el => ({
      width: el.clientWidth,
      height: el.clientHeight,
      scrollWidth: el.scrollWidth,
      scrollHeight: el.scrollHeight,
      overflow: getComputedStyle(el).overflow,
    }));
    
    console.log(`\nPage ${i} (${pageId}):`);
    console.log(`  Client: ${styles.width}x${styles.height}`);
    console.log(`  Scroll: ${styles.scrollWidth}x${styles.scrollHeight}`);
    console.log(`  Has overflow: ${hasScroll}`);
    console.log(`  Overflow CSS: ${styles.overflow}`);
  }
});

test('Test flip navigation and capture each page', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.waitForSelector('#flipbook .stf__item', { state: 'attached', timeout: 15000 });
  await page.waitForTimeout(800);

  // Capture initial state (FrontCover)
  await page.screenshot({ path: 'test-results/ui-audit/01-initial.png', fullPage: true });

  // Open book -> spread 2-3 (InsideCover + TOC)
  await page.click('button:has-text("Open Book")');
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'test-results/ui-audit/02-toc.png', fullPage: true });

  // Navigate forward through remaining spreads: 4-5, 6-7, 8-9, 10-11, 12 (BackCover)
  for (let spread = 3; spread <= 7; spread++) {
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(900);
    await page.screenshot({ path: `test-results/ui-audit/${String(spread).padStart(2, '0')}-spread.png`, fullPage: true });
  }

  // Navigate backward to FrontCover
  for (let spread = 6; spread >= 1; spread--) {
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(900);
    await page.screenshot({ path: `test-results/ui-audit/back-${String(spread).padStart(2, '0')}-spread.png`, fullPage: true });
  }
});