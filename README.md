# A mind in progress — Susan Liu

A responsive personal website prototype with an experimental Three.js opening. Native browser scrolling drives one continuous museum journey through an architectural head and five rooms. Static files are authored directly in `dist/` and can be served by any static web host.

## Current spatial skeleton

One persistent Three.js 0.186.0 scene and one native-scroll render loop now carry the entire journey: floor sculpture → delayed emoji → architectural head → Systems Lab → Learning Studio → Craft Atelier → Pattern Observatory → Library of Meaning → gallery reveal → Commons. Vite is only a development server. No framework migration, wheel interception, Lenis, GSAP, or second camera controller was introduced.

The approved rolled-back museum, five rooms, head reveal, side name card and Commons remain the foundation. The opening geometry, assembly/lift timing and opening camera are unchanged in this revision.

Scroll owns the journey; drag changes only the visitor's viewing direction. Free-look becomes available after movement settles at a room resting point. Horizontal freedom grows from ±24° in Systems to ±36° in the Library; vertical freedom grows from ±9° to ±14°. Resuming scroll smoothly recentres the view. The camera never walks, rolls, or orbits. On mobile, a predominantly horizontal drag can look, while vertical gestures and pinch zoom stay native. Pointer hover no longer moves the interior camera. Keyboard users can focus the canvas, use left/right arrows and Shift+up/down, Escape to recenter, and Enter to inspect a centred object; Tab also reaches the existing notes drawer.

Systems → Learning now follows a direct, enclosed stair with real shallow treads. Its travelling point runs along the stair edge; the slide becomes visible ahead. The transition uses 30% less scroll distance, with the recovered interval going to Learning's resting/transformation moment. Existing room beliefs have compact line breaks and positions checked from the actual camera, with a portrait adjustment for Learning and an early mobile glance toward Input.

After Learning the information point becomes a short trace. The window is on the existing stair between the Observatory and Library, with physical incisions through the room wall and head shell, neutral daylight, and one brief bird crossing. The trace quietly ends at the sill. The bird is a single real-time pass, never a loop; reduced motion omits it. The Library has a propped reading note and stationary objects, without a floating-page event or moving guide. The Observatory's extra orb and hover wobble are removed.

Existing sculptural objects share occlusion-aware hit testing and a slight material response, opening the existing placeholder notes. No projects or philosophical content have been added. Controls, camera calculation and all animation updates use the same render loop. There are no new runtime dependencies.

Run `npm ci` then `npm run dev`. The authored static `dist/` deploys without a build. Three.js and its FontLoader are local, with their license. `node scripts/make-review.mjs` produces a self-contained HTML preview in `review/`. Open it in a WebGL-enabled browser without a server.

- `dist/spatial/timeline.js`: camera route, room landmarks, opening phases and token timing.
- `dist/spatial/world.js`: existing museum and primary rooms, single renderer and scroll driver.
- `dist/spatial/typography.js`: fragmented extrusions, assembly morph, whole-sentence lift and a sculpted smile.
- `dist/spatial/visitor-camera.js`: shared visitor camera calculation, portrait framing and bounded orientation offset.
- `dist/spatial/look-around.js`: room resting zones, drag intent, keyboard input and scroll recentering.
- `dist/spatial/discoveries.js`: existing exhibit hit testing, occlusion and subtle material response.
- `dist/spatial/window.js`: physical window incision, neutral daylight and the single bird pass.
- `dist/spatial/primitives.js`: room shells, open thresholds, materials, labels and passage construction.
- `dist/spatial/later-rooms.js`: three blockout rooms and their connecting architecture.
- `dist/spatial/spatial.css`: viewport, responsive controls, reduced motion and Commons handover.

Rendering sleeps when still. Default wall-label textures are 1024 px; mobile lowers pixel ratio and the main shadow map. Static later-room blockouts do not all cast real-time shadows. Reduced motion selects fixed viewpoints. A WebGL failure restores the existing accessible garden. The original HTML narrative, exhibit content and native dialogs remain intact.

## Rollback

All five earlier archive-backed Sites versions are retained. Rollback means redeploying a saved version, with no source rebuild or history reset.

