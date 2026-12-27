# Muhammad Hammad Asher

[Portfolio](https://hammadasher100.github.io/Portfolio/) · [GitHub](https://github.com/hammadAsher100) · [LinkedIn](https://linkedin.com/in/hammad-asher-b08826329) · [Email](mailto:hammadasher2@gmail.com)

[Cloudflare deployment](https://portfolio.hammadasher.workers.dev/)

![Name screen above the ocean](og-preview.png)

The site runs on React, strict TypeScript and Vite. Scroll from the lunar horizon through the competition results, then enter the submerged city and travel through seven locations. Open the menu to jump to any chapter. Ctrl or Cmd + K searches sections, skills and projects. Use Tab to reach controls, Escape to dismiss dialogs and the arrow buttons or a swipe to browse certificate collections.

## Run locally

Use Node 24 and npm. The fonts are self-hosted. From the repository root run

```sh
npm ci
npm run dev
```

Use the local address printed by Vite. A production preview uses the following commands.

```sh
npm run build
npm run preview
```

## Edit content

| File                                        | Material                                                                                       |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [profile.ts](src/data/profile.ts)           | Name, roles, contact, section headings, education, awards, skills, tech stack, footer and form |
| [projects.ts](src/data/projects.ts)         | Case studies, filter categories, images and external links                                     |
| [dimensions.ts](src/data/dimensions.ts)     | Intrinsic project image sizes for stable lazy loading                                          |
| [certificates.ts](src/data/certificates.ts) | Competition and technical records in their original groups                                     |
| [shell.html](src/data/shell.html)           | Metadata, canonical URL, structured data and app entry                                         |

Keep asset paths relative to the site root and preserve case, punctuation and spaces. Existing images, certificates and the PDF stay in their original paths. Formspree receives submissions at the original endpoint.

[The reference inventory](tests/original.json) records the original document at commit `3d00c41`. The Node tests compare ordered fields, including all project details, and SHA-256 hashes of the 22 existing files. Chromium checks 432 text fragments after whitespace normalization, 49 link references and the project dialogs. For an intentional content change, review the corresponding reference changes separately before committing them. Never regenerate the inventory just to clear a failure.

## Inspect the fall

The figure starts suspended against the moon. Scroll Down introduces the sensor project. View Projects and Get In Touch jump directly to their sections. Open the menu to drag the satellite or move it with the arrow keys.

With motion enabled and a 900px viewport, the hand reaches full extension near 1,379px of scroll, the water breaks near 1,915px and the camera finishes following the figure underwater near 3,420px. Reverse to scrub the same transition. [useJourney](src/hooks/useJourney.ts) measures the actual chapter positions as the viewport changes.

Edit [poses.ts](src/config/poses.ts) and refresh the preview.

- `poses.neutral`, `reach`, `brace`, `drift` and `sink` are rest-space offsets in XYZ degrees. The left arm reaches. The three triples in `looseArm` control the right upper arm, forearm and wrist. The right side mirrors yaw and roll. Change `body` for orientation, `Upperarm` and `Forearm` for reach, `Hand` for palms, and `Spine01`, `Spine02`, `Head`, `Thigh`, `Calf` or `Foot` for posture.
- `choreography.reach` and `brace` use approach fractions. `drift` uses entry fractions. `sink` and `vanish` use descent fractions. `easing` shapes the approach. `spring` sets the damped response for entry and descent. `turnLimit` bounds base rotation per authored second of `entrySeconds` and `sinkSeconds`. Fast scrubbing moves through that timeline faster.
- Adjust `roll`, `pitch`, `sway`, `breath`, `wrist`, `finger` and `legOffset` for movement. The four zoom values control framing. Keep the release and impact aligned if changing the camera or scale.

## Rebuild the static pose

After editing the opening pose, run `npx playwright install chromium` once and then `npm run poster`. This renders [freefall.webp](src/freefall.webp) locally from the tracked 2K model. Check it against the live figure on a narrow phone and with reduced motion enabled. Regenerate the social preview separately if the composition changes.

## Replace or rebuild the avatar

The site includes [2K](models/runtime/Hammad_model.glb) and [4K](models/runtime/Hammad_4k.glb) Meshopt variants. The loader selects 4K from 901 CSS pixels wide. No model processing is needed on a fresh checkout. The original local export at `models/Hammad_model.glb` is gitignored. From a checkout with that file, run

```sh
npm run model
npm run splash
npm test
npm run pages
```

For this optional rebuild, set `BLENDER` to the Blender executable or put it on PATH. The script also checks `D:/Ai/blender.exe`. It copies the original to a temporary directory, runs [fit.py](tools/blender/fit.py) in background mode, checks all 41 joint names and 17,579 triangles and encodes the existing 4096px color map as two JPEG sizes. Only the runtime files are replaced. To specify a source, use `npm run model -- path/to/source.glb`. The supplied scan ends at the knees with the arms joined into the pockets. [tailor.py](tools/blender/tailor.py) builds subdivided garments, hands and footwear for this scan. [garment.ts](src/lib/garment.ts) mirrors the geometry and blends skin weights at elbows and knees. The separate `npm run splash` rebuilds [the entry sheet](src/scenes/impact.glb) from [splash.py](tools/blender/splash.py) and applies Meshopt compression. The hands follow wrist bones and use separate pivots for finger motion. A replacement model with different topology needs its own export process.

For different self-contained GLBs, set the source and both runtime paths in [avatar.ts](src/config/avatar.ts). Use an uncompressed or Meshopt GLB with ordinary image textures. A Draco or KTX2 export requires additional decoders. Other textures such as alpha masks need a custom conversion. The loader fits a 1.75 m height before framing. Check its console report and adjust scale, rotation in radians or clip names. Only the matching joint layout uses these poses. Review the rig-specific assertions in [model.test.mjs](tests/model.test.mjs) for an intentional replacement. Missing or unreadable files use a procedural suit.

The Sound button enables [Gentle Ocean Waves Loop by kkenny101](https://freesound.org/people/kkenny101/sounds/852826/) (CC0, high-quality MP3 preview at `audio/ocean.mp3`) and synthesized Web Audio effects. Audio stays off until a visitor enables it.

## Check and publish

```sh
npx playwright install chromium
npm run lint
npm run typecheck
npm test
npm run pages
npm run smoke
```

`npm run build` creates an isolated `dist/` preview. **Run `npm run pages` before committing site changes.** It builds the same preview, refreshes the generated root `index.html` and `site/` assets, verifies the model copy and checks the entry budget. Commit these generated files with their sources and any supplied assets. GitHub Pages can continue serving the root of `main` under `/Portfolio/`. The [CI workflow](.github/workflows/ci.yml) validates the project on pushes and pull requests. It does not publish.

The Playwright suite serves the build under `/Portfolio/`. It exercises WebGL, reduced motion, no WebGL, mobile overflow, search, filters, certificates, dialogs, keyboard controls and a mocked form submission.

## Cloudflare Workers Static Assets

[wrangler.jsonc](wrangler.jsonc) serves only the Vite `dist/` folder, including the custom 404 page. [Cache rules](public/_headers) allow year-long caching for fingerprinted assets and revalidation for the stable GLB URLs. The optional `SITE_URL` build variable sets the canonical, social, structured data, robots and sitemap URLs. Leave it unset for the existing GitHub Pages site.

The Worker is named `portfolio` under the `hammadasher` subdomain. To rebuild for that address and verify locally in PowerShell, run

```powershell
$env:SITE_URL = 'https://portfolio.hammadasher.workers.dev/'
npm run build
npx wrangler@4 deploy --dry-run
```

To publish from that build, sign in to the correct Cloudflare account and run `npx wrangler@4 deploy`. Clear the variable with `Remove-Item Env:SITE_URL` before building the checked-in GitHub Pages version. Use a single canonical origin if both hosts are online.

## Performance and accessibility

On phones and tablets up to 900 CSS pixels wide, the counter tracks fonts, a 45 KB ocean cover and a 30 KB render of the figure. First input or a deep link starts the 2K model request and WebGL initialization. This keeps the opening light, with a possible delay before the 3D scene appears on slow connections. Desktop preloads the 4K model and full sky with the counter. On smaller or slower devices, the renderer lowers resolution and particle counts and skips bloom. Reduced motion, forced colors and missing WebGL use ordinary HTML sections and native scrolling. See [ARCHITECTURE.md](ARCHITECTURE.md) for the full timeline, assumptions and fallback behavior.

Run `node scripts/review.mjs review` against the dev server on port 5173. Set `GPU=1` in the environment for full Chromium and check the renderer in the report. Each viewport under `.cache/review/review/` receives a page sheet, three cinematic sheets, four contact sheets with 48 additional impact frames, an iris sequence, full-size frames and a JSON log. Frame intervals measure a warm 75-frame scroll separately from screenshots. The review flags a frozen scene if the fall and underwater samples are too similar. See [the review](ART-REVIEW.md) for the measurements and limits.
