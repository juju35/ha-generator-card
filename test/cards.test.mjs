import assert from "node:assert/strict";
import { test } from "node:test";
import { NOW, setup } from "../scripts/screenshots/mock.mjs";
import { fakeNode, load } from "./load.mjs";

const x = load({ now: NOW });
const { cards } = x;
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = () => new Promise((r) => setTimeout(r, 0));
const st = (entity_id, state, attributes = {}) => ({ entity_id, state: String(state), attributes, last_changed: new Date(NOW).toISOString() });

// The mock home of a scene, its recorder answering, its calls recorded.
const home = (scene, over = {}) => {
  const { hass, config } = setup({ scene });
  const calls = [];
  const h = { ...hass, themes: { darkMode: false }, calls, callService: async (...a) => calls.push(a), ...over };
  h.callWS = async (msg) => (msg.type === "history/history_during_period" ? (hass.__ws?.history ?? {}) : (hass.__ws?.stats ?? {}));
  return { hass: h, config };
};
// A card whose shadow root answers every selector with a node; the recorder's answers in.
const make = async (tag, scene, over = {}, more = {}) => {
  const { hass, config } = home(scene, more);
  const card = new cards[tag]();
  card.attachShadow();
  const nodes = {};
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" ? null : (nodes[s] ||= fakeNode()));
  card.setConfig({ type: `custom:${tag}`, ...config, ...over });
  card.hass = hass;
  for (let i = 0; i < 4; i++) await settle();
  return card;
};
const html = (card) => card.shadowRoot.innerHTML;

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["generator-card", "generator-mini-card"]) {
    assert.ok(x.customElements.get(tag), tag);
    assert.ok(x.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(x.window.customCards.map((c) => c.type)), ["generator-card", "generator-mini-card"]);
});

test("translations: every language has every English key and placeholder", () => {
  const en = x.CD_I18N.en;
  const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const [lang, table] of Object.entries(x.CD_I18N))
    for (const k of Object.keys(en)) {
      assert.ok(table[k], `${lang}.${k}`);
      assert.equal(holes(table[k]), holes(en[k]), `${lang}.${k}`);
    }
  assert.equal(Object.keys(x.CD_I18N).length, 22);
});

test("every editor field has its label", () => {
  for (const tag of ["generator-card", "generator-mini-card"]) {
    const ed = new (x.customElements.get(`${tag}-editor`))();
    ed.setConfig({ type: `custom:${tag}` });
    ed.hass = home("ready").hass;
    const names = ed.children[0].schema.flatMap((s) => (s.schema ? s.schema.map((y) => y.name) : [s.name]));
    for (const n of names) assert.ok(x.CD_I18N.en[`ed_${n}`] || x.RC_I18N.en[`ed_${n}`], n);
    assert.equal(new Set(names).size, names.length);
  }
});

