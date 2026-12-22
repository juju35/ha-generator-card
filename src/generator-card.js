/**
 * generator-card / generator-mini-card: the backup generator, illustrated. At rest: is it ready for an outage, the fuel,
 * the next test and the service. During an outage: where the power comes from, the load and how long the fuel lasts.
 * https://github.com/juju35/ha-generator-card
 */

// A run is looked for this far back (the recorder keeps ten days by default).
const GN_PAST = 10 * RC_DAY;

// ── Banner ───────────────────────────────────────────────────────────────────
// The scene: the house, the generator on its pad, the power pole. An outage: the storm, the line on the ground; the
// smoke and the vibration while it runs; the house dark when nothing feeds it.
const gnHouse = (x, y, s, lit, uid) => {
  const u = `${uid}h`;
  const g = (id, a, b) => rcLg(`${u}${id}`, a, b);
  return `<defs>${g("Bw", "#3f6790", "#48607f")}${g("Bv", "#375a80", "#405874")}${g("Br", "#ff6a2a", "#f6461a")}${g("Bp", "#1f63dc", "#1450bd")}${g("Bc", "#8f8f8f", "#b9b9b9")}${lit ? g("Bg", "#fff0a0", "#ffd94a") : g("Bg", "#33455c", "#26364a")}${g("Bd", "#17d0b4", "#0bb79c")}</defs><g transform="translate(${(x - 414 * s).toFixed(2)} ${(y - 690 * s).toFixed(2)}) scale(${s})"><path d="M445 350L638 190L820 350V690H445Z" fill="url(#${u}Bw)"/><path d="M820 345H1285V690H820Z" fill="url(#${u}Bv)"/><path d="M820 345H1285V372H820Z" fill="#0c1f38" opacity=".25"/><path d="M638 160H1085L1312 345V356H832Z" fill="url(#${u}Br)"/><path d="M830 342H1312V357H830Z" fill="#dd3a10"/><path d="M414 345L638 163L834 340V357H820L638 197L446 357H414Z" fill="url(#${u}Br)"/><path d="M416 344L638 164L832 341" stroke="#ff9a4a" stroke-width="6" fill="none"/><path d="M676 82H772V190H730L676 160Z" fill="url(#${u}Bc)"/><rect x="661" y="45" width="126" height="38" rx="7" fill="#a6a6a6"/><path d="M728 45V188" stroke="#fff" stroke-width="3" opacity=".4"/><path d="M756 197H818L878 300H816Z" fill="url(#${u}Bp)" stroke="#cfe0ff" stroke-width="5"/><path d="M820 197H882L942 300H880Z" fill="url(#${u}Bp)" stroke="#cfe0ff" stroke-width="5"/><path d="M786 249H913" stroke="#cfe0ff" stroke-width="4"/><path d="M948 197H1010L1070 300H1008Z" fill="url(#${u}Bp)" stroke="#cfe0ff" stroke-width="5"/><path d="M1012 197H1074L1134 300H1072Z" fill="url(#${u}Bp)" stroke="#cfe0ff" stroke-width="5"/><path d="M978 249H1105" stroke="#cfe0ff" stroke-width="4"/><circle cx="638" cy="286" r="25" fill="#17304f" stroke="#5a7796" stroke-width="4"/><rect x="531" y="412" width="210" height="138" rx="4" fill="#a5680f"/><rect x="543" y="423" width="85" height="118" fill="url(#${u}Bg)"/><rect x="644" y="423" width="85" height="118" fill="url(#${u}Bg)"/><path d="M543 482H729" stroke="#a5680f" stroke-width="5"/><path d="M555 536L622 440M658 536L719 440" stroke="#fff" stroke-width="9" opacity=".4"/><rect x="1057" y="412" width="178" height="138" rx="4" fill="#a5680f"/><rect x="1069" y="423" width="69" height="118" fill="url(#${u}Bg)"/><rect x="1154" y="423" width="69" height="118" fill="url(#${u}Bg)"/><path d="M1069 482H1223" stroke="#a5680f" stroke-width="5"/><path d="M1081 536L1132 440M1168 536L1213 440" stroke="#fff" stroke-width="9" opacity=".4"/><path d="M880 414H1010V668H880Z" fill="#1b3350"/><rect x="882" y="420" width="112" height="250" fill="url(#${u}Bd)"/><rect x="917" y="465" width="42" height="44" fill="${lit ? "#ffe680" : "#33455c"}"/><circle cx="894" cy="556" r="8" fill="#e6c25a"/><rect x="855" y="669" width="177" height="21" rx="3" fill="#8593a3"/></g>`;
};

const gnTree = (x, y, r, night) =>
  `<path d="M${x} ${y}V${y - r * 1.5}" stroke="${night ? "#4a3423" : "#7a5532"}" stroke-width="${(r * 0.28).toFixed(1)}"/><circle cx="${x}" cy="${y - r * 2}" r="${r}" fill="${night ? "#24552d" : "#6aa92f"}"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 2.3).toFixed(1)}" r="${(r * 0.62).toFixed(1)}" fill="${night ? "#2f6b3a" : "#8fcb45"}"/>`;

