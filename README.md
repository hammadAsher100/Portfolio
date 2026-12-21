# Muhammad Hammad Asher

[Portfolio](https://hammadasher100.github.io/Portfolio/) · [GitHub](https://github.com/hammadAsher100) · [LinkedIn](https://linkedin.com/in/hammad-asher-b08826329) · [Email](mailto:hammadasher2@gmail.com)

![Name screen above the ocean](og-preview.png)

The site runs on React, strict TypeScript and Vite. Scroll from the lunar horizon through the competition results, then surface through the portfolio. Open the menu to jump to any chapter. Ctrl or Cmd + K searches sections, skills and projects. Use Tab to reach controls, Escape to dismiss dialogs and the arrow buttons or a swipe to browse certificate collections.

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

Start at the top with reduced motion off. Drag the satellite or use its arrow keys. Scroll slowly through 52–323.83vh. At 900px viewport height that is 468–2914px down the page. The horizontal reach settles at roughly 798px. The arms draw in at 2621px. Continue through the splash to 5265px, then descend past the three awards. Reverse to scrub the same transition. Short screens and changing browser bars use measured positions from [useJourney](src/hooks/useJourney.ts).

Edit [poses.ts](src/config/poses.ts) and refresh the preview.

- `poses.neutral`, `reach`, `brace`, `drift` and `sink` are rest-space offsets in XYZ degrees. The right side mirrors yaw and roll. Change `body` for orientation, `Upperarm` and `Forearm` for reach, `Hand` for palms, and `Spine01`, `Spine02`, `Head`, `Thigh`, `Calf` or `Foot` for posture.
- `choreography.reach` and `brace` use approach fractions. `drift` uses entry fractions. `sink`, `struggleIn` and `struggleOut` use descent fractions. Each interval runs through `easing`.
- Adjust `roll`, `pitch`, `sway`, `breath`, `wrist`, `asymmetry` and `struggle` for movement. The four zoom values control framing. Keep the release and impact aligned if changing the camera or scale.

## Replace or rebuild the avatar

The site includes [the optimized GLB](models/runtime/Hammad_model.glb). No model processing is needed on a fresh checkout. The original local export at `models/Hammad_model.glb` is gitignored. From a checkout with that file, run

```sh
npm run model
npm test
npm run pages
```

The script retains mesh topology, rig and bind matrices. It encodes geometry with Meshopt and resizes the opaque color map to a 2048px JPEG. Preserve a backup before replacing either file. The supplied scan ends at the knees with the arms joined into the pockets. [garment.ts](src/lib/garment.ts) fits free sleeves, open hands, lower legs and shoes to this scan only. The hands follow wrist bones, with no finger articulation.

For a different self-contained GLB, set the source and runtime paths in [avatar.ts](src/config/avatar.ts). Use an uncompressed or Meshopt GLB with ordinary image textures. A Draco or KTX2 export requires additional decoders. Other textures such as alpha masks need a custom conversion. The loader fits a 1.75 m height before framing. Check its console report and adjust scale, rotation in radians or clip names. Only the matching joint layout uses these poses. Review the rig-specific assertions in [model.test.mjs](tests/model.test.mjs) for an intentional replacement. Missing or unreadable files use a procedural suit.

Only supply audio you intend to publish. Add it at `audio/ocean.mp3` and rebuild to enable the sound button. Playback starts off.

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

## Performance and accessibility

Local fonts, the sky and the model bytes load with the counter. The first interaction or a deep link activates the WebGL renderer. On smaller or slower devices, the renderer lowers resolution and particle counts and skips bloom. Reduced motion, forced colors and missing WebGL use ordinary HTML sections and native scrolling. See [ARCHITECTURE.md](ARCHITECTURE.md) for the full timeline, assumptions and fallback behavior.

This build measured 191,993 bytes of initial JavaScript gzip including the progress manager. The separate runtime GLB is 983,052 bytes. On the local Vite production preview before the final gallery fallback fix, Lighthouse 13.9.1 measured 95 desktop and 80 simulated mobile for performance and 100 for accessibility on both. Mobile largest contentful paint was 5.2 seconds. Load scores vary with GPU startup and machine load. Measure frame pacing during the fall and splash on the intended hardware separately.
