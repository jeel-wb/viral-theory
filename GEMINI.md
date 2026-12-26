# The Viral Theory | Developer handoff for Gemini

## First session

Work as the maintainer of this existing V15 website. Read this file and README.md, inspect the relevant source and run the baseline checks below. If the owner has supplied a change request, implement it in a separate branch or working copy and verify it. Otherwise report the baseline, risks and next decision, then wait for the first feature request. Never claim to have run tools you cannot access.

The enclosed files are the V15 snapshot. The owner previously used jeel-wb/viral-theory on main and https://viral-theory.onrender.com/. Compare the checkout with this snapshot before merging. V15 deployment and production email delivery are unverified. Preserve other developers’ edits. Keep credentials out of prompts, logs, Git and archives. Obtain owner approval before pushing, deploying, sending live mail or changing hosting.

## Current client decisions

- First visit plays a full-viewport cinematic intro, maximum eight seconds including the client logo. Keep desktop and portrait cuts, no audio or sound controls. Show the logo once. Preserve Skip intro, Escape, playback failure handling, reduced motion and direct-link bypass. The normal home screen fills the viewport without forcing browser fullscreen.
- The sequence moves from early cosmic expansion through multiple galaxies into the Milky Way, followed by the red and white 3D client identity. Use the original project assets. No borrowed YouTube footage or music. WMAP temperature samples inform the first scene. The flight and galaxy positions are artistic.
- Home and menu share public/lockup.svg. Desktop uses the wide overview. Compact screens use journey.ts for a featured world, arrows, swipe and overview. Tablet landscape places text and the planet side by side. Keep the focus indicator on the label, never a ring around a planet.
- Keep realistic local textures, warm sunlight, cool shadows, subtle stars, Saturn rings, asteroid belt and Earth’s Moon and satellite. Keep live 3D camera movement, accessible keyboard navigation and fallback imagery. Preserve the overview toggle on compact screens. Use system typography, space black #05070D, navy #0B1426, slate #1A2943, white #F4F7FA, gold #FFD397 and cyan #78DCEB. Reserve the client red for the identity.
- Menu opens #directory. Preserve #services, #offline, #digital, #about, #why, #contact and all existing object hashes. #why opens the Venus article. Keep browser Back, Escape, scroll, touch and drag behavior.
- Offline has Design & Print Media and Branding & Strategy. Digital has Social Media Marketing, Tech Development, Performance Marketing, SEO and Customised Solutions. Keep expandable descriptions, deliverables and contact links. Jupiter and Saturn open these categories. Keep both category buttons on Venus.
- Preserve the English copy in index.html, including process and closing content. The original content PDF is not bundled. Ask for it if exact source reconciliation is required. Do not invent claims, contact information or testimonials.

## Code map and editing risks

| Location | Responsibility |
| --- | --- |
| index.html, style.css | Semantic articles, form, menu, metadata, responsive layout and motion |
| intro.ts, public/intro-wide.mp4, public/intro-tall.mp4 | Entry, bypass, video selection and handoff |
| main.ts | Hash routing, focus, controls, lazy scene import and contact submission |
| scene.ts, space.ts | Live Three.js scene, GSAP camera motion, environments and projection |
| public/worlds, public/client.svg, public/mark.svg | Fallback imagery and brand artwork |
| worker.js, vite.config.js, wrangler.jsonc | Contact handler, local development adapter and Worker deployment |
| cinema/ | Blender projects, generation scripts and custom point rendering |
| qa.mjs, qa-intro.mjs, contact.test.js | Browser regression, intro and isolated contact checks |

Check article ordering before adding or moving sections. main.ts uses article indices for planet selection and accents. Trace imports before editing journey.ts or events.ts. Their presence alone does not establish active behavior. Keep one animation system, capped rendering cost, local assets and attribution in README.md.

## Run and verify

Use Node 24 with npm on Linux or macOS. On Windows use WSL for the POSIX build commands. From the extracted root run the following in terminal one.

```sh
npm ci
npm run build
node contact.test.js
npm run dev -- --port 5190 --strictPort
```

With Vite running, use terminal two in the same folder. Set CHROMIUM to your local Chromium executable if it differs from /usr/bin/chromium.

```sh
node qa-intro.mjs
npm test
```

For a manually verified release, check widths 360, 390, 430, 768, 1024, 1440 and 1920 px. Cover both orientations and use a real touch device when available. Check eight-second silent playback, logo framing, skip, reduced motion, menu, pause, fullscreen where available, Sun and all nine planets, camera return, both categories and all seven details, About, Why Us, contact errors, keyboard focus, Back and deep links. Force WebGL off and check fallback access. Inspect console and asset requests. Report any untested cases separately. Browser automation alone does not establish real-device performance.

Check each intro with ffprobe when changing media. Expect a single video stream, 190 frames at 24 fps and 8.000 seconds for V15. Preserve aspect ratio and check the logo against viewport cropping.

```sh
for file in public/intro-*.mp4
do
  ffprobe -v error -show_entries stream=codec_type,width,height,duration,nb_frames "$file"
done
```

## Delivery and deployment

- Render Static Site uses the repository root, build command `npm ci && npm run build` and publish directory `dist/client`. Node 24 is recommended. Verify the intended branch and domain first. Update canonical metadata and public/sitemap.xml if the domain changes.
- Critical deployment dependency — the frontend posts to the same-origin /api/contact. A static host alone cannot execute worker.js. Arrange a service or reverse proxy for this path, or deploy the Worker and assets together as documented in README.md. Check origin enforcement when changing routing. The local Vite middleware does not run on a static deployment.
- For local delivery only, copy .env.example to .env.local if the latter is absent. Set RESEND_API_KEY, CONTACT_FROM and CONTACT_TO server-side. Use a verified sender. Restart Vite after changes. Never use VITE_ for secrets. Preserve validation, spam checks, rate limiting and honest failure states. Mocked acceptance does not prove inbox delivery. Production rate limiting currently depends on the Worker isolate.
- The website needs no Blender installation for normal builds. For film edits open cinema/Universe.blend and cinema/Identity.blend. The universe point meshes use cinema/project.cpp and the identity uses Blender Cycles. Back up changes before running cinema/build.sh, which regenerates the scenes and MP4s from scripts. Update generator scripts to preserve edits across rebuilds. See README.md for dependencies, NASA data and licenses.
- For each change, provide a brief summary, changed files, tests actually run, remaining blockers and screenshots for visible work. Package source with lockfile, .env.example, documentation, required assets and updated animation sources. Exclude node_modules, dist, .git, credentials, private data and temporary files. Test ZIP extraction. Keep the previous working version available for rollback.

V15 keeps the ten planet mappings and silent intro. Maintain the new article routes and local assets documented under V15 cards in README.md. Preserve the source copy and keep summary toggles distinct from new-tab Expand links.
V17 replaces only the compact journey layout. Refer to README.md and compact.css for the featured planet, navigation and self-hosted fonts.
