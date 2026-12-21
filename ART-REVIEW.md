# Review of 05335bd

Playwright sampled the rendered page at 0–100% in 10% steps, plus 33 frames through the dive on each viewport. See scripts/review.mjs. The local sheets live under .cache/review/before/{1440,390}.

- **Fall, frames 04–10.** The two arms nearly merge. The knees look like cuffs between two different garments. The head has little separation from the sky. On the phone the bottom third goes black.
- **Entry, frames 12–20.** A tiny central fountain precedes a symmetrical crown. A grey flash washes out the photograph. The wake resembles a column of soap bubbles.
- **Descent, frames 22–28.** Turning toward both hands obscures the face. The achievement heading crosses the character. Mobile dims the figure even between awards.
- **Ascent, 40–90%.** The jellyfish stays in almost the same spot for several sections, giving away the flat background. The text and proof images need a quieter field behind them and a stronger sense of travel.

Keep the moon, the readable HTML and the existing records. First correct the scan on a copy, then change the pose and lighting, open a new space after the dissolve, refine individual interactions and recheck performance. The baseline used SwiftShader. Mean and p95 frame intervals were 139.1 and 233.4 ms at 1440×900, 43.3 and 66.6 ms at 390×844. No console errors were recorded.

## Revised sequence

The one high hand reads separately from the shoulder in frame 08. In frames 13–18 the sheet spreads across the back and legs, then separates into droplets. The smaller wake leaves more of the face visible in frame 20. The figure stays clear of desktop award copy and the phone uses a local shade behind each award. On a narrow screen the award text still passes over the figure. The portal follows a brief pause and opens into a moving foreground of faceted spires. The glass, spin and rail samples show hover, mid-drag and release.

The first high-quality reverse pass froze the mobile sky after leaving the city. Keeping the depth effect mounted fixed the return trip. A frame comparison now checks that the fall and descent differ. Final captures showed no console errors or horizontal overflow on either viewport. The scan still has visible seams at close range because the free limbs are reconstructed. The spray is procedural and the backdrop beyond the foreground geometry uses a parallax image.

## Measurements

On the dev server, full Chromium used Intel Iris Xe. Each warm run sampled 75 animation-frame intervals across 13 viewport heights after all captures, with no screenshot work during timing.

| Viewport | Mean | p95 | Mean fps | Ending quality |
| --- | ---: | ---: | ---: | --- |
| 1440 × 900 | 16.66 ms | 16.9 ms | 60.0 | Low |
| 390 × 844 | 16.67 ms | 16.8 ms | 60.0 | High |

The phone-sized viewport ran on the same laptop GPU, at device scale factor 1. The measurements exclude startup and do not establish sustained performance on physical phones or at DPR 2. In a separate software-only SwiftShader run the desktop mean fell from 139.1 to 70.7 ms, with p95 down from 233.4 to 83.3 ms. The mobile viewport mean rose from 43.3 to 45.3 ms with p95 nearly unchanged at 66.7 ms.

Lighthouse 13.9.1 on the production preview scored 92 desktop and 80 simulated mobile for performance, with accessibility 100 on both. Largest contentful paint was 1.8 s desktop and 5.1 s mobile. Mobile loading remains the main performance limitation. The initial JavaScript including the progress manager is 192,329 bytes gzip. The runtime GLBs are 1,370,244 bytes at 4K and 975,588 bytes at 2K.

The local review folders are .cache/review/before, .cache/review/final and .cache/review/swift. Each viewport has a report.json. Use page.jpg for the whole page, film0.jpg through film2.jpg for the dive, and opening.jpg for the iris. The images and Lighthouse logs stay outside the published site.