- **Immediate rollback target — approved rolled-back rooms with retained opening, version 5:** `appgprj_6aa2d8e0ed008191a7abc559a3c5b46f~appgver_b2152456b9488191b7a7f02385a0dcee`; source `cdf02d0515b50e2166261008cb8b9c97bf20d57b`.
- Previous polish, version 4: `appgprj_6aa2d8e0ed008191a7abc559a3c5b46f~appgver_f7f56d2549308191bb5ef1b33b9d0d47`; source `c9d0c89230fc1b55a8e42b1cab39a7a049401ea3`.
- Approved spatial skeleton and preferred room tone, version 3: `appgprj_6aa2d8e0ed008191a7abc559a3c5b46f~appgver_04101a45af64819192bbf60d999899cf`; source `6d13a2345ec07f4c19f8bc13eb6c3d473ab34e27`.
- Previous live experiment, version 2: `appgprj_6aa2d8e0ed008191a7abc559a3c5b46f~appgver_61ed64f53c5881919e2485679bae7dbc`; source `d91fe3cb6b3355e3d6a972657fd15d1dc623e7d5`.
- Original garden, version 1: `appgprj_6aa2d8e0ed008191a7abc559a3c5b46f~appgver_e02a6e0ded5081919a74342d633e669a`; source `90486840ca2a46609d787fca1d342257c219e5cc`.

## Structure

- `dist/index.html`: semantic narrative, environmental objects and accessible native dialog shells.
- `dist/styles.css`: shared visual grammar, room compositions, scroll transforms, responsive and reduced-motion layouts.
- `dist/app.js`: native-scroll coordination, room navigation, exhibit drawers, keyboard handling and interactive experiments.
- `dist/choreography.js`: pure animation and qubit calculations.
- `dist/content.js`: room metadata, palettes and editable exhibit content.
- `dist/assets/`: optimised original artwork and a typographic favicon.

## Replacing the placeholders

Change the exhibit entries in `content.js`, keeping their IDs aligned with each object's `data-exhibit` attribute. The drawer and animation system are independent of the copy. Main narrative headlines live in their semantic sections in `index.html`. Each room uses the same scene shell; generated artwork can later be replaced by a real-time scene without changing the scroll driver.

The name card's LinkedIn, CV and email controls explicitly show that these destinations have not been added. The conversation surface allows visitors to copy a thought locally; it does not transmit, persist or claim to receive submissions. Add actual contact destinations before using the site to collect inquiries. No analytics, cookies, authentication or external data services are used by the application.

## Interaction notes

- The opening animates automatically. Navigation and identity stay discreet.
- All navigation uses native scrolling and real anchor destinations. No wheel interception or vertical touch cancellation; horizontal pointer capture is reserved for intentional room look-around.
- Keyboard focus brings an environmental object into its room. Native dialogs supply focus containment and Escape-to-close behaviour.
- Reduced-motion preferences remove spatial transforms, reveal the unfolded learning model directly and retain the full content and controls.
- Short screens use unpinned scenes that can be scrolled normally.
- The qubit model covers pure states along a single meridian with phase fixed; the accounting model is an illustrative balance equation.
- The observatory uses deterministic synthetic data. It is not a market feed or forecasting system.

## Artwork

Three original standalone artworks were generated with the built-in image-generation tool: a pale alabaster/glass head containing architectural terraces; tailoring paper, wool and thread; and a warm library alcove. They are delivered as WebP assets. All diagrams are functional SVG, CSS or Canvas.

## Validation

`npm run check` checks syntax. `node scripts/make-review.mjs` resolves all modules into the standalone review. `node scripts/check-spatial.mjs` checks 4,000 continuous camera segments, seven thresholds, physical glyph fragments, delayed geometric smile, human-gate pause and shared world coordinates. The blockout remains approximately 77,400 triangles.

`node scripts/check-opening.mjs` projects the actual morphed opening geometry at six stages and four viewport sizes, including floor contact and the settled smile. The timing check verifies that assembly and lift overlap, the sentence continues moving as one object after assembly, and the smile arrives after a readable hold. The greeting geometry and timing remain unchanged from the approved rollback. Room resting poses and framing are refined independently.

`node scripts/check-look-around.mjs` exercises all five room controls, drag bounds, scroll recentering, native vertical touch/keys, drag-versus-click, camera position/roll, reduced-motion bird handling and the end of the thought route. `node scripts/check-room-views.mjs` projects the major beliefs at four desktop/portrait sizes, checks visible size and bounds, raycasts foreground obstructions, and checks that the bird is visible through the actual window incisions.

The available managed browser has WebGL disabled. Automated controls, real scene projections and CPU framing images were reviewed; these are not real-time GPU screenshots. Lighting, perceived motion and real-device frame rate still benefit from review in a WebGL-enabled browser. The accessible garden remains the fallback.
