# Immersive portfolio

## Audit and decisions

The baseline is Git commit 3d00c416e4844db0307cd44a7ef700b4ab95755d. It has a single static document, handwritten CSS, imperative script, Formspree POST, a PDF, images and certificates. No package manager or bundler was configured. GitHub Pages serves main at /Portfolio/ according to the existing README. Keep relative paths, fragment navigation, metadata, 404, robots and sitemap.

- Adopt Vite and npm for strict TypeScript, GLSL imports, locally hosted fonts and splitting the scene away from first paint.
- Adopt React for the requested declarative Fiber scene, shared typed records and native dialog lifecycle.
- Retain static hosting and plain CSS. Check in the production entry and hashed chunks so merging into main works without changing Pages settings or requiring a server. No physics engine is needed for a reversible trajectory.

## Structure and data flow

- src/data owns portfolio records extracted from the original HTML and script. Compare against a frozen independent inventory including file digests. Preserve record order, wording and section numbers. The requested cinematic sequence takes precedence over the old order of sections. Put the old extended introduction and About after the dive, adjacent to the ascent, to keep the name screen quiet.
- src/components owns the preloader, navigation, name, editorial sections, gallery, timeline, certificate rails, skills, contact and dialogs. Text and links live in HTML. Keep command search, filters, PDF and form actions.
- src/hooks maps measured DOM offsets into normalized motion. Lenis handles wheel input, ScrollTrigger drives reveals. src/config holds timing and avatar settings. src/lib holds loader and math helpers.
- src/scenes mounts one lazy fixed Canvas. Camera → full-screen environment shader, lights, Avatar (normalized GLB or procedural articulated figure), instanced spray, bubbles and drifting particles, optional postprocessing. src/shaders contains GLSL. GPU animation samples elapsed time for idle motion and scroll for reversible events. Display progress uses real loading-manager events. No network requests to missing optional files.

## Scroll map

Percentages are local to each measured chapter so that reflow, search and device rotation do not change the story.

| Chapter | Travel | Direction |
| --- | --- | --- |
| Opening | 0% | Name, roles, sky, ocean |
| Fall | 0–75% | Name leaves, character falls, camera follows |
| Fall | 75–100% | Impact, spray, lens and submersion |
| Achievements | 0–90% | Three reading zones, slow descent into darkness |
| Achievements | 90–100% | Dissolve |
| Ascent | 0–100% | Extended profile, projects, education, certificate rails, skills and stack, contact at the light |

## Budgets and risks

Target 60 fps, desktop/mobile Lighthouse performance 85/70, initial JS under 300 KB gzip excluding lazy 3D, GLB under 5 MB. Adapt DPR and particle density, limit post effects on mobile. Reduced motion and missing WebGL get static HTML over a still, with native scrolling. Asset failure must release the loader. Default sound is off. GLB facing is ambiguous without named bones or metadata, so prefer glTF conventions and a manual rotation offset. An unrigged model gets whole-body motion and shader displacement. Inspect actual clips, scale and mesh density when supplied. Only exercise Formspree with a mock during tests.

## Needs from me

No blocking installs. Node 24 with npm is available. Run npm ci and npx playwright install chromium on another checkout. Fonts and libraries install locally. Supply models/avatar.glb when available and optionally audio/ocean.mp3 for sound. No other assets, plugins or credentials are needed.
