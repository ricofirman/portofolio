# Rico Portfolio — Design system

## Intent

Personal portfolio for a robotics / AI / web builder. Visual personality comes from large type, an asymmetric 3D hero, vivid lime, and restrained technical annotations. Professional history is grounded in the CV; visuals are explicitly illustrative.

## Tokens

- Background `#151715`; surface `#1c1f1b`; text `#f0f0e7`; muted `#a5aaa0`.
- Accent `#c1f66b`, on-accent `#18230d`; divider `#363b32`.
- Archivo headings; Space Grotesk body; Courier New metadata; Georgia italic for expressive emphasis.
- Container max 1440px. Desktop gutters 56px, tablet 36px, phone 20px.
- Section spacing 110px desktop, 76px tablet, 60px phone. Hairline rules, minimal radii.

## Layout and interaction

Header → hero → discipline strip → selected repositories → professional background → toolkit → email contact. Native anchors preserve deep links and browser navigation. Phone menu is a disclosure, not a modal. The primary action is exploring work; final action is an email link. No invented form backend or project statistics.

## Motion

Anime.js entrance staggering and intersection reveals. Three.js procedural metal/lime geometry rotates slowly and follows desktop pointer without capturing scrolling. Three selectable shapes; GLB replacement configured separately. CSS sculptures provide a no-WebGL / CDN-failure fallback. All continuous motion can be paused; OS reduced-motion takes priority. Render pauses when hidden/offscreen.

## Constraints

Readable static-first content, keyboard controls, 44px interactive targets, responsive 375px and above, zero build dependencies. No fake screenshots, unverified achievements, copied Anime.js assets, or home-address publication.
