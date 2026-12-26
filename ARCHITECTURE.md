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
- src/scenes mounts a fixed Fiber Canvas after the capability check. Avatar updates bones and follows the camera before the actor scene renders into a transparent framebuffer. The ocean shader samples that texture for the silhouette, rippled reflection and underwater refraction. A second transparent pass draws the impact sheet and instanced spray, followed by optional bloom. src/shaders owns the GLSL. GPU animation samples elapsed time for idle motion and scroll for reversible events.

## Scroll map

Percentages are local to each measured chapter so that reflow, search and device rotation do not change the story.

| Chapter | Travel | Direction |
| --- | --- | --- |
| Opening | 0% | A suspended figure beside the name, roles and shortcuts |
| Approach | 0–72% | Roll from the diagonal into a horizontal reach as the project appears |
| Approach | 72–73% | Hold the reach |
| Approach | 73–100% | Brace and settle the free arm |
| Entry | 0–16% | Surface impact, crown, reflected and refracted silhouette |
| Entry | 16–52% | The camera crosses the waterline through the spray |
| Entry | 52–100% | Bubbles rise as the camera follows the sinking figure |
| Achievements | 0–81% | Three reading zones, controlled turn toward upright, bubble plume |
| Achievements | 81–95.5% | Noise dissolve into rising bubbles |
| Achievements | 95.5–100% | Quiet water before the iris opens |
| Portal | 135vh | Ripple and light reveal the ice city |
| Ascent | 0–100% | Extended profile, projects, education, certificate rails, skills and stack, contact at the light |

The approach starts at the top of the document. Entry ends at the measured top of #achievements minus 55% of the viewport height. The first 56% of this span is airborne. With a 100svh cover and 335svh spacer, impact occurs at 212.8vh and entry ends at 380vh when svh and vh agree. Use the measured offsets on short screens and devices with changing browser bars. Descent ends 1.85 viewports above #about. The iris ends when #about reaches the viewport midpoint. The midpoint then interpolates between seven measured locations. The camera travels seven world units per location, so scrolling long sections slows the camera.

## Supplied scan and motion

The local source is models/Hammad_model.glb (13,046,424 bytes). The original uses KHR_materials_specular and a 4096-square PNG. It has no geometry codec, clips or finger bones. The reference views confirmed Y up, +Z facing and one normalized unit of height. The bottom plane cuts through both knees. The sleeves merge into the hoodie pockets. A foot joint in the rig does not guarantee a visible foot.

The model script runs tools/blender/fit.py in a temporary directory. It exports the corrected mesh and writes two separate Meshopt GLBs using the scan’s existing color map encoded as 4096 and 2048 square JPEGs. Both retain the original 17,579-triangle skinned mesh and 41 joints. The exports also contain reusable Blender meshes for the missing surfaces. Their triangles are additional to the scan. The runtime loader uses Meshopt alone, disables skinned frustum culling and owns the skeleton, geometry, image and material lifetimes. The authored scale target is 1.75 m before cinematic framing.

Only the matching scan gets the corrective fit in src/lib/garment.ts. Blender transfers fused sleeve weights to the torso, smooths adjacent weights near shoulders and hips, and tapers the cut legs beneath a continuous pair of trousers. tools/blender/tailor.py generates a single side of the clothing, shoes and hand. The runtime mirrors it, binds two-joint sleeves and trousers, and attaches the remaining surfaces to existing joints. This is an approximation. A full-body scan with separated arms would remove the need for these surfaces. Each hand has four additional digit pivots for slow opening and curling. The original skeleton stays intact.

src/config/poses.ts stores rest-space XYZ degrees and timing. src/lib/poseRig.ts converts to the bind frame once and slerps from stored quaternions on every sample. Scrubbing restores the same base pose without integration history. A closed-form damped response bounds the base rotation during entry and descent against authored scroll seconds. Rapid seeking traverses that same curve faster. Small breathing, hand and cloth motions use time so a paused pose still moves. src/lib/entry.ts computes height and camera drag. tools/blender/splash.py authors the contact mesh, impulse and breakup shape keys. The vertex shader interpolates the two relative targets on a quadratic trajectory. Surface normals sample the environment for reflection and refraction. Analytic droplets and the waterline share entry progress. This art-directed approximation avoids the download and history dependence of a fluid simulation.

## Budgets and risks

Target 60 fps, desktop/mobile Lighthouse performance 85/70, initial JS under 300 KB gzip excluding lazy 3D, GLB under 5 MB. Adapt DPR and particle density, limit post effects on mobile. Reduced motion and missing WebGL get static HTML over a still, with native scrolling. Asset failure must release the loader. Default sound is off. GLB facing is ambiguous without named bones or metadata, so prefer glTF conventions and a manual rotation offset. An unrigged model gets whole-body motion and shader displacement. Recheck facing and joints after replacing the scan. Only exercise Formspree with a mock during tests.

## Needs from me

No blocking installs. Node 24 with npm is available. Run npm ci and npx playwright install chromium on another checkout. Fonts and libraries install locally. The optimized avatar is tracked. Optionally supply audio/ocean.mp3 for sound. No other assets, plugins or credentials are needed.

## Implementation notes

The WebGL 2 capability check runs in an inline worker where OffscreenCanvas is available. Browsers without worker support use a short-lived canvas on the main thread. The loader and capability check run concurrently. An initial gesture restores normal layout before Lenis and ScrollTrigger measure the document. Desktop starts drawing the figure before the first interaction. Compact devices wait for input or a fragment link.

The name screen uses a 182.84 KB WebP environment texture, local Space Grotesk and IBM Plex Mono. The transparent opening pose sits over the ocean until the first live frame. The static site keeps the same pose with reduced motion or unavailable WebGL. Desktop counts the sky, fonts and model through Three’s loading manager and drei. Up to 900 CSS pixels, native image decoding and two font promises drive the counter directly. The 45 KB WebP is a 1152px responsive encoding of the same ocean. Compact views defer Three, the capability probe and the GLB until input or deep linking. The renderer reuses the encoded bytes. Canyon and cavern textures load with the renderer. The browser can skip layout of offscreen chapters until navigation starts. The loader releases to the static version on failure or a 14-second timeout.

The descent and ascent share the same camera and viewport. The backdrop is a shader with an ocean texture above the surface and analytic shafts and caustics below. The high tier uses up to 2× DPR, MSAA, bloom, ACES and a half-resolution depth-of-field effect in the city. Lower tiers use fewer particles and direct color output without the composer. The foreground spires share an instanced mesh. Cursor light, refraction and fog blend this geometry into an original generated backdrop. The distant city is a parallax image. The gallery creates one additional hover renderer on fine-pointer devices in range of the projects. The project index and the orbital skills navigator use native fragment links and an IntersectionObserver. The crystal and timeline markers use CSS transforms. The certificate rails use native scroll snap with pointer capture for desktop dragging. The original dark/light switch was retired for the requested ocean palette. The rotating roles are visible together in the extended profile. Technical controls and the title animation use the new visual language.

The checked-in Pages entry is generated from the metadata shell. The integration tests use a production preview mounted at the project prefix. CI validates locally built output without a deployment token. The original asset files remain at the root so older direct links continue to resolve.
