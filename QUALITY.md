# Portfolio release checks

The same Vite build serves GitHub Pages and Cloudflare Workers. Cloudflare is the canonical host. Direct links and metadata omit the phone number. The downloadable résumé remains the supplied original. It contains contact details and predates the diploma and Query Quest updates.

## Reproducing a release

1. Use Node 24 and run `npm ci`. Run `npm run previews` when a photo or certificate changes. Keep original evidence available on explicit request.
2. Run `npm run lint`, `npm run typecheck`, `npm test` and `npm audit --omit=dev --audit-level=high`.
3. Run `npm run pages`. The verifier checks the gzip budget, build parity, canonical, model bytes and sizes, local links and preview budgets. CI builds independently and compares output before running browser tests.
4. Install Playwright Chromium, Firefox and WebKit. Run `npm run smoke` for the cinematic and recovery scenarios, then `npm run compat` for the common navigation, contact and fallback scenarios. On Windows the latter also launches installed Chrome and Edge.
5. Compare live entry hashes and open the model, both award photos, diploma and ocean audio on both deployments. Exercise the menu, project and certificate dialogs, motion control and back-to-top link.

## Evidence still needed

| Scope | How to verify |
| --- | --- |
| PERF-1 to PERF-3 | Compare the 75th percentile of LCP, INP and CLS by device class using 28 days of CrUX when data is available. Aim for 2.5 seconds, 200 ms and 0.1 respectively. No visitor telemetry is installed. |
| PERF-5 and PERF-6 | Use the median of three cold Lighthouse runs per profile. Record the GPU and frame timings on a physical mid-range phone. Check the fall, impact, awards and gallery separately. Target 55 fps median and 33 ms at p95. |
| A11Y-1 to A11Y-9 | Supplement automated checks with NVDA and VoiceOver, keyboard focus under sticky controls, high-contrast settings, 400% zoom, contrast sampling on moving backgrounds and flash analysis of the impact sequence. |
| COMP-1 | Check the two most recent shipping browser releases. Playwright WebKit and viewport emulation provide partial coverage for Safari and iOS. |
| REL-4 | The GitHub Actions availability job checks both hosts roughly every 15 minutes. Check failure notification preferences and monitor actual uptime over a full month. A scheduled check can run late or be skipped. The target is 99.5%. |
| SEO-3 | Confirm the production card in LinkedIn Post Inspector after invalidating its cache. |
| USE-1 and CRED-1 | Give five new visitors 30 seconds each to find role, selected projects, résumé and contact. Review any self-rated skills and dates with the owner when refreshing the résumé. |

## Interactive features

- The GitHub city, constellation and calendar use daily contributions over the latest 365 days. Streaks count consecutive active days in that window, allowing for today to be unfinished. Annual GitHub commit and contribution totals start on 1 January UTC. The embedded snapshot works offline. On the two production hosts, reaching the About section also checks the public calendar on the `activity` branch. The GitHub activity workflow is scheduled at minute 34 every six hours UTC and updates this snapshot with the job token. No visitor input is sent with the request. To update the bundled fallback, run `node scripts/activity.mjs` with the GitHub CLI authenticated, format `src/data/activity.json` with Prettier and rebuild.
- Project demos process sample data or local text entirely in the browser. Match each project ID in `projects.ts` to its demo in `ProjectLab.tsx`. The MRI comparison uses published test metrics. Healthcare demos accept no patient data. Run the interaction tests in `tests/voyage.spec.ts` when changing a project.
- The menu and Ctrl+K offer the same local terminal. Commands are matched against a fixed list. Arrow keys recall commands while the terminal is open.
- The site processes form submissions through Formspree. The envelope appears only after a successful response. Motion and lighting preferences are stored locally. Audio requires an explicit click and is not persisted.
