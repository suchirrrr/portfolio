# Manual acceptance testing

Run `npm run dev` and open the printed URL in a browser. The owner requested no browser takeover for this phase, so these checks remain for manual review.

1. Confirm the world loads without console errors; view day, sunrise, sunset and night. At night, verify roads, the SV-01 and destination signs remain readable.
2. Drive a full road loop with W/A/S/D and arrows. Check acceleration, braking, reverse, handbrake, wheel steering and rotation, coastline/building collisions and R reset. Try losing browser focus while holding a driving key, then return.
3. Approach each of the nine map markers. Confirm the prompt names the correct destination and E opens its panel. Close with Escape, close button and backdrop. Confirm driving resumes in place. Try Fast Travel and Quick Access.
4. At Innovation Lab, Engineering Workshop and Arcade, confirm the project subsets. Quick Access Projects must show all seven projects, images and repository links.
5. Switch Clear, Cloudy, Light Rain and Fog. Check rain particles, water, visibility and transitions at Low, Medium, High and Auto quality.
6. Enable sound with a click, vary volume, mute, switch day/night/rain, drive and brake. Confirm silence while the page is inactive. Audio should never start before a gesture.
7. Test a narrow portrait screen and landscape screen. Drive with touch controls, reverse, steer, use the map, open/close panels and check that controls remain visible.
8. Test keyboard Tab order, focus visibility, panel focus trap, Escape and focus restoration, reduced motion, `?view=text`, and the no-WebGL path.
9. Check email, GitHub, LinkedIn and resume links. Confirm the Google Drive resume is current and publicly viewable. Review “Present” experience dates.
10. Test social previews after a deployment URL is known. The current SVG Open Graph image may need a raster alternative and an absolute URL for some platforms.