// The generator: 78 × 52 at `s`, its bottom left corner at `x`, `y`.
const gnSet = (x, y, s, { night, running, fault, animate, uid }) => {
  const u = `${uid}g`;
  const smoke = [[66, -67, 3, 0.75], [60, -73, 4, 0.6], [51, -79, 5, 0.45], [40, -84, 6, 0.3]]
    .map(([cx, cy, r, o], i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${night ? "#aab4c2" : "#66707f"}" opacity="${o}">${animate ? rcMove("3 3;-4 -4;3 3", RC_LOOP, i * 0.3) + rcAnim("opacity", `${o};${o * 0.4};${o}`, RC_LOOP, i * 0.3) : ""}</circle>`)
    .join("");
  const shake = `<path d="M-7 -34q-3 5 0 10M-11 -37q-4 8 0 16" stroke="#f2a516" stroke-width="1.4" fill="none" stroke-linecap="round">${animate ? rcAnim("opacity", "1;.25;1", 0.6) : ""}</path>`;
  const louvres = [-38, -34, -30, -26, -22, -18, -14].map((v) => `<path d="M5 ${v}H27" stroke="#4b5462" stroke-width="1.9"/><path d="M5 ${v + 1.4}H27" stroke="#fff" stroke-width=".6" opacity=".5"/>`).join("");
  const lamp = fault ? "#ff5a4d" : running ? "#ffb02e" : "#4fd38b";
  return `<defs>${rcLg(u, night ? "#8d96a3" : "#e3e7ec", night ? "#667080" : "#b9c1cb")}</defs><g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-5" width="86" height="5" rx="1" fill="${night ? "#5a616c" : "#a9adb3"}"/><rect y="-9" width="78" height="4" fill="#3a414c"/><path d="M0 -44H78V-9H0Z" fill="url(#${u})"/><path d="M-3 -49Q-3 -52 0 -52H78Q81 -52 81 -49V-44H-3Z" fill="${night ? "#a4adba" : "#f4f6f8"}"/><path d="M-3 -44H81" stroke="#5b6472"/><path d="M39 -44V-9" stroke="#7d8694"/>${louvres}
    <rect x="31" y="-29" width="4" height="7" rx="1" fill="#4b5462"/><rect x="43" y="-29" width="4" height="7" rx="1" fill="#4b5462"/><rect x="51" y="-39" width="22" height="14" rx="1.5" fill="#20262f"/><rect x="53" y="-37" width="12" height="7" fill="${fault ? "#ff8f86" : running ? "#7ee2a8" : "#9ab8d6"}"/><circle cx="69" cy="-35.5" r="1.7" fill="${lamp}">${animate && (running || fault) ? rcAnim("opacity", "1;.3;1", 1.2) : ""}</circle><circle cx="69" cy="-30" r="1.7" fill="#d6453a"/><path d="M54 -28H64" stroke="#8793a3"/><path d="M63 -22L57 -15H61.500L60 -10.500L66.500 -17.500H62Z" fill="#f2a516"/>
    <rect x="66" y="-60" width="5" height="9" fill="#6b7482"/><path d="M64.500 -60H72.500L71 -62.500H66Z" fill="#4b5462"/>${running ? smoke + shake : ""}</g>`;
};

const gnPole = (x, y, night, down) => {
  const c = night ? "#5b4632" : "#8a6a49";
  const w = night ? "#8c97a8" : "#4b5563";
  const wire = (d) => `<path d="${d}" stroke="${w}" stroke-width="1.2" fill="none"/>`;
  const line = down
    ? `${wire(`M${x - 12} ${y - 66}Q${x - 20} ${y - 50} ${x - 18} ${y - 30}`)}${wire(`M${x + 12} ${y - 66}Q${x + 16} ${y - 60} ${x + 22} ${y - 62}`)}<path d="M${x - 17} ${y - 29}l-4 5h3l-3 5" stroke="#ffb02e" stroke-width="1.5" fill="none"/>`
    : `${wire(`M${x - 12} ${y - 66}Q${x - 45} ${y - 44} ${x - 118} ${y - 30}`)}${wire(`M${x + 12} ${y - 66}Q${x + 18} ${y - 61} ${x + 32} ${y - 60}`)}`;
  const pots = [[-12, -67], [0, -74], [12, -67], [-8, -58], [8, -58]].map(([a, b]) => `<rect x="${x + a - 1.5}" y="${y + b}" width="3" height="4" rx="1" fill="#d7e3ea"/>`).join("");
  return `<path d="M${x} ${y}V${y - 70}" stroke="${c}" stroke-width="4"/><path d="M${x - 14} ${y - 62}H${x + 14}M${x - 10} ${y - 53}H${x + 10}" stroke="${c}" stroke-width="3"/>${pots}${line}`;
};

const gnScene = ({ running, outage, fault }) => ({ night, animate, uid }) => {
  const rain = [[30, 12], [74, 30], [118, 8], [160, 26], [200, 14], [214, 30], [236, 10], [256, 24], [276, 16], [288, 34], [302, 24], [340, 30], [368, 24], [186, 34], [348, 50]].map(([x, y]) => `M${x} ${y}l-2 6`).join("");
  const cloud = night ? "#44506a" : "#74849a";
  const storm = outage
    ? `<g fill="${cloud}"><ellipse cx="316" cy="10" rx="34" ry="8"/><ellipse cx="340" cy="14" rx="26" ry="7"/><ellipse cx="292" cy="8" rx="24" ry="6"/></g><path d="M322 18L314 31H321L316 42L330 27H322L328 18Z" fill="#ffd23f">${animate ? rcAnim("opacity", "1;.45;1", RC_LOOP) : ""}</path>`
    : "";
  const sky = outage ? (night ? "#0e1730,#273655" : "#9fb0c4,#d6dee7") : night ? "#0e1730,#273655" : "#cfe4f8,#f1f7fd";
  return {
    sky: `linear-gradient(${sky})`,
    back: `${night ? rcStars([[20, 12, 0.8], [96, 8, 0.7], [150, 10, 0.7], [180, 12, 0.8], [205, 30, 0.7], [232, 9, 0.9]]) : ""}<path d="M150 80Q210 56 280 68T380 62V80Z" fill="${night ? "#1f3a2e" : "#bfdc9c"}"/><path d="M0 80Q90 68 190 76T380 74V80Z" fill="${night ? "#1a3127" : "#a5cd7d"}"/>${outage ? `<path d="${rain}" stroke="${night ? "#8aa0c0" : "#5f7590"}" opacity=".7">${animate ? rcMove("0 -3;-3 6;0 -3", 1.2) : ""}</path>` : ""}`,
    box: "150 4 230 80",
    room: `${storm}${gnTree(372, 82, 8, night)}${gnHouse(186, 84, 0.072, running || !outage, uid)}<path d="M246 81H262V78" stroke="#f2a516" stroke-width="2" fill="none"/>${gnSet(264, 84, 0.78, { night, running, fault, animate, uid })}${gnPole(350, 84, night, outage)}`,
    ground: night ? "radial-gradient(ellipse 2px 1px at 6px 5px, #6a717d 98%, transparent) 0 0 / 13px 10px #4a505a" : "radial-gradient(ellipse 2px 1px at 6px 5px, #d5d9de 98%, transparent) 0 0 / 13px 10px #a7adb5",
  };
};

// ── Card ─────────────────────────────────────────────────────────────────────
const GN_LEVEL = { ready: "ok", soon: "warn", service: "warn", check: "warn", fuel: "warn", starting: "warn", stopping: "warn", test: "info", running: "warn", off: "bad", fault: "bad", failed: "bad" };

class GeneratorCard extends RcSceneCard {
  static tag = "generator-card";
  static i18n = CD_I18N;
  static defaults = { fuel_low: 25, battery_low: 12.2, start_delay: 60, illustration: true, illustration_theme: "auto", show_subtitle: true, animations: true };

  static getStubConfig() {
    return {};
  }

  _roles() {
    return this._find(() => gnDiscover(this._hass, this._config));
  }

  _used(r) {
    const loads = this._loadList().flatMap((l) => [l.entity, l.switch]);
    return [...Object.values(r).flat(), this._config.rated_power, ...loads].filter((id) => typeof id === "string");
  }

  _loadList() {
    return (Array.isArray(this._config.loads) ? this._config.loads : []).map((l) => (typeof l === "string" ? { entity: l } : l)).filter((l) => l?.entity || l?.switch);
  }

  // What the engine does: from its status, else its engine state, else its binary sensors.
  _engine(r) {
    const st = (id) => this._st(id);
    const says = [r.status, r.engine].map((id) => gnStatus(st(id)?.state)).filter(Boolean);
    if (st(r.testing)?.state === "on") return "test";
    const word = says.find((s) => s !== "ready") ?? says[0];
    if (word && word !== "ready") return word;
    if (st(r.running)?.state === "on") return "running";
    if (word) return word;
    return [r.status, r.engine, r.running].some((id) => !rcGone(st(id))) ? "ready" : null;
  }

  _model(r, now) {
    const c = this._config;
    const st = (id) => this._st(id);
    const base = { none: false, name: c.title || this._t("title"), icon: "mdi:engine-outline", r, now };
    const known = [r.status, r.engine, r.running].filter(Boolean);
    if (!known.length) return { ...base, none: true, state: "none", hint: this._t("none"), scene: gnScene({}) };
    const engine = this._engine(r);
    if (!engine) return { ...base, state: "offline", hint: this._t("offline_hint"), scene: gnScene({}) };
    const running = ["running", "test", "stopping"].includes(engine);

    // The grid, and since when: from the history, else the entity's last change.
    const gridId = gnGridId(r, st);
    const off = gridId ? gnGridOff(r, gridId, st(gridId).state) : null;
    const watched = known.filter((id) => !rcGone(st(id)));
    const past = this._history([...watched, gridId, r.power], GN_PAST);
    const isOff = (s) => gnGridOff(r, gridId, s);
    const isOn = (s) => ["running", "test", "stopping"].includes(gnStatus(s));
    const changed = (id) => new Date(st(id).last_changed).getTime();
    const outAt = off ? (gnSince(past?.[gridId], isOff) ?? changed(gridId)) : null;
    const src = watched.find((id) => isOn(st(id).state)) || watched[0];
    const runAt = running ? (gnSince(past?.[src], isOn) ?? changed(src)) : null;
    const last = past && !running ? watched.map((id) => gnLast(past[id], isOn)).find(Boolean) : null;
    const lastAt = last?.start ?? (rcGone(st(r.lastRun)) ? null : new Date(st(r.lastRun).state).getTime());

    // The load, the fuel, the service.
    const watts = gnWatts(st(r.power));
    const rated = Number(c.rated_power) * 1000 || gnWatts(st(r.rated));
    const unit = this._hass.config?.unit_system?.volume === "gal" ? "gal" : "L";
    const fuel = gnFuel(r, st, { tank: c.tank, rate: Number(c.consumption), unit });
    const volts = rcNum(st(r.battery));
    const hours = gnHours(st(r.hours));
    const service = gnService(r.service, st(r.service), now);
    const parts = gnParts(c.maintenance, hours);
    const alarms = r.alarms.filter((id) => !rcGone(st(id)));

    // The checks: only what is known counts.
    const checks = [
      ["status", !["fault", "off"].includes(engine)],
      ["auto", rcGone(st(r.auto)) ? null : st(r.auto).state === "on"],
      ["fuel", fuel?.level == null ? null : fuel.level > c.fuel_low],
      ["battery", volts == null || running ? null : volts >= c.battery_low],
      ["alarm", alarms.length ? alarms.every((id) => st(id).state !== "on") : null],
      ["service", service || parts.length ? !(service?.due || parts.some((p) => p.due)) : null],
    ].filter(([, ok]) => ok != null);
    const bad = checks.filter(([, ok]) => !ok).map(([k]) => k);

    let state;
    if (engine === "fault" || engine === "off") state = engine;
    else if (running || engine === "starting") state = engine;
    else if (off) state = now - outAt > c.start_delay * 1000 ? "failed" : "starting";
    else if (bad.includes("fuel")) state = "fuel";
    else if (bad.some((k) => k !== "service")) state = "check";
    else if (bad.length) state = "service";
    else state = service?.soon || parts.some((p) => p.soon) ? "soon" : "ready";
    const live = running || off || engine === "starting";
    return { ...base, state, engine, running, off, live, outAt, runAt, lastAt, watts, rated, fuel, volts, hours, service, parts, checks, bad, past, icon: ["fault", "failed", "off"].includes(state) ? "mdi:engine-off" : running ? "mdi:engine" : "mdi:engine-outline", scene: gnScene({ running, outage: !!off, fault: ["fault", "failed", "off"].includes(state) }) };
  }

  _status(m) {
    return this._t(`st_${m.state}`);
  }

  _sub(m) {
    if (m.hint) return "";
    if (m.off) return this._t("sub_outage", { t: this._clock(m.outAt) });
    if (m.running) return this._t("since", { t: this._clock(m.runAt) });
    if (["off", "fault"].includes(m.state)) return this._t("sub_off");
    if (m.lastAt) return this._t("sub_last", { d: this._day(m.lastAt, m.now) });
    return this._t(m.r.auto && !m.bad.includes("auto") ? "sub_auto" : "sub_ready");
  }

  _kw(w) {
    return w >= 100 || w === 0 ? `${this._fmt(w / 1000, 1)} kW` : `${this._fmt(w)} W`;
  }

  // "3 days", "5 h 20" from hours.
  _left(h) {
    return this._dur(h * RC_HOUR);
  }

  _volume(v, unit) {
    return `${this._fmt(v)} ${unit}`;
  }

  _checkTile(m) {
    const ok = !m.bad.length && m.state !== "failed";
    // A service overdue does not keep it from starting.
    const title = ok ? "ok" : m.state === "service" ? "st_service" : "not_ok";
    const text = ok ? this._t("checks", { n: this._fmt(m.checks.length) }) : m.bad.map((k) => this._t(`c_${k}`)).join(" · ") || this._status(m);
    const test = m.r.test && ok ? this._btn("test", this._t("test"), "mdi:play") : "";
    return this._tile(ok ? "mdi:check-circle" : "mdi:alert-circle", this._t(title), text, ok ? "green" : ["off", "fault", "failed"].includes(m.state) ? "red" : "amber", m.r.status || m.r.engine || m.r.running, test);
  }

  _fuelTile(m) {
    const f = m.fuel;
    if (!f) return "";
    const low = f.level != null && f.level <= this._config.fuel_low;
    const tone = low ? "amber" : "green";
    const text = f.volume == null ? this._t(low ? "c_fuel" : "fuel_ok") : f.tank ? this._t("of", { a: this._volume(f.volume, f.unit), b: this._volume(f.tank, f.unit) }) : this._volume(f.volume, f.unit);
    const left = f.left == null ? "" : this._t("about", { d: this._left(f.left) });
    return this._tile("mdi:fuel", this._t("fuel"), text, tone, f.id, this._val(f.level == null ? left : `${this._fmt(f.level)} %`, f.level == null ? "" : left), f.level == null ? "" : this._bar(f.level, tone));
  }

  _serviceText(s) {
    if (s.due) return this._t("overdue");
    return s.hours == null ? this._day(s.at, this._items?.now ?? Date.now()) : this._t("in", { d: this._hoursText(s.hours) });
  }

  _hoursText(h) {
    return `${this._fmt(h, h < 10 && h % 1 ? 1 : 0)} ${this._t("u_h")}`;
  }

  _rest(m) {
    const st = (id) => this._st(id);
    const tiles = [];
    if (m.volts != null) tiles.push(this._tile("mdi:car-battery", this._t("battery"), `${this._fmt(m.volts, 1)} V`, m.volts < this._config.battery_low ? "amber" : "green", m.r.battery));
    const temp = rcNum(st(m.r.temp));
    if (temp != null) tiles.push(this._tile("mdi:thermometer", this._t("engine"), `${this._fmt(temp)} ${st(m.r.temp).attributes.unit_of_measurement || "°"}`, "green", m.r.temp));
    const next = st(m.r.nextTest);
    if (!rcGone(next)) {
      const t = new Date(next.state).getTime();
      tiles.push(this._tile("mdi:calendar-check", this._t("next_test"), Number.isFinite(t) && /^\d{4}-/.test(next.state) ? `${this._date(t, { day: "numeric", month: "short" })} · ${this._clock(t)}` : next.state, "blue", m.r.nextTest));
    }
    if (m.service) tiles.push(this._tile("mdi:wrench-clock", this._t("service"), this._serviceText(m.service), m.service.due ? "red" : m.service.soon ? "amber" : "green", m.service.id));
    return `<div class="stack">${this._checkTile(m)}${this._fuelTile(m)}${this._grid(tiles)}</div>${this._year(m)}${this._parts(m)}`;
  }

  // The last twelve months, from the hour counter's statistics.
  _year(m) {
    if (!m.r.hours) return "";
    const month = (t) => {
      const p = rcParts(t, rcZone(this._hass));
      return p.y * 12 + p.mo;
    };
    const stats = this._recall("year", m.r.hours, 6 * RC_HOUR, (now) => ({ type: "recorder/statistics_during_period", start_time: new Date(now - 400 * RC_DAY).toISOString(), end_time: new Date(now).toISOString(), statistic_ids: [m.r.hours], period: "month", types: ["change", "max", "state"], units: { duration: "h" } }));
    const months = gnMonths(stats?.[m.r.hours], m.now, month);
    if (!months.some((x) => x.h != null)) return "";
    const total = months.reduce((a, x) => a + (x.h || 0), 0);
    return this._fold("year", this._t("year"), this._hoursText(Math.round(total * 10) / 10), () => {
      const c = this._config;
      const used = Number(c.consumption) > 0 ? total * Number(c.consumption) : null;
      const figs = [this._fig(this._t("total"), this._fmt(m.hours ?? total), this._t("u_h"))];
      if (used != null) figs.push(this._fig(this._t("used"), this._fmt(used), m.fuel?.unit || "L"));
      if (used != null && Number(c.fuel_price) > 0) figs.push(this._fig(this._t("cost"), this._fmt(used * Number(c.fuel_price)), this._hass.config?.currency || ""));
      return this._chart(months) + this._figs(figs);
    });
  }

  // A bar per month, and whether the engine ran at all that month: a generator that never runs does not start.
  _chart(months) {
    const top = Math.max(1, ...months.map((x) => x.h || 0));
    const bars = months
      .map(({ m, h }, i) => {
        const x = 15 + i * 29.6;
        const H = ((h || 0) / top) * 74;
        const name = this._date(Date.UTC(Math.floor(m / 12), m % 12, 15, 12), { month: "narrow" });
        const ran = h == null ? "" : h > 0.01 ? `<path class="ok" d="M${x - 3} 124l2 2.500l4 -5"/>` : i === 11 ? "" : `<path class="no" d="M${x - 2.5} 121l5 5M${x + 2.5} 121l-5 5"/>`;
        return `${H > 0.5 ? `<rect class="hb" x="${x - 9}" y="${(92 - H).toFixed(1)}" width="18" height="${H.toFixed(1)}" rx="3"/><text x="${x}" y="${(88 - H).toFixed(1)}" text-anchor="middle">${rcEsc(this._fmt(h, h < 10 ? 1 : 0))}</text>` : ""}<text x="${x}" y="108" text-anchor="middle"${i === 11 ? ' class="now"' : ""}>${rcEsc(name)}</text>${ran}`;
      })
      .join("");
    return `<svg class="year" viewBox="0 0 356 132" role="img" aria-label="${rcEsc(this._t("year_label"))}"><path class="ax" d="M0 92.500H356"/>${bars}</svg>`;
  }

  _parts(m) {
    if (!m.parts.length) return "";
    const next = m.parts.filter((p) => p.left != null).sort((a, b) => a.left - b.left)[0];
    return this._fold("parts", this._t("maintenance"), next ? (next.due ? this._t("overdue") : this._t("in", { d: this._hoursText(next.left) })) : "", () =>
      m.parts
        .map((p) => {
          const tone = p.due ? "red" : p.soon ? "amber" : "green";
          return this._tile(p.icon, p.name, p.left == null ? "–" : p.due ? this._t("overdue") : this._t("in", { d: this._hoursText(p.left) }), tone, m.r.hours, this._val(this._hoursText(p.every)), this._bar(p.pct, tone));
        })
        .join(""),
    );
  }

  // Where the power comes from: the grid, the generator, the transfer switch and the home.
  _flow(m) {
    const fed = m.off === false || (m.running && m.engine !== "stopping");
    const grid = m.off === false ? "green" : m.off ? "red" : "grey";
    const text = (x, y, s, cls = "", size = 11.5) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" class="${cls}">${rcEsc(s)}</text>`;
    const gen = m.running && m.off !== false;
    const night = this._dark();
    const uid = `${this._id()}f`;
    const pylon = `<g transform="translate(38 20) scale(1.15)" class="f-${grid}"><path d="M8.28,5.45L6.5,4.55L7.76,2H16.23L17.5,4.55L15.72,5.44L15,4H9L8.28,5.45M18.62,8H14.09L13.3,5H10.7L9.91,8H5.38L4.1,10.55L5.89,11.44L6.62,10H17.38L18.1,11.45L19.89,10.56L18.62,8M17.77,22H15.7L15.46,21.1L12,15.9L8.53,21.1L8.3,22H6.23L9.12,11H11.19L10.83,12.35L12,14.1L13.16,12.35L12.81,11H14.88L17.77,22M11.4,15L10.5,13.65L9.32,18.13L11.4,15M14.68,18.12L13.5,13.64L12.6,15L14.68,18.12Z"/></g>`;
    return `<svg class="flow" viewBox="0 0 356 240" role="img" aria-label="${rcEsc(this._t("flow_label"))}">
      <rect x="4" y="12" width="104" height="76" rx="10" class="bx s-${grid}"/><rect x="4" y="150" width="104" height="84" rx="10" class="bx s-${m.running ? "amber" : "grey"}"/><rect x="236" y="68" width="116" height="116" rx="10" class="bx"/>
      ${pylon}${text(56, 66, this._t("grid"), "tn", 13)}${text(56, 81, this._t(m.off === false ? "grid_on" : m.off ? "grid_off" : "grid_unknown"), `f-${grid}`)}
      <path d="M108 50C134 50 136 90 144 108" class="w s-${grid}"${m.off === false ? "" : ' stroke-dasharray="4 5"'}/>${m.off ? '<circle cx="125" cy="66" r="9" class="bx s-red"/><path d="M121.500 62.500l7 7M128.500 62.500l-7 7" class="w s-red"/>' : ""}
      <path d="M108 192C134 192 132 152 144 138" class="${gen ? "wl s-amber" : "w s-grey"}"/><path d="M186 126H236" class="${fed ? `wl s-${gen ? "amber" : "green"}` : "w s-grey"}"/>
      <rect x="138" y="100" width="50" height="52" rx="8" class="sw"/><circle cx="149" cy="113" r="3" class="f-${grid}"/><circle cx="149" cy="139" r="3" class="f-${m.running ? "amber" : "grey"}"/><circle cx="177" cy="126" r="3" class="f-${fed ? "amber" : "grey"}"/><path d="M149 ${gen || m.off ? 139 : 113}L177 126" class="w s-amber"/>
      ${gnSet(30, 198, 0.66, { night, running: m.running, fault: ["failed", "fault", "off"].includes(m.state), animate: this._animate(), uid })}${text(56, 213, this._t("title"), "tn", 13)}${text(56, 228, m.watts != null && m.running ? this._kw(m.watts) : this._status(m), `f-${m.running ? "amber" : ["failed", "fault", "off"].includes(m.state) ? "red" : "grey"}`)}
      ${gnHouse(262, 142, 0.078, fed, uid)}${text(294, 160, this._t("home"), "tn", 13)}${text(294, 175, this._t(fed ? "powered" : "no_power"), `f-${fed ? "green" : "red"}`)}</svg>`;
  }

  _live(m) {
    const figs = [];
    if (m.watts != null && m.running) figs.push(m.rated ? this._fig(this._t("load"), this._fmt((m.watts / m.rated) * 100), "%", m.watts > m.rated * 0.9 ? "red" : m.watts > m.rated * 0.75 ? "amber" : "green", this._t("of", { a: this._fmt(m.watts / 1000, 1), b: `${this._fmt(m.rated / 1000, m.rated % 1000 ? 1 : 0)} kW` }), m.r.power) : this._fig(this._t("load"), this._kw(m.watts), "", "amber", "", m.r.power));
    if (m.fuel) {
      const left = m.fuel.left == null ? "" : this._t("about", { d: this._left(m.fuel.left) });
      figs.push(this._fig(this._t("fuel"), this._fmt(m.fuel.level ?? m.fuel.volume), m.fuel.level == null ? m.fuel.unit : "%", (m.fuel.level ?? 100) <= this._config.fuel_low ? "red" : "blue", left, m.fuel.id));
    }
    if (m.outAt) figs.push(this._fig(this._t("outage"), this._dur(m.now - m.outAt)));
    else if (m.runAt) figs.push(this._fig(this._t("st_running"), this._dur(m.now - m.runAt)));
    const bad = ["failed", "fault", "off"].includes(m.state) || m.bad.includes("alarm") ? `<div class="stack">${this._checkTile(m)}</div>` : "";
    const stop = m.running && m.r.stop ? `<div class="acts">${this._btn("stop", this._t("stop"), "mdi:stop")}</div>` : "";
    return `${bad}${this._flow(m)}${this._figs(figs)}${m.running ? this._loads() : ""}${this._soFar(m)}${stop}`;
  }

  // What the generator feeds: a load with a switch can be paused.
  _loads() {
    const list = this._loadList();
    if (!list.length) return "";
    const tiles = list.map((l) => {
      const w = gnWatts(this._st(l.entity));
      const sw = this._st(l.switch);
      const off = sw?.state === "off";
      const name = l.name || this._st(l.entity || l.switch)?.attributes?.friendly_name || l.entity || l.switch;
      const end = l.essential ? `<span class="tag">${rcEsc(this._t("essential"))}</span>` : rcGone(sw) ? "" : this._btn(off ? "resume" : "pause", this._t(off ? "resume" : "pause"), "", l.switch);
      return this._tile(l.icon || "mdi:power-plug", name, off ? this._t("paused") : w == null ? "–" : this._kw(w), off ? "grey" : "amber", l.entity || l.switch, end);
    });
    return `<div class="sec">${this._title(this._t("feeds"))}<div class="stack">${tiles.join("")}</div></div>`;
  }

  _soFar(m) {
    if (!m.off || !m.runAt) return "";
    const delay = m.runAt - m.outAt;
    const started = delay > 0 && delay < 15 * RC_MIN ? this._dur(delay) : "";
    const rows = (m.past?.[m.r.power] || []).map(([t, s]) => [t, gnWatts({ ...this._st(m.r.power), state: s })]);
    const kwh = rows.length ? gnEnergy(rows, m.outAt, m.now) : null;
    if (!started && kwh == null) return "";
    const figs = [];
    if (started) figs.push(this._fig(this._t("started"), started));
    if (kwh != null) figs.push(this._fig(this._t("supplied"), this._fmt(kwh, 1), "kWh"));
    if (Number(this._config.consumption) > 0) figs.push(this._fig(this._t("used"), this._fmt(((m.now - m.runAt) / RC_HOUR) * Number(this._config.consumption), 1), m.fuel?.unit || "L"));
    return this._fold("sofar", this._t("so_far"), "", () => this._figs(figs));
  }

  _body(m) {
    return m.live ? this._live(m) : this._rest(m);
  }

  _figures(m) {
    if (m.hint) return [];
    const f = m.fuel;
    const fuel = f ? this._fig(this._t("fuel"), this._fmt(f.level ?? f.volume), f.level == null ? f.unit : "%", (f.level ?? 100) <= this._config.fuel_low ? "amber" : "green", "", f.id) : "";
    const battery = m.volts == null ? "" : this._fig(this._t("battery"), this._fmt(m.volts, 1), "V", m.volts < this._config.battery_low ? "amber" : "green", "", m.r.battery);
    const list = [];
    if (m.live) {
      if (m.outAt) list.push(this._fig(this._t("outage"), this._dur(m.now - m.outAt), "", m.running ? "" : "red"));
      if (m.watts != null && m.running) list.push(this._fig(this._t("load"), this._kw(m.watts), "", "amber", "", m.r.power));
      list.push(fuel, m.running ? "" : battery);
    } else {
      list.push(fuel, battery);
      if (m.service) list.push(this._fig(this._t("service"), this._serviceText(m.service), "", m.service.due ? "red" : m.service.soon ? "amber" : "", "", m.service.id));
    }
    return list.filter(Boolean).slice(0, 3);
  }

  // Starting or stopping an engine is asked first; a load is paused at once.
  _act(action, arg) {
    const { test, stop } = this._items.r;
    if (action === "test") this._ask = { text: this._t("ask_test"), label: this._t("test"), run: () => this._press(test) };
    else if (action === "stop") this._ask = { text: this._t("ask_stop"), label: this._t("stop"), run: () => this._press(stop) };
    else rcCall(this._hass, "homeassistant", action === "pause" ? "turn_off" : "turn_on", { entity_id: arg });
  }

  static styles = `${RcSceneCard.base}
    ${Object.entries(GN_LEVEL).map(([s, l]) => `ha-card.lvl-${s} { --c: var(--${{ ok: "green", warn: "amber", info: "blue", bad: "red" }[l]}); }`).join("\n    ")}
    .tag { flex: none; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; color: var(--secondary-text-color); border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); }
    .flow, .year { display: block; width: 100%; height: auto; margin-top: 8px; }
    .flow text { fill: var(--secondary-text-color); font-weight: 500; } .flow text.tn { fill: var(--primary-text-color); font-weight: 600; }
    .f-green { --t: var(--green); } .f-amber { --t: var(--amber); } .f-red { --t: var(--red); } .f-grey { --t: var(--secondary-text-color); }
    .flow [class^="f-"] { fill: var(--t); } .flow text[class^="f-"] { fill: color-mix(in srgb, var(--t) 70%, var(--primary-text-color)); }
    .bx { fill: var(--secondary-background-color, rgba(127,127,127,.08)); stroke-width: 1.5; } .sw { fill: var(--ha-card-background, var(--card-background-color, #fff)); stroke: color-mix(in srgb, var(--primary-text-color) 22%, transparent); stroke-width: 1.5; }
    .s-green { stroke: var(--green); } .s-amber { stroke: var(--amber); } .s-red { stroke: var(--red); } .s-grey { stroke: color-mix(in srgb, var(--primary-text-color) 30%, transparent); }
    .w { fill: none; stroke-width: 2.5; stroke-linecap: round; } .wl { fill: none; stroke-width: 6; stroke-linecap: round; opacity: .65; }
    .hb { fill: var(--amber); opacity: .8; } .year text { font-size: 11px; fill: var(--secondary-text-color); } .year text.now { font-weight: 700; fill: var(--primary-text-color); }
    .ax { stroke: color-mix(in srgb, var(--primary-text-color) 14%, transparent); } .ok, .no { fill: none; stroke-width: 2; stroke-linecap: round; stroke: var(--green); } .no { stroke: var(--red); }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const gnEntity = (name, domain, device_class) => ({ name, selector: { entity: { domain, ...(device_class ? { device_class } : {}) } } });
const gnNumber = (name, min, max, step, unit) => ({ name, selector: { number: { min, max, step, mode: "box", ...(unit ? { unit_of_measurement: unit } : {}) } } });
const gnSchema = (booleans) => (lang) => [
  { name: "device", selector: { device: { multiple: true } } },
  { name: "area", selector: { area: {} } },
  gnEntity("status", ["sensor", "binary_sensor", "input_select"]),
  gnEntity("outage", ["binary_sensor", "sensor", "input_boolean"]),
  gnEntity("power", ["sensor"], "power"),
  gnNumber("rated_power", 0, 500, 0.1, "kW"),
  gnEntity("fuel", ["sensor", "input_number"]),
  gnNumber("tank", 0, 10000, 1),
  gnNumber("consumption", 0, 200, 0.1),
  gnNumber("fuel_price", 0, 100, 0.01),
  gnNumber("fuel_low", 1, 90, 1, "%"),
  gnEntity("battery", ["sensor"], "voltage"),
  gnNumber("battery_low", 6, 28, 0.1, "V"),
  gnEntity("hours", ["sensor"]),
  gnEntity("service", ["sensor", "input_datetime"]),
  gnEntity("test", ["button", "input_button", "script", "switch"]),
  gnEntity("stop", ["button", "input_button", "script"]),
  { name: "loads", selector: { entity: { multiple: true, filter: [{ domain: "sensor", device_class: "power" }] } } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  ...rcBooleans(...booleans),
  { name: "illustration_theme", selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(CD_I18N, lang, `ed_illustration_theme_${value}`) })) } } },
  ...rcAdvanced(CD_I18N, lang, "language"),
];
const GN_HELPERS = ["device", "area", "status", "outage", "rated_power", "fuel", "tank", "consumption", "hours", "service", "test", "loads", "zoom", "language"];
const GN_BOOLEANS = ["show_title", "show_subtitle", "illustration", "animations"];

rcRegister(GeneratorCard, rcEditor({ card: GeneratorCard, helpers: GN_HELPERS, schema: gnSchema(GN_BOOLEANS) }), "Generator Card", "The backup generator, illustrated: ready for an outage, the fuel, the tests and the service, and the power's way home during an outage");

class GeneratorMiniCard extends rcMini(GeneratorCard, "generator-mini-card", "") {}

rcRegister(GeneratorMiniCard, rcEditor({ card: GeneratorMiniCard, helpers: GN_HELPERS, schema: gnSchema([...GN_BOOLEANS, "zoom"]) }), "Generator Mini Card", "The generator at a glance: ready or running, the fuel and the starter battery, with a zoom to the full card");
