"use strict";
// While a secondary scene loads, keep a static sky even in reduced motion.
let drawHorizon, waitingForHorizon = false;
function horizon(g, kind, w, h, t, seed) {
  if (drawHorizon) return drawHorizon(g, kind, w, h, t, seed);
  g.fillStyle = "#101543";
  g.fillRect(0, 0, w, h);
  if (waitingForHorizon) return;
  waitingForHorizon = true;
  loadOptional("/v3/horizon-scenes.js").then(module => {
    drawHorizon = module.horizon;
    if (world === "orbit" || world === "rail") scheduleSky();
  }, () => {
    // Stop the animation loop before allowing a retry.
    if (world === "orbit" || world === "rail") {
      const selected = world;
      setWorld("classic");
      show("Wallpaper unavailable", btn("Retry", () => {
        panel.close();
        setWorld(selected);
      }));
    }
    waitingForHorizon = false;
  });
}
