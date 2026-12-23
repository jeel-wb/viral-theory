# The Viral Theory

Use Node 24 and npm on Linux or macOS. Run `npm ci`, copy `.env.example` to `.env.local` and run `npm run dev`. Open http://localhost:5173. No credentials are needed to explore. For delivery, set RESEND_API_KEY, CONTACT_FROM (a verified Resend sender) and CONTACT_TO (the receiving mailbox) on the server. Restart after changing local secrets. Mail acceptance means the provider returned a message ID. Delivery to an inbox is not guaranteed. The rate limit is per Worker isolate. Add edge rate limiting before high traffic.

## Deployment

Run `npm run build`. Deploy dist/client with dist/server/index.js as a module Worker and an ASSETS binding. For a separate Cloudflare account use `npx wrangler@4 login`, then `npx wrangler@4 deploy` and `npx wrangler@4 secret put NAME` once for each of the three variable names above. Replace the canonical URL in index.html and public/sitemap.xml with your production origin before building for another domain. For ChatGPT Sites use the private site project in .openai/hosting.json and set these server variables there. The raw client folder alone cannot deliver email. Never commit secret files.

## Verification

Run `node contact.test.js` for isolated HTTP tests. Start Vite with `npm run dev -- --port 5190`, then run `npm test` in another terminal with CHROMIUM set to the path to a Chromium binary (default /usr/bin/chromium). Screenshots go to qa/. The fallback test deliberately removes WebGL support. Use the directory for keyboard access or if a moving target leaves the frame. Escape returns to space. Drag the background to orbit.

## Rights and content

The 2K JPEG maps are from Solar System Scope, https://www.solarsystemscope.com/textures/ under CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Original download names are 2k_ followed by the local filename. The live renderer adds lighting, relief and atmosphere. Pluto, halo, dust, logo, rings and particles are original procedural artwork. Planet sizes, orbits and Pluto's surface are artistic. The supplied MP4 was a visual reference only. Copy comes from the supplied PDF. The footer omits unprovided email, phone and social destinations. System typography. Three.js MIT, GSAP under its standard license at https://gsap.com/standard-license/.

## Camera controls and orbital details

Wheel, swipe vertically or use Up and Down to move through the solar system. Home resets the scroll distance. Drag sideways to orbit. The sky uses Solar System Scope’s 2k_stars_milky_way.jpg and the Moon uses 2k_moon.jpg under the same CC BY 4.0 license above. Asteroid relief reuses lunar imagery. The satellite is an original model. The satellite and lunar orbits use illustrative scales and speeds.

## Object facts
The ten optional facts panels use the object radius values from NASA Eyes on the Solar System (https://eyes.nasa.gov/apps/solar-system/#/home). These are model parameters, which can differ from mean radii. Orbital periods are rounded from the NASA/JPL Solar System Dynamics sidereal periods at https://ssd.jpl.nasa.gov/planets/phys_par.html. Mercury and Venus use 365.25 days per year. The site's interactive scene keeps its artistic scale and timing.

## Render and the cinematic layout

Render builds the main branch from the repository root using `npm ci && npm run build` and publishes `dist/client`. The canonical host is https://viral-theory.onrender.com/. A static deployment needs a separately hosted /api/contact endpoint for live mail. The form keeps typed values and reports failure if no delivery endpoint is available.

The desktop overview uses spaced orbital labels. Portrait screens and narrow windows open on Earth. Swipe vertically or horizontally, scroll, use the arrow keys or press the previous and next buttons. The overview grid includes the Sun and nine worlds. Enter opens the focused destination. Escape closes it. Motion can be paused, including for reduced-motion users. On WebGL failure the site displays locally rendered planet thumbnails.

Solar System Scope CC BY 4.0 additions at https://www.solarsystemscope.com/textures/ are 8k_stars_milky_way.jpg (milky8.jpg), 2k_earth_clouds.jpg (earth_clouds.jpg) and 2k_saturn_ring_alpha.png (ring.png). The sky is tone mapped at runtime. The smaller panorama is used when the GPU cannot load the 8K map. The thumbnails in public/worlds are Three.js renders from these and the other credited maps. Galaxy spirals, star placement, asterism, meteors and collision effects are illustrative. The star field is not a celestial chart.

Run `node qa/visual.mjs` with the local server on port 5190 for viewport captures. Linux tests default to /usr/bin/chromium. The headless tests use software WebGL. Avoid real delivery credentials while running the contact failure test.
