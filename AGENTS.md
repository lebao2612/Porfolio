<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Playwright & E2E Testing Rules

- **Always run tests via npm scripts**: Use `npm run test:e2e`, `npm run test:audit`, or `npm run test:pw` (backed by `scripts/run-playwright.mjs`). Do **not** run raw `npx playwright test` directly when letting Playwright spawn `webServer`, because Playwright's Windows `webServer` teardown uses `taskkill /T /F` which can fail in restricted shells and hang indefinitely after tests pass.
- **Single-command server lifecycle**: Do not launch `npm run dev` in one command and Playwright in another. `scripts/run-playwright.mjs` automatically finds a free port, starts Next.js, runs Playwright with `PLAYWRIGHT_BASE_URL`, and cleanly stops the server.
- **Reusing an external dev server**: If Next.js dev server is already running externally (locking `.next/dev/lock`), pass `PLAYWRIGHT_BASE_URL=http://localhost:3000` (e.g. `$env:PLAYWRIGHT_BASE_URL='http://localhost:3000'; npm run test:e2e`) instead of starting a second `next dev`.
- **Never hardcode `localhost:3000` in specs**: Always navigate with relative URLs (`await page.goto('/')`) so tests respect `baseURL` in `playwright.config.ts`.
- **Never block on HTML report**: Keep `playwright.config.ts` reporter non-blocking (`list` + `html` with `open: "never"`). Never run `playwright show-report` in non-interactive commands.
- **Flipbook selector rule**: In the 3D flipbook, only the currently open spread's pages are visible (for example, `#page-toc` is hidden after flipping away from pages 2–3). Navigate across chapters using `nav[aria-label="Chapter bookmarks"]` or return to Index before clicking `#page-toc` buttons.
- **When finishing a feature**: Run `npm run lint` and `npm run test:e2e` to verify there are no regressions.
