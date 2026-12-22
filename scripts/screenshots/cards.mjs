// Renders the generator cards with mock data, and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/cards.mjs
// Renders generator-ready, generator-outage, generator-failed, generator-service, generator-narrow,
// generator-mini-ready, generator-mini-outage and generator-mini-zoom, each with its -dark twin (the GIFs:
// animations.mjs).
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

// Stills: animations: false stills the header, so a capture only changes when the card does.
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
await shoot({
  prefix: "generator",
  tag: "generator-card",
  shots: [
    ...still("ready", { scene: "ready" }),
    ...still("outage", { scene: "outage" }),
    ...still("failed", { scene: "failed" }),
    ...still("service", { scene: "service", open: '[data-fold="year"]' }),
    ...still("narrow", { scene: "outage", width: 300 }),
  ],
  setup,
  ws: pageScript(),
});
await shoot({
  prefix: "generator-mini",
  tag: "generator-mini-card",
  shots: [
    ...still("ready", { scene: "ready" }),
    ...still("outage", { scene: "outage" }),
    ...still("zoom", { scene: "ready", open: '.zoom', zoom: true }),
  ],
  setup,
  ws: pageScript(),
});
