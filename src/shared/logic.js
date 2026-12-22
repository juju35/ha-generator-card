// ── Generator ────────────────────────────────────────────────────────────────
// The backup generator: which entity plays which role, what its status words mean, the grid, the fuel, the service, the
// months and the current run. Pure functions, shared by the full and the mini card, and read by the tests.
import { RC_DAY, RC_HOUR, rcGone, rcLabel, rcNum, rcPlain, rcPool } from "./scene-card.js";

// The integrations whose devices are generators.
const GN_PLATFORMS = new Set(["rehlko", "oncue", "generac", "genmon"]);
// The names that give a generator away, for the other integrations (MQTT, ESPHome, Modbus, templates).
const GN_NAME = /\b(generator|genset|generac|genmon|groupe electrogene|notstromaggregat|stromerzeuger|stromaggregat|generador|grupo electrogeno|gruppo elettrogeno|agregat pradotworczy|aggregaat)\b/;

// A power in W, whatever the entity's unit.
export const gnWatts = (st) => {
  const v = rcNum(st);
  return v == null ? null : st.attributes?.unit_of_measurement === "kW" ? v * 1000 : v;
};

// A duration in hours.
export const gnHours = (st) => {
  const v = rcNum(st);
  return v == null ? null : v * ({ s: 1 / 3600, min: 1 / 60, d: 24 }[st.attributes?.unit_of_measurement] ?? 1);
};

const gnSensorRole = (a, has) => {
  const unit = a.unit_of_measurement || "";
  const kind = a.device_class;
  if (kind === "voltage" || unit === "V") {
    if (has(/\bbatter/)) return "battery";
    return has(/\b(utility|mains|grid|secteur|reseau|netz)\b/) && !has(/\b(max|min|maximum|minimum|threshold)\b/) ? "utility" : null;
  }
  if (kind === "power" || unit === "W" || unit === "kW") {
    if (has(/\b(leg|phase|apparent|reactive)\b/)) return null;
    return has(/\b(rated|nominal)\b/) ? "rated" : "power";
  }
  if (kind === "duration") {
    if (has(/\b(until (next )?(service|maintenance)|(service|maintenance) in)\b/)) return "service";
    if (has(/\b(estimated runtime|fuel remaining|fuel left)\b/)) return "fuelLeft";
    if (has(/\b(30 days|monitor|protection|delay|since|operation|exercise)\b/)) return null;
    return has(/\b(total runtime|run ?time|run hours|engine hours)\b/) ? "hours" : null;
  }
  if (kind === "timestamp") {
    if (has(/\bnext (maintenance|service)\b/)) return "service";
    if (has(/\bnext (exercise|test)\b/)) return "nextTest";
    return has(/\blast run\b/) ? "lastRun" : null;
  }
  if (kind === "temperature") return has(/\b(coolant|block|jacket)\b/) ? "temp" : null;
  if (unit === "%") return has(/\b(fuel|tank|propane|diesel|gasoil|carburant)\b/) ? "fuel" : null;
  if (kind === "volume_storage" || kind === "volume") return has(/\b(remaining|in tank)\b/) ? "volume" : has(/\bcapacity\b/) ? "capacity" : null;
  if (has(/\bpower source\b/)) return "source";
  if (has(/\bengine state\b/)) return "engine";
  if (has(/\bexercise time\b/)) return "nextTest";
  return has(/\bstatus\b/) && !has(/\b(label|text|outage|monitor|connection|tank)\b/) ? "status" : null;
};

// The role of an entity: status, engine, running, testing, outage, gridOk, source, utility, auto, alarm, power, rated,
// fuel, volume, capacity, fuelLeft, battery, temp, hours, service, nextTest, lastRun, test, stop; else null.
export const gnRole = (hass, id) => {
  const a = hass.states[id]?.attributes || {};
  const label = rcLabel(hass, id);
  const has = (re) => re.test(label);
  const domain = id.slice(0, id.indexOf("."));
  if (domain === "sensor") return gnSensorRole(a, has);
  // A button starts or stops an engine: only the names that say so.
  if (domain === "button") return has(/\b(start exercise|start test|run test)\b/) ? "test" : has(/\bstop (generator|engine)\b/) ? "stop" : null;
  if (has(/\b(utility|grid|mains) (power )?(present|ok|available)\b/)) return "gridOk";
  if (has(/\b(outage|power cut|blackout|coupure)\b/)) return "outage";
  if (has(/\bexercising\b/)) return "testing";
  if (a.device_class === "running") return "running";
  if (has(/\b(auto run|in auto|automatic mode)\b/)) return "auto";
  return ["problem", "safety"].includes(a.device_class) ? "alarm" : null;
};

