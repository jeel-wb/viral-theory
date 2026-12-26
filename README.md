# The Viral Theory

Use Node 24 and npm on Linux or macOS. Run `npm ci`, copy `.env.example` to `.env.local` and run `npm run dev`. Open http://localhost:5173. No credentials are needed to explore. For delivery, set RESEND_API_KEY, CONTACT_FROM (a verified Resend sender) and CONTACT_TO (the receiving mailbox) on the server. Restart after changing local secrets. Mail acceptance means the provider returned a message ID. Delivery to an inbox is not guaranteed. The rate limit is per Worker isolate. Add edge rate limiting before high traffic.

## Deployment

Run `npm run build`. Deploy dist/client with dist/server/index.js as a module Worker and an ASSETS binding. For a separate Cloudflare account use `npx wrangler@4 login`, then `npx wrangler@4 deploy` and `npx wrangler@4 secret put NAME` once for each of the three variable names above. Replace the canonical URL in index.html and public/sitemap.xml with your production origin before building for another domain. For ChatGPT Sites use the private site project in .openai/hosting.json and set these server variables there. The raw client folder alone cannot deliver email. Never commit secret files.

## Verification

Run `node contact.test.js` for isolated HTTP tests. Start Vite with `npm run dev -- --port 5190`, then run `npm test` in another terminal with CHROMIUM set to the path to a Chromium binary (default /usr/bin/chromium). Screenshots go to evidence/. The fallback test deliberately removes WebGL support. Use the directory for keyboard access or if a moving target leaves the frame. Escape returns to space. Drag the background to orbit.

## Rights and content

The 2K JPEG maps are from Solar System Scope, https://www.solarsystemscope.com/textures/ under CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Original download names are 2k_ followed by the local filename. The live renderer adds lighting, relief and atmosphere. Pluto, halo, dust, logo, rings and particles are original procedural artwork. Planet sizes, orbits and Pluto's surface are artistic. The supplied MP4 was a visual reference only. Copy comes from the supplied PDF. The footer omits unprovided email, phone and social destinations. System typography. Three.js MIT, GSAP under its standard license at https://gsap.com/standard-license/.

## Camera controls and orbital details

Wheel, swipe vertically or use Up and Down to move through the solar system. Home resets the scroll distance. Drag sideways to orbit. The sky uses Solar System Scope’s 2k_stars_milky_way.jpg and the Moon uses 2k_moon.jpg under the same CC BY 4.0 license above. Asteroid relief reuses lunar imagery. The satellite is an original model. The satellite and lunar orbits use illustrative scales and speeds.

