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

## Use a personal avatar

1. Put a self-contained glTF 2.0 binary in `models/avatar.glb`. Vite also accepts a single differently named GLB in that directory. The configured path takes priority.
2. Check the Vite terminal for the selected file and byte count. The browser console reports triangles, textures, bones, clip names, source bounds, scale and rotation. Missing files leave the procedural suit active. A decoding failure also falls back to the suit.
3. Adjust [avatar.ts](src/config/avatar.ts) for another path, scale multiplier, XYZ rotation offsets in radians or exact fall and sink clip names. The loader centers the model and fits its height to two scene units, corrects a dominant Z axis and looks for named left and right arm bones to infer facing. Symmetric or unusual exports may need a manual offset. Without bones the avatar moves as one object with shader displacement.
4. Check the fall, splash, underwater pose and dissolve in both directions. Rebuild the Pages files after changing the model. Local Draco and KTX2 decoder files are copied when a GLB exists. Meshopt decoding ships with the loader.

For a file over 5 MB, keep the original outside the site and write an optimized copy. The optional CLI can inspect and compress the export.

```sh
npx --yes @gltf-transform/cli inspect ../avatar-original.glb
npx --yes @gltf-transform/cli optimize ../avatar-original.glb models/avatar.glb --compress meshopt --texture-compress webp
```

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

`npm run build` creates an isolated `dist/` preview. **Run `npm run pages` before committing site changes.** It builds the same preview, refreshes the generated root `index.html` and `site/` assets, copies optional decoders and checks the entry budget. Commit these generated files with their sources and any supplied assets. GitHub Pages can continue serving the root of `main` under `/Portfolio/`. The [CI workflow](.github/workflows/ci.yml) validates the project on pushes and pull requests. It does not publish.

The Playwright suite serves the build under `/Portfolio/`. It exercises WebGL, reduced motion, no WebGL, mobile overflow, search, filters, certificates, dialogs, keyboard controls and a mocked form submission.

## Performance and accessibility

The still cover and embedded fonts can load before the 3D renderer starts. With the procedural avatar, the first wheel, touch, keyboard, click or scroll input activates Fiber. A supplied model starts earlier so its textures can load with the preloader. Adaptive rendering reduces DPR and the number of instanced particles and disables bloom on smaller or slower devices. Reduced motion, forced colors and missing WebGL use ordinary HTML sections with a still cover. See [ARCHITECTURE.md](ARCHITECTURE.md) for the scene and scroll timeline.

On the local production preview with the procedural avatar, initial JS including the loading manager measured 188,626 bytes gzip. Lighthouse 13.9.1 measured 98 desktop and 82 simulated mobile for performance, with accessibility at 100 for both. These scores cover the initial page load. Check frame pacing separately on real hardware and repeat measurements after adding a GLB.
