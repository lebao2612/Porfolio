import { test, expect } from '@playwright/test';

test('3D Studio Hub (PBR models, Achievements, Journey & Notes, and Book entry)', async ({ page }) => {
  // Full 3D PBR room + 3 hand-pickup transitions + 3 screenshots needs headroom on 2-vCPU CI SwiftShader
  test.setTimeout(120_000);
  const errors: string[] = [];
  const failedAssets: string[] = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  page.on('response', res => {
    const url = res.url();
    if ((url.includes('/models/') || url.includes('/assets/')) && res.status() >= 400) {
      failedAssets.push(`${res.status()} ${url}`);
    }
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  // 0. Landing view is the 3D Studio Hub with all 3 interactive objects & PBR models
  await expect(page.locator('[data-testid="studio-3d-hub"]')).toBeVisible();
  await expect(page.locator('[data-testid="hub-object-achievements"]')).toBeVisible();
  await expect(page.locator('[data-testid="hub-object-journey"]')).toBeVisible();
  await expect(page.locator('[data-testid="hub-object-book"]')).toBeVisible();
  await expect(page.locator('[data-testid="studio-3d-hub"]')).toContainText('PBR · Three.js', { timeout: 25000 });
  await page.waitForTimeout(800);

  // Verify Desk Lamp toggle switches cleanly (Midnight Rain Mode <-> Warm Edison Mode)
  const lampBtn = page.locator('[data-testid="desk-lamp-toggle"]');
  await expect(lampBtn).toBeVisible();
  await expect(lampBtn).toHaveAttribute('aria-pressed', 'true');
  await lampBtn.click();
  await expect(lampBtn).toHaveAttribute('aria-pressed', 'false');
  await lampBtn.click();
  await expect(lampBtn).toHaveAttribute('aria-pressed', 'true');

  // Verify Quick Contact & CV Modal opens cleanly from HUD/Portrait trigger & exposes 1-click PDF CV + social links
  await page.locator('[data-testid="hub-contact-btn"]').click();
  await expect(page.locator('[data-testid="contact-card-modal"]')).toBeVisible();
  await expect(page.locator('[data-testid="contact-download-cv"]')).toHaveAttribute(
    'href',
    '/cv/Le-Bao-Software-Developer-CV.pdf'
  );
  await expect(page.locator('[data-testid="contact-link-linkedin"]')).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/lebao2612/'
  );
  await expect(page.locator('[data-testid="contact-link-facebook"]')).toHaveAttribute(
    'href',
    'https://www.facebook.com/le.baoo.873510'
  );
  await page.locator('[data-testid="contact-copy-email"]').click();
  await page.locator('[data-testid="contact-modal-close"]').click();
  await expect(page.locator('[data-testid="contact-card-modal"]')).toBeHidden();

  // Verify Global Ctrl+K Studio Command Palette opens from 3D Hub & closes on Escape
  await page.keyboard.press('Control+k');
  const studioPalette = page.locator('[data-testid="studio-command-palette"]');
  await expect(studioPalette).toBeVisible();
  await studioPalette.locator('input[type="text"]').fill('SayReal');
  await expect(studioPalette).toContainText('SayReal');
  await page.keyboard.press('Escape');
  await expect(studioPalette).toBeHidden();

  // Verify Rain sound button toggles cleanly without runtime/WebAudio errors
  const rainBtn = page.locator('[data-testid="rain-sound-toggle"]');
  await expect(rainBtn).toBeVisible();
  await expect(rainBtn).toHaveAttribute('aria-pressed', 'false');
  await rainBtn.click();
  await expect(rainBtn).toHaveAttribute('aria-pressed', 'true');
  await rainBtn.click();
  await expect(rainBtn).toHaveAttribute('aria-pressed', 'false');

  // Verify Lo-fi Piano ambient synthesizer toggles cleanly without runtime/WebAudio errors
  const lofiBtn = page.locator('[data-testid="lofi-sound-toggle"]');
  await expect(lofiBtn).toBeVisible();
  await expect(lofiBtn).toHaveAttribute('aria-pressed', 'false');
  await lofiBtn.click();
  await expect(lofiBtn).toHaveAttribute('aria-pressed', 'true');
  await lofiBtn.click();
  await expect(lofiBtn).toHaveAttribute('aria-pressed', 'false');

  await page.screenshot({ path: 'test-results/e2e/00-studio-3d-hub.png' });

  // 0a. Open OBJ1 (Achievements), inspect visual previews + Engineering Case Study modal, and verify filters
  await page.locator('[data-testid="hub-object-achievements"]').click();
  await expect(page.locator('[data-testid="achievements-view"]')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('[data-testid="achievement-card-e-community"]')).toBeVisible();
  await expect(page.locator('[data-testid="project-preview-portfolio-3d-studio"]')).toBeVisible();
  await page.locator('[data-testid="achievement-detail-btn-e-community"]').click();
  await expect(page.locator('[data-testid="achievement-case-study-modal"]')).toBeVisible();
  await expect(page.locator('[data-testid="achievement-case-study-modal"]')).toContainText('Socket.io + WebRTC');
  await page.locator('[data-testid="case-study-close-btn"]').click();
  await expect(page.locator('[data-testid="achievement-case-study-modal"]')).toBeHidden();
  await page.screenshot({ path: 'test-results/e2e/00b-achievements-view.png' });

  await page.locator('[data-testid="achievement-cat-game"]').click();
  await expect(page.locator('[data-testid="achievement-card-starlight-arcade-game"]')).toBeVisible();
  await expect(page.locator('[data-testid="achievement-card-e-community"]')).toBeHidden();

  await page.locator('[data-testid="achievement-cat-landing"]').click();
  await expect(page.locator('[data-testid="achievement-card-secom-landing"]')).toBeVisible();

  // Return to 3D Hub
  await page.locator('[data-testid="back-to-hub-btn"]').click();
  await expect(page.locator('[data-testid="studio-3d-hub"]')).toBeVisible({ timeout: 10000 });

  // 0b. Open OBJ2 (Journey & Notes) -> Timeline & Journal Notes reader
  await page.locator('[data-testid="hub-object-journey"]').click();
  await expect(page.locator('[data-testid="journey-view"]')).toBeVisible({ timeout: 10000 });
  await page.screenshot({ path: 'test-results/e2e/00c-journey-timeline.png' });

  await page.locator('[data-testid="journey-tab-notes"]').click();
  await page.locator('[data-testid="journey-note-card-note-threejs-studio"]').click();
  await expect(page.locator('[data-testid="journey-note-reader"]')).toBeVisible();

  // Return to 3D Hub and click BOOK to launch 3D Flipbook
  await page.locator('[data-testid="back-to-hub-btn"]').click();
  await expect(page.locator('[data-testid="studio-3d-hub"]')).toBeVisible({ timeout: 10000 });
  await page.locator('[data-testid="hub-object-book"]').click();
  await page.waitForSelector('#flipbook .stf__item', { state: 'attached', timeout: 15000 });
  await expect(page.locator('#page-front-cover')).toBeVisible();

  expect(failedAssets).toEqual([]);
  expect(errors).toEqual([]);
});

test('3D book portfolio navigation, chapter openers, spread pairing, and responsive sizing', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', err => errors.push(err.message));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?section=book');
  await page.waitForSelector('#flipbook .stf__item', { state: 'attached', timeout: 15000 });
  await page.waitForTimeout(800);

  const getCurrentPage = async () => {
    const attr = await page
      .locator('[aria-label="Page jump"] button[aria-current="page"]')
      .getAttribute('data-book-page');
    return attr ? parseInt(attr, 10) : null;
  };

  // 1. Initial state: Cover (unnumbered)
  await expect.poll(getCurrentPage, { timeout: 10000 }).toBe(1);
  await expect(page.locator('#page-front-cover')).toBeVisible();
  await expect(page.locator('#page-front-cover')).not.toContainText('01 /');
  await page.screenshot({ path: 'test-results/e2e/01-front-cover.png' });

  // Verify book fits inside viewport width (no 2400px overflow!)
  const fbBox = await page.locator('#flipbook').boundingBox();
  expect(fbBox).not.toBeNull();
  expect(fbBox!.width).toBeLessThanOrEqual(1120);
  expect(fbBox!.width).toBeGreaterThan(700);
  expect(fbBox!.height).toBeLessThanOrEqual(720);

  // 2. Toggle sound must NOT destroy #flipbook
  const soundBtn = page.locator('button[aria-label*="sound"]');
  await soundBtn.click();
  await expect(page.locator('#flipbook')).toBeVisible();
  await soundBtn.click();

  // 3. Click "Open Book" -> spread [InsideCover, TableOfContents] (slots 2-3)
  await page.locator('[data-testid="open-book-btn"]').click();
  await expect.poll(getCurrentPage, { timeout: 10000 }).toBe(2);
  await page.waitForTimeout(900);
  await expect(page.locator('#page-inside-cover')).toBeVisible();
  await expect(page.locator('#page-toc')).toBeVisible();

  // Hovering corner must NOT auto-curl page; click-and-drag must curl and flip to Ch.01 spread
  const tocBox = await page.locator('#page-toc').boundingBox();
  expect(tocBox).not.toBeNull();
  const cornerX = tocBox!.x + tocBox!.width - 18;
  const cornerY = tocBox!.y + tocBox!.height - 18;
  await page.mouse.move(cornerX, cornerY);
  await page.waitForTimeout(250);
  await expect(page.locator('#page-ch-about')).toBeHidden();

  await page.mouse.down();
  await page.mouse.move(tocBox!.x - tocBox!.width * 0.3, cornerY - 40, { steps: 12 });
  await page.waitForTimeout(150);
  await expect(page.locator('#page-ch-about')).toBeVisible();
  await page.mouse.up();
  await expect.poll(getCurrentPage, { timeout: 10000 }).toBe(4);
  await page.waitForTimeout(900);
  await expect(page.locator('#page-ch-about')).toBeVisible();
  await expect(page.locator('#page-about')).toBeVisible();
  const ch1Gap = await page.locator('#page-ch-about').evaluate((el) => {
    const num = el.querySelector('[data-testid="chapter-opener-numeral"]')!;
    const eye = num.nextElementSibling!.querySelector('p')!;
    return Math.round(eye.getBoundingClientRect().top - num.getBoundingClientRect().top);
  });
  await page.screenshot({ path: 'test-results/e2e/03-about-spread.png' });

  // Return to Index before testing TOC click
  await page.locator('nav[aria-label="Chapter bookmarks"] button[data-bookmark-id="index"]').click();
  await expect.poll(getCurrentPage, { timeout: 10000 }).toBe(2);
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'test-results/e2e/02-toc-spread.png' });

  // 4. Click "Work Experience" in Table of Contents -> Chapter 02 Opener + Experience (slots 6-7)
  await page.locator('#page-toc button[data-chapter-number="02"]').click();
  await expect.poll(getCurrentPage, { timeout: 10000 }).toBe(6);
  await page.waitForTimeout(900);
  await expect(page.locator('#page-ch-experience')).toBeVisible();
  await expect(page.locator('#page-experience')).toBeVisible();
  const ch2Gap = await page.locator('#page-ch-experience').evaluate((el) => {
    const num = el.querySelector('[data-testid="chapter-opener-numeral"]')!;
    const eye = num.nextElementSibling!.querySelector('p')!;
    return Math.round(eye.getBoundingClientRect().top - num.getBoundingClientRect().top);
  });
  expect(Math.abs(ch1Gap - ch2Gap)).toBeLessThanOrEqual(1);
  await page.screenshot({ path: 'test-results/e2e/04-experience-spread.png' });

  // Projects spread (Chapter 03 Opener + E-Community, slots 8-9)
  await page.locator('nav[aria-label="Chapter bookmarks"] button[data-bookmark-id="projects"]').click();
  await expect.poll(getCurrentPage, { timeout: 10000 }).toBe(8);
  await page.waitForTimeout(900);
  await expect(page.locator('#page-ch-projects')).toBeVisible();
  await expect(page.locator('#page-projects-1')).toBeVisible();
  await page.screenshot({ path: 'test-results/e2e/04-projects-opener-spread.png' });

  // Skills spread (Chapter 04 Opener + Skills, slots 14-15)
  await page.locator('nav[aria-label="Chapter bookmarks"] button[data-bookmark-id="skills"]').click();
  await expect.poll(getCurrentPage, { timeout: 10000 }).toBe(14);
  await page.waitForTimeout(900);
  await expect(page.locator('#page-ch-skills')).toBeVisible();
  await expect(page.locator('#page-skills')).toBeVisible();
  await page.screenshot({ path: 'test-results/e2e/05-skills-spread.png' });

  // 5. Jump via Bookmark tab to Contact (Chapter 05 Opener + Contact, slots 16-17)
  await page.locator('nav[aria-label="Chapter bookmarks"] button[data-bookmark-id="contact"]').click();
  await expect.poll(getCurrentPage, { timeout: 10000 }).toBe(16);
  await page.waitForTimeout(900);
  await expect(page.locator('#page-ch-contact')).toBeVisible();
  await expect(page.locator('#page-contact')).toBeVisible();
  await page.screenshot({ path: 'test-results/e2e/06-contact-spread.png' });

  // Typing in Contact form input must NOT flip the page
  const nameInput = page.locator('#contact-name');
  await nameInput.click();
  await nameInput.fill('Tech Recruiter');
  await expect(nameInput).toHaveValue('Tech Recruiter');
  await expect.poll(getCurrentPage).toBe(16);

  // 6. Next page -> BackCover (slot 18, standalone hardcover)
  await page.locator('button[aria-label="Next page"]').click();
  await expect.poll(getCurrentPage, { timeout: 10000 }).toBe(18);
  await page.waitForTimeout(900);
  await expect(page.locator('#page-back-cover')).toBeVisible();
  await page.screenshot({ path: 'test-results/e2e/07-back-cover.png' });

  // 7. Quick Reader Mode toggle (classic portfolio UI)
  await page.locator('[data-testid="open-reader-btn"]').click();
  await expect(page.locator('[aria-label="Classic Portfolio Reader View"]')).toBeVisible();
  await page.screenshot({ path: 'test-results/e2e/09-classic-reader.png' });
  await page.locator('[data-testid="back-to-book-btn"]').click();
  await expect(page.locator('#flipbook')).toBeVisible();

  // 8. Responsive check on mobile 375x667 (no horizontal overflow)
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'test-results/e2e/08-mobile-portrait.png' });
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 2
  );
  expect(hasHorizontalOverflow).toBe(false);

  expect(errors).toEqual([]);
});