## Object facts
The ten optional facts panels use the object radius values from NASA Eyes on the Solar System (https://eyes.nasa.gov/apps/solar-system/#/home). These are model parameters, which can differ from mean radii. Orbital periods are rounded from the NASA/JPL Solar System Dynamics sidereal periods at https://ssd.jpl.nasa.gov/planets/phys_par.html. Mercury and Venus use 365.25 days per year. The site's interactive scene keeps its artistic scale and timing.

## Render and the cinematic layout

Render builds the main branch from the repository root using `npm ci && npm run build` and publishes `dist/client`. The canonical host is https://viral-theory.onrender.com/. A static deployment needs a separately hosted /api/contact endpoint for live mail. The form keeps typed values and reports failure if no delivery endpoint is available.

V15 maps Sun to About Us, Mercury to Services overview, Venus to Why Us with two category buttons, Earth to Contact, Mars to Process, Jupiter to Offline, Saturn to Digital, Uranus to Customised Solutions, Neptune to Branding and Pluto to the brand introduction. Each card retains expandable planet facts. Both world and section hashes work. For route and layout checks run node verify.mjs alongside the Vite server on port 5190.

The fallback thumbnails are Three.js renders using the credited Solar System Scope maps. The included alternate textures milky8.jpg, earth_clouds.jpg and ring.png come from 8k_stars_milky_way.jpg, 2k_earth_clouds.jpg and 2k_saturn_ring_alpha.png under the same CC BY 4.0 terms.

## Opening sequence

The intro runs for 190 frames at 24 fps. It fills the viewport with a 1920×1080 or 1080×1920 video and includes the logo once. Escape or Skip intro enters the site immediately. Direct links and reduced motion bypass the movie.

### Science and art direction

NASA describes cosmic expansion about 13.8 billion years ago, the release of the cosmic microwave background roughly 380,000 years later, and the subsequent formation of stars and galaxies. See https://science.nasa.gov/universe/overview/ . The movie compresses these epochs into eight seconds. Its light pulse and travel through the galaxies are artistic choices. The Big Bang has no known external camera view.

The opening plasma mesh uses 262,144 temperature samples from face 0 of NASA’s nine-year WMAP ILC map, HEALPix NESTED, NSIDE 512. Temperature differences drive false color and exaggerated depth. Credit NASA / WMAP Science Team, via the Legacy Archive for Microwave Background Data Analysis (LAMBDA), NASA Goddard Space Flight Center.
https://lambda.gsfc.nasa.gov/data/map/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits
The spiral galaxies and Milky Way are procedural models. They do not represent measured galaxy positions.

### Blender source

Universe.blend contains animated Blender point meshes, custom Radiance attributes and the camera path. The point clouds use a custom C++ projection and bloom pass, so use the script below for final output. Identity.blend contains the beveled client emblem, extruded type, moving studio lights and Cycles render settings.

To rebuild from the website root run `bash cinema/build.sh` on Linux with Blender 4.3.2, DejaVu Sans Bold, curl, g++ and FFmpeg with libx264. This downloads the NASA FITS data, rebuilds both Blender scenes from Python, exports the evaluated mesh data and camera matrices, renders the mark in Cycles and composites both movies without audio. The website build uses the included MP4s directly.

For browser checks run `npm run dev -- --port 5190` then `node qa-intro.mjs` in a second terminal with Chromium installed.


Planet details isolate one rotating sphere at the lower-left corner. Its center lies at the corner so one quadrant remains visible. Reduced motion and Pause stop the rotation. Run node corner.mjs with Vite on port 5190 for regression screenshots.

## V15 cards

Open #about or #digital. Expand links open a new browser tab with a deep link such as #about/read, #digital/social or #contact/facts. On service cards, use the plus control to open a summary in place. The body copy stays in index.html. cards.ts binds it to the Blender illustrations and cards.css controls the presentation. Run node qa-cards.mjs with Vite on port 5190.

The site package includes eight WebP stills in public/studio. To recreate them from the full source ZIP run `mkdir -p public/studio && blender -b -t 2 --python cinema/studio.py` from the root on Linux with Blender 4.3 and DejaVu Sans Bold. These are illustrative studio renders, not photographs of clients or performance results.

Design review used [Unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky, revision 7b01aa9, CC BY 4.0. The existing space layout and the reference's glass and italic typography take priority. The new controls use self-hosted Font Awesome Free 6.7.2 SVGs by Fonticons, Inc. under CC BY 4.0. See public/icons/Font-Awesome-LICENSE.txt. No paid icons or credentials are bundled.

V16: Expand opens the complete section in a full-window tab. Every offer and the planet facts start open. Service-specific links scroll to the selected offer. Run node qa-expand.mjs with Vite on port 5190.

## Compact screens (V17)

The compact journey uses the supplied space-planet.html as a layout reference with local planet previews, live Three.js horizons and the existing brand copy. Swipe or select either side planet to change worlds. The central button and horizon open the associated section. Solar system overview returns to the map. Menu, Pause, fullscreen where available and the separate expanded pages remain available. Desktop with a mouse keeps the overview.

Prata and Hanken Grotesk are self-hosted Latin subsets from Fontsource. See public/fonts for the SIL Open Font Licenses. Run node qa-compact.mjs and node qa-spacing.mjs with Vite on port 5317. The spacing check isolates the compact UI from WebGL.
