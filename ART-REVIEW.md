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

## Earlier measurements at caf4aab

On the dev server, full Chromium used Intel Iris Xe. Each warm run sampled 75 animation-frame intervals across 13 viewport heights after all captures, with no screenshot work during timing.

| Viewport | Mean | p95 | Mean fps | Ending quality |
| --- | ---: | ---: | ---: | --- |
| 1440 × 900 | 16.66 ms | 16.9 ms | 60.0 | Low |
| 390 × 844 | 16.67 ms | 16.8 ms | 60.0 | High |

The phone-sized viewport ran on the same laptop GPU, at device scale factor 1. The measurements exclude startup and do not establish sustained performance on physical phones or at DPR 2. In a separate software-only SwiftShader run the desktop mean fell from 139.1 to 70.7 ms, with p95 down from 233.4 to 83.3 ms. The mobile viewport mean rose from 43.3 to 45.3 ms with p95 nearly unchanged at 66.7 ms.

Lighthouse 13.9.1 on the production preview scored 92 desktop and 80 simulated mobile for performance, with accessibility 100 on both. Largest contentful paint was 1.8 s desktop and 5.1 s mobile. Mobile loading remains the main performance limitation. The initial JavaScript including the progress manager is 192,329 bytes gzip. The runtime GLBs are 1,370,244 bytes at 4K and 975,588 bytes at 2K.

The local review folders are .cache/review/before, .cache/review/final and .cache/review/swift. Each viewport has a report.json. Use page.jpg for the whole page, film0.jpg through film2.jpg for the dive, and opening.jpg for the iris. The images and Lighthouse logs stay outside the published site.

## Mobile loading and Blender refinement

The new counter on small screens tracks the two local fonts and the responsive cover. Desktop keeps the original model preload. Simulated mobile load fell from 1,371 KiB to 181 KiB. Lighthouse 13.9.1 measured 1.5 s mobile LCP, down from 5.1 s. Performance and accessibility were both 100 on mobile. Desktop performance was 89, accessibility 100 and LCP 2.1 s. These load measurements precede the last offscreen warmup, which runs only after input. A slow connection can still delay the first 3D frame.

The previous sleeve and trouser pieces separated visibly in f08. Blender now shapes continuous sleeves and full trouser legs with folds across the moving joints. The fingertips rotate from the knuckles. Each shoe has an upper, laces, midsole and outsole. The scan still ends at the knees with hands in pockets. Those missing surfaces are approximations. The 4K and 2K Meshopt exports are 1,752,852 and 903,416 bytes. The original file digest is unchanged.

Each viewport has 33 cinematic frames plus 48 impact samples at 0.036 viewport-height intervals from 3.16 to 4.852 heights. The first attempt left a glow across the sky, an overly regular rim and a dim silhouette under the surface. The second pass exposed dark streaks on the phone at entry08. The revised shader confines the mist to the contact patch, removes the residual silhouette, softens large drops and narrows the waterline. The 101,948-byte Blender water mesh samples an authored trajectory across two shape keys and the contact shape. Droplets and foam remain procedural.

The first 75-frame sweep in the production preview, before the extra offscreen warmup, averaged 39.5 fps desktop and 53.0 fps at phone size. Two runs after warmup was added averaged 42.5–47.4 fps desktop and 51.7–53.6 fps at phone size. The desktop median was 16.7 ms with p95 between 50.0 and 83.4 ms. This is still uneven on a first rapid scroll. Both viewports used Intel Iris Xe at DPR 1. Physical phones and high-DPI hardware remain unmeasured.

In the full production capture after graphics warmup was added, the 1440 × 900 viewport averaged 59.2 fps with a 16.9 ms p95. The 390 × 844 viewport averaged 40.5 fps with a 49.8 ms p95. Both ended at the lowest adaptive setting. Initial display is substantially faster, but 60 fps is not sustained across all scroll tests. The final build budget check counted 192,724 bytes of gzip JavaScript including the desktop loading manager.

For the latest screenshots, use .cache/review/published/{1440,390}. The folder name refers to a local production preview. It contains cover.jpg, page.jpg, the film and impact sheets and individual entry00–entry47 samples. For comparison .cache/review/scan contains the previous impact frames. The two first-pass logs are in .cache/review/startup and .cache/review/startup2. The preserved input GLB has SHA-256 digest 3E9D1FF1BDBB01C7971DBA3610382ABDD56E5681E65D4C21F178737D8B0A7D29.

## Background freefall review

The opening now keeps the name and actions in HTML and places the figure against the moon. [OFF+BRAND’s Lando Norris case study](https://www.itsoffbrand.com/our-work/lando-norris) informed the balance of large type and one moving subject. The [Scroll Ocean Dive demo](https://webdevpuneet.com/ui-snippets/three-scroll-ocean-dive/) informed the change in light as the camera goes underwater. The satellite remains interactive in the menu.

Check the desktop opening before any input, then scroll through the project introduction. At 56% of the measured flight, the water should meet the braced figure. The sheet rises over the contact area while a blue silhouette remains visible underneath. The camera then crosses the surface. Scrolling backward should restore the airborne pose.

Chromium review covered 320, 390, 768 and 1440 CSS pixel widths, with extra samples around impact and the lens crossing. The mobile cover uses a transparent render until interaction. Reduced motion keeps the still and skips the extended flight. The frame intervals recorded earlier in this document belong to previous builds.