// The config's keys and the roles they set.
const GN_KEYS = { status: "status", outage: "outage", power: "power", rated_power: "rated", fuel: "fuel", fuel_left: "fuelLeft", battery: "battery", temperature: "temp", hours: "hours", service: "service", next_test: "nextTest", test: "test", stop: "stop" };

// { <role>: entity, alarms: [entity…] } of one generator: the first device with a status, completed by the devices that
// have none (a tank's own gauge). The config's entities win; `false` hides a role.
export const gnDiscover = (hass, config) => {
  const known = (id, dev) => GN_PLATFORMS.has(hass.entities?.[id]?.platform) || GN_NAME.test(rcPlain(`${id.slice(id.indexOf(".") + 1)} ${dev?.name_by_user || dev?.name || ""}`));
  const groups = new Map();
  for (const id of rcPool(hass, config, ["sensor", "binary_sensor", "button"], known)) {
    const role = gnRole(hass, id);
    if (!role) continue;
    const key = hass.entities?.[id]?.device_id || "";
    if (!groups.has(key)) groups.set(key, { alarms: [] });
    const g = groups.get(key);
    if (role === "alarm") g.alarms.push(id);
    else g[role] ||= id;
  }
  const engine = (g) => g.status || g.engine || g.running;
  const list = [...groups.values()];
  const out = Object.assign({ alarms: [] }, ...list.filter((g) => !engine(g)).reverse(), list.find(engine));
  for (const [key, role] of Object.entries(GN_KEYS)) {
    if (config[key] === false) delete out[role];
    else if (typeof config[key] === "string" && config[key].includes(".")) out[role] = config[key];
  }
  // A status given by hand is the one read, not what was found beside it.
  if (config.status) {
    delete out.engine;
    delete out.running;
    delete out.testing;
  }
  return out;
};

// What a status word means: ready, starting, running, test, stopping, fault, off; null when it says nothing. From the
// words of Rehlko ("ReadyToRun", "RunningExercise", "SwitchStateOff"), Generac ("Ready", "Exercising") and Genmon
// ("Off - Ready", "Cranking in Alarm", "Running - Warm Up"); a binary sensor is on when it runs, and says nothing off.
export const gnStatus = (state) => {
  const s = rcPlain(String(state ?? "").replace(/([a-z])([A-Z])/g, "$1 $2")).trim();
  const has = (re) => re.test(s);
  if (!s || has(/^(unavailable|unknown|none)$/)) return null;
  if (s === "on") return "running";
  if (has(/\bnot ready\b/)) return "fault";
  if (has(/ready|standby|^idle$/)) return "ready";
  if (has(/exercis|diagnostic|\btest/)) return "test";
  if (has(/\brunning\b/)) return "running";
  if (has(/alarm|fault|shutdown|fail|warning/)) return "fault";
  if (has(/crank|starting|startup/)) return "starting";
  if (has(/cooling|stopping/)) return "stopping";
  return has(/switch.*off|remote.*off|stopped/) ? "off" : null;
};

// The entity the grid is read from, among the ones that answer.
export const gnGridId = (r, st) => [r.outage, r.gridOk, r.utility, r.source].find((id) => id && !rcGone(st(id))) || null;
// True when `state` of the grid's entity `id` says it is off: an outage, no utility power, no voltage, fed by the generator.
export const gnGridOff = (r, id, state) => {
  const v = state === "" ? NaN : Number(state);
  if (Number.isFinite(v)) return v < 60;
  const s = rcPlain(state);
  return id === r.gridOk ? s === "off" : ["on", "true", "generator", "outage"].includes(s);
};