test('URL sync (?page= & ?view=reader), Ctrl+K developer search, and EN/VI bilingual switch', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', err => errors.push(err.message));

  await page.setViewportSize({ width: 1440, height: 900 });

  // 1. Direct deep-link to ?page=8 opens straight on Projects spread (not Cover) and preserves URL
  await page.goto('/?page=8');
  await page.waitForSelector('#flipbook .stf__item', { state: 'attached', timeout: 15000 });
  await page.waitForTimeout(700);
  await expect(page.locator('#page-ch-projects')).toBeVisible();
  await expect(page.locator('#page-projects-1')).toBeVisible();
  await expect.poll(() => new URL(page.url()).searchParams.get('page')).toBe('8');

  // 2. Ctrl + K opens Command Palette -> type "Flutter" -> Enter jumps to SayReal (p.09)
  await page.keyboard.press('Control+k');
  const palette = page.locator('[data-testid="command-palette"]');
  await expect(palette).toBeVisible();
  const paletteInput = palette.locator('input[type="text"]');
  await paletteInput.fill('Flutter');
  await expect(palette).toContainText('SayReal');
  await expect(palette).toContainText('Matched: Flutter');
  await page.screenshot({ path: 'test-results/e2e/10-command-palette.png' });

  await page.keyboard.press('Enter');
  await expect(palette).toBeHidden();
  await page.waitForTimeout(950);
  await expect(page.locator('#page-projects-2')).toBeVisible();
  await expect.poll(() => new URL(page.url()).searchParams.get('page')).toBe('9');

  // 3. Switch language to Vietnamese (VI) -> translates book + bookmarks + syncs ?lang=vi
  const viBtn = page.locator('[aria-label="Language switcher"] button[data-lang="vi"]');
  await viBtn.click();
  await expect(viBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#page-projects-2')).toContainText('Dự án nhóm');
  await expect(
    page.locator('nav[aria-label="Chapter bookmarks"] button[data-bookmark-id="projects"]')
  ).toHaveText('Dự án');
  await expect.poll(() => new URL(page.url()).searchParams.get('lang')).toBe('vi');
  await page.waitForTimeout(220);
  await page.screenshot({ path: 'test-results/e2e/11-vietnamese-spread.png' });

  // 4. Reload (F5) preserves both current page (?page=9) and language (?lang=vi)
  await page.reload();
  await page.waitForSelector('#flipbook .stf__item', { state: 'attached', timeout: 15000 });
  await page.waitForTimeout(700);
  await expect(page.locator('#page-projects-2')).toBeVisible();
  await expect(page.locator('#page-projects-2')).toContainText('Dự án nhóm');
  await expect.poll(() => new URL(page.url()).searchParams.get('page')).toBe('9');
  await expect.poll(() => new URL(page.url()).searchParams.get('lang')).toBe('vi');

  // 5. Direct deep-link to ?view=reader&lang=vi opens Classic Reader in Vietnamese,
  // and Ctrl+K inside Reader jumps straight back into 3D Book at TOEIC / Skills (p.14)
  await page.goto('/?view=reader&lang=vi');
  const readerView = page.locator('[aria-label="Classic Portfolio Reader View"]');
  await expect(readerView).toBeVisible();
  await expect(readerView).toContainText('Kinh nghiệm Làm việc');

  await page.keyboard.press('Control+k');
  await expect(palette).toBeVisible();
  await palette.locator('input[type="text"]').fill('TOEIC');
  await page.keyboard.press('Enter');
  await page.waitForSelector('#flipbook .stf__item', { state: 'attached', timeout: 15000 });
  await page.waitForTimeout(750);
  await expect(page.locator('#page-skills')).toBeVisible();
  await expect(page.locator('#page-skills')).toContainText('Kỹ năng & Chứng chỉ');
  await expect.poll(() => new URL(page.url()).searchParams.get('page')).toBe('14');

  // Switch back to EN cleanly
  await page.locator('[aria-label="Language switcher"] button[data-lang="en"]').click();
  await expect(page.locator('#page-skills')).toContainText('Skills & Certificates');
  await expect.poll(() => new URL(page.url()).searchParams.get('lang')).toBeNull();

  expect(errors).toEqual([]);
});