test("charter: no filled button, tiles with a 10 px radius, a 90 px header", async () => {
  const css = html(await make("generator-card", "ready"));
  const rule = (sel) => css.match(new RegExp(`(?:^|[}\\s])${sel.replace(/[.()]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
  assert.match(rule(".btn"), /background: transparent/);
  assert.match(rule(".btn"), /border: 1px solid/);
  assert.match(rule(".ct"), /border-radius: 10px/);
  assert.match(rule(".banner"), /height: 90px/);
});

test("the dark theme: a night scene; `illustration_theme: day` keeps the day; no animation when asked", async () => {
  const dark = { themes: { darkMode: true } };
  assert.match(html(await make("generator-card", "ready", {}, dark)), /class="banner night"/);
  assert.doesNotMatch(html(await make("generator-card", "ready", { illustration_theme: "day" }, dark)), /class="banner night"/);
  assert.match(html(await make("generator-card", "outage")), /<animate/);
  assert.doesNotMatch(html(await make("generator-card", "outage", { animations: false })), /<animate/);
  assert.doesNotMatch(html(await make("generator-card", "ready", { illustration: false })), /class="banner/);
});

test("nothing new, no redraw", async () => {
  const card = await make("generator-card", "ready");
  let draws = 0;
  const paint = card._paint;
  card._paint = function (...a) {
    draws++;
    return paint.apply(this, a);
  };
  for (let i = 0; i < 5; i++) card.hass = { ...card._hass };
  assert.equal(draws, 0);
  card.connectedCallback();
  x.window.tick();
  assert.equal(draws, 0);
  card.disconnectedCallback();
});

test("every scene in every language and both sizes: no undefined, NaN or missing text", async () => {
  for (const scene of ["ready", "outage", "failed", "service"])
    for (const tag of ["generator-card", "generator-mini-card"])
      for (const language of ["en", "fr", "de", "ru", "el"]) {
        const out = html(await make(tag, scene, { language }));
        assert.doesNotMatch(out.replace(/<style>[\s\S]*?<\/style>/, ""), /undefined|NaN|\[object|\{[a-z]\}/, `${tag} ${scene} ${language}`);
      }
});

test("mini card: three figures at most, and the zoom to the full card", async () => {
  const card = await make("generator-mini-card", "ready");
  assert.ok((html(card).match(/class="fg"/g) || []).length <= 3);
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.match(html(card), /class="fold"/);
});

test("nothing found: the hint, never an error", async () => {
  const card = await make("generator-card", "ready", {}, { states: {}, entities: {}, devices: {} });
  assert.match(html(card), /class="hint"/);
});

const r = (status) => ({ alarms: [], status });
const of = (states) => (id) => states[id];

test("the status words of the integrations", () => {
  for (const [word, state] of [["ReadyToRun", "ready"], ["RunningExercise", "test"], ["SwitchStateOff", "off"], ["Off - Ready", "ready"], ["Cranking in Alarm", "fault"], ["Running - Warm Up", "running"], ["Cooling Down", "stopping"], ["on", "running"], ["off", null], ["Not ready", "fault"], ["Idle", "ready"], ["unavailable", null], ["Whatever", null]]) assert.equal(x.gnStatus(word), state, word);
});

test("the grid: an outage sensor, a present one, a voltage, a power source", () => {
  const roles = { outage: "a", gridOk: "b" };
  assert.equal(x.gnGridOff(roles, "a", "on"), true);
  assert.equal(x.gnGridOff(roles, "a", "off"), false);
  assert.equal(x.gnGridOff(roles, "b", "off"), true);
  assert.equal(x.gnGridOff(roles, "c", "12"), true);
  assert.equal(x.gnGridOff(roles, "c", "231"), false);
  assert.equal(x.gnGridOff(roles, "c", "Generator"), true);
  assert.equal(x.gnGridId(roles, of({ a: st("a", "unavailable"), b: st("b", "on") })), "b");
});

test("the fuel: a level and a tank, a gauge in litres, a time left", () => {
  const pct = json(x.gnFuel({ fuel: "f" }, of({ f: st("f", 50, { unit_of_measurement: "%" }) }), { tank: 200, rate: 2, unit: "L" }));
  assert.deepEqual([pct.level, pct.volume, pct.left], [50, 100, 50]);
  const litres = json(x.gnFuel({ fuel: "f" }, of({ f: st("f", 80, { unit_of_measurement: "L" }) }), { tank: 200, unit: "gal" }));
  assert.deepEqual([litres.level, litres.volume, litres.unit], [40, 80, "L"]);
  assert.equal(x.gnFuel(r(), of({}), {}), null);
});

test("the service and the parts: hours, a date, overdue", () => {
  assert.equal(x.gnService("s", st("s", -3, { unit_of_measurement: "h" }), NOW).due, true);
  assert.equal(x.gnService("s", st("s", 40, { unit_of_measurement: "h" }), NOW).soon, true);
  assert.equal(x.gnService("s", st("s", new Date(NOW + 864e5).toISOString()), NOW).soon, true);
  const [p] = x.gnParts([{ name: "Oil", every: 100, at: 300 }], 390);
  assert.deepEqual([p.left, p.soon, p.due], [10, true, false]);
});

test("history: the current stretch, the last one, the energy", () => {
  const on = (s) => s === "on";
  assert.equal(x.gnSince([[1, "off"], [5, "on"], [6, "unavailable"], [7, "on"]], on), 5);
  assert.equal(x.gnSince([[1, "on"], [5, "off"]], on), null);
  assert.deepEqual(json(x.gnLast([[1, "on"], [5, "off"], [8, "on"], [9, "off"]], on)), { start: 8, end: 9 });
  assert.equal(x.gnEnergy([[0, 1000], [36e5, 3000]], 0, 72e5), 4);
});

test("the months: a change, or the rise of the counter", () => {
  const month = (t) => new Date(t).getUTCFullYear() * 12 + new Date(t).getUTCMonth();
  const at = (m) => Date.UTC(2026, m, 1);
  const list = x.gnMonths([{ start: at(8), max: 10 }, { start: at(9), max: 12 }, { start: at(10), change: 1.5 }], at(11), month);
  assert.deepEqual(json(list.slice(-4).map((y) => y.h)), [null, 2, 1.5, null]);
});

test("at rest: ready, the fuel, the service, the test asked first", async () => {
  const card = await make("generator-card", "ready");
  assert.match(html(card), /Ready for an outage/);
  assert.match(html(card), /class="bpt">Ready</);
  assert.doesNotMatch(html(card), /class="flow"/);
  card._act("test");
  card._render();
  assert.match(html(card), /role="alertdialog"/);
  assert.deepEqual(card._hass.calls, []);
  card._ask.run();
  assert.equal(card._hass.calls.length, 1);
});

test("an outage: the flow, the load, what it feeds; a load is paused at once", async () => {
  const card = await make("generator-card", "outage");
  assert.match(html(card), /class="flow"/);
  assert.match(html(card), /What it feeds/);
  assert.match(html(card), /data-do="pause"/);
  card._act("pause", "switch.x");
  assert.deepEqual(json(card._hass.calls[0]), ["homeassistant", "turn_off", { entity_id: "switch.x" }]);
});

test("it did not start: said after the delay, starting before it", async () => {
  assert.match(html(await make("generator-card", "failed")), /class="bpt">Did not start</);
  assert.match(html(await make("generator-card", "failed", { start_delay: 600 })), /class="bpt">Starting</);
});

test("an entity's name is escaped", async () => {
  assert.doesNotMatch(html(await make("generator-card", "outage", { loads: [{ entity: "sensor.x", name: "<img src=x>" }] })), /<img src=x>/);
});