// { id, level (%), volume, tank, unit, left (h) }; null without any reading. `tank`: the capacity, for a level; `rate`:
// what an hour burns, in the same unit.
export const gnFuel = (r, st, { tank, rate, unit }) => {
  const gauge = st(r.fuel);
  const of = (id) => st(id)?.attributes?.unit_of_measurement;
  const size = Number(tank) || rcNum(st(r.capacity));
  let level = rcNum(gauge);
  let volume = rcNum(st(r.volume));
  // A gauge in litres, not in %.
  const direct = level != null && of(r.fuel) && of(r.fuel) !== "%";
  if (direct) volume = level;
  if ((direct || level == null) && volume != null) level = size ? (volume / size) * 100 : null;
  if (level == null && volume == null) return null;
  if (level != null) level = Math.min(100, Math.max(0, level));
  if (volume == null && size) volume = (size * level) / 100;
  const left = gnHours(st(r.fuelLeft)) ?? (rate > 0 && volume != null ? volume / rate : null);
  return { id: rcNum(gauge) == null ? r.volume : r.fuel, level, volume, tank: size, unit: (direct && of(r.fuel)) || of(r.volume) || of(r.capacity) || unit, left };
};

// The next service: { hours } left on the counter, or { at } a date; `due` once past, `soon` within 50 h or 14 days.
export const gnService = (id, s, now) => {
  if (rcGone(s)) return null;
  const hours = gnHours(s);
  if (hours != null) return { id, hours, due: hours <= 0, soon: hours > 0 && hours <= 50 };
  const at = new Date(s.state).getTime();
  return Number.isFinite(at) ? { id, at, due: at <= now, soon: at > now && at - now <= 14 * RC_DAY } : null;
};

// The parts of `maintenance` (YAML) against the hour counter: due every `every` hours, last done at `at` hours.
export const gnParts = (list, hours) =>
  (Array.isArray(list) ? list : [])
    .filter((x) => x?.name && Number(x.every) > 0)
    .map((x) => {
      const every = Number(x.every);
      const left = hours == null ? null : every - Math.max(0, hours - (Number(x.at) || 0));
      return { name: x.name, icon: x.icon || "mdi:wrench", every, left, pct: left == null ? 0 : ((every - left) / every) * 100, due: left != null && left <= 0, soon: left > 0 && left <= every * 0.2 };
    });

// ── History ──────────────────────────────────────────────────────────────────
// Rows are [[time, state]…], a state holding until the next one; a gap (unavailable) ends nothing.
const gnSeen = (rows) => (rows || []).filter(([, s]) => !["unavailable", "unknown", ""].includes(s));

// When the stretch where `test(state)` holds began; null when it does not hold now.
export const gnSince = (rows, test) => {
  let at = null;
  for (const [t, s] of gnSeen(rows)) at = test(s) ? (at ?? t) : null;
  return at;
};

// The last stretch that ended: { start, end }; null when there is none.
export const gnLast = (rows, test) => {
  let run = null;
  let start = null;
  for (const [t, s] of gnSeen(rows)) {
    if (test(s)) start ??= t;
    else if (start != null) {
      run = { start, end: t };
      start = null;
    }
  }
  return run;
};

// The energy (kWh) between `from` and `now`, of rows in W.
export const gnEnergy = (rows, from, now) => {
  let wh = 0;
  for (const [k, [t, w]] of rows.entries()) {
    const span = Math.min(rows[k + 1]?.[0] ?? now, now) - Math.max(t, from);
    if (span > 0 && w > 0) wh += (w * span) / RC_HOUR;
  }
  return wh / 1000;
};

// The hours run in each of the last 12 months, the present one last, from the counter's monthly statistics: `change` for
// a counter, else the rise of its highest reading. Null where nothing was recorded. `month(t)` numbers a month.
export const gnMonths = (stats, now, month) => {
  const by = new Map();
  let before = null;
  for (const s of stats || []) {
    const top = s.max ?? s.state;
    const v = s.change ?? (before != null && top != null ? top - before : null);
    before = top ?? before;
    if (v != null) by.set(month(new Date(s.start).getTime()), Math.max(0, v));
  }
  const last = month(now);
  return Array.from({ length: 12 }, (_, i) => ({ m: last - 11 + i, h: by.get(last - 11 + i) ?? null }));
};
