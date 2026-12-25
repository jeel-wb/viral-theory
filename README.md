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

Both portrait and landscape use the earlier solar system view. Planet links open NASA facts. Open Menu for links to #offline (Design & Print Media, Branding & Strategy) and #digital (Social Media Marketing, Tech Development, Performance Marketing, SEO, Customised Solutions). Select each service to expand its PDF description and deliverables. About and Why Us use #about and #why. All contact buttons use #contact. The Sun retains the agency introduction.

The fallback thumbnails are Three.js renders using the credited Solar System Scope maps. The included alternate textures milky8.jpg, earth_clouds.jpg and ring.png come from 8k_stars_milky_way.jpg, 2k_earth_clouds.jpg and 2k_saturn_ring_alpha.png under the same CC BY 4.0 terms.

## Opening sequence

Home starts with a silent, inline 6.5-second H.264 render, followed by the client identity and the live solar system. The opening can be skipped with the on-screen button or Escape. Reduced motion and direct links go straight to the requested view. A blocked video falls through to the logo. The static header and menu use SVG artwork redrawn from the supplied client logo.

The intro is an original rendering of Earth, Saturn and the Moon. No YouTube footage or audio is embedded. The landscape and portrait cameras are rendered separately, at 1920×1080 and 900×1600. The C++ renderer uses the credited CC BY 4.0 maps for day, clouds, rings, Moon, Saturn and stars. The 8K Milky Way is used where supported. The additional spiral galaxies are artistic procedural star clusters.

Rebuild the optional videos on Linux with g++, FFmpeg with libx264, Python 3 and Pillow via `bash cinema/render.sh`. The MP4s are already included for regular deployments. To verify the intro locally run `node qa-intro.mjs` with Vite on port 5190, then `npm test` for reduced-motion navigation.
