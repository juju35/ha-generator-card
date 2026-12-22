// The mock house of the screenshots and animations: a diesel generator with its tank, its battery, its hour counter and
// the grid, at rest, during an outage, after a failed start or with a service due, and the recorder's answers. The clock
// is fixed, so that a capture only changes when the card does.
export const MIN = 60 * 1000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;
export const NOW = new Date(2026, 11, 22, 19, 16).getTime();
const st = (entity_id, state, attributes = {}, changed = NOW - DAY) => ({ entity_id, state: String(state), attributes, last_changed: new Date(changed).toISOString() });

export const pageScript = () => `(() => {
  const N = ${NOW};
  const R = Date;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [N])); }
    static now() { return N; }
  };
  window.__ws = async function (msg) {
    return (msg.type === "history/history_during_period" ? this.__ws?.history : this.__ws?.stats) ?? {};
  };
})();`;

const G = "sensor.generator_";
const OUT = NOW - 72 * MIN;
const months = [2.4, 4.5, 0.3, 0.3, 0.8, 0.3, 1.5, 0, 0.3, 2.9, 6.2, 2.2];

// `scene`: ready, outage, failed, service.
export const setup = (s) => {
  const out = ["outage", "failed"].includes(s.scene);
  const run = s.scene === "outage";
  const status = run ? "Running" : s.scene === "failed" ? "Cranking" : "Ready";
  const states = Object.fromEntries(
    [
      st(`${G}status`, s.scene === "failed" ? "Ready" : status, { friendly_name: "Generator Status" }, run ? OUT + 9000 : NOW - DAY),
      st("binary_sensor.generator_outage", out ? "on" : "off", { friendly_name: "Generator Outage" }, s.scene === "failed" ? NOW - 6 * MIN : OUT),
      st("binary_sensor.generator_auto_run", "on", { friendly_name: "Generator Auto run" }),
      st("binary_sensor.generator_alarm", "off", { friendly_name: "Generator Alarm", device_class: "problem" }),
      st(`${G}output_power`, run ? 3.8 : 0, { friendly_name: "Generator Output power", device_class: "power", unit_of_measurement: "kW" }),
      st(`${G}rated_power`, 10, { friendly_name: "Generator Rated power", device_class: "power", unit_of_measurement: "kW" }),
      st(`${G}fuel_level`, run ? 71 : 78, { friendly_name: "Generator Fuel level", unit_of_measurement: "%" }),
      st(`${G}battery_voltage`, s.scene === "failed" ? 10.8 : 12.9, { friendly_name: "Generator Battery voltage", device_class: "voltage", unit_of_measurement: "V" }),
      st(`${G}coolant_temperature`, run ? 82 : 38, { friendly_name: "Generator Coolant temperature", device_class: "temperature", unit_of_measurement: "°C" }),
      st(`${G}run_hours`, 214, { friendly_name: "Generator Run hours", device_class: "duration", unit_of_measurement: "h" }),
      st(`${G}hours_until_service`, s.scene === "service" ? -3 : 142, { friendly_name: "Generator Hours until service", device_class: "duration", unit_of_measurement: "h" }),
      st(`${G}next_exercise`, new Date(2027, 0, 2, 10, 0).toISOString(), { friendly_name: "Generator Next exercise", device_class: "timestamp" }),
      st("button.generator_start_exercise", "unknown", { friendly_name: "Generator Start exercise" }),
      st("button.generator_stop_generator", "unknown", { friendly_name: "Generator Stop generator" }),
      st("sensor.heat_pump_power", 2100, { friendly_name: "Heat pump", device_class: "power", unit_of_measurement: "W" }),
      st("switch.heat_pump", "on", { friendly_name: "Heat pump" }),
      st("sensor.borehole_pump_power", 900, { friendly_name: "Borehole pump", device_class: "power", unit_of_measurement: "W" }),
      st("switch.borehole_pump", "on", { friendly_name: "Borehole pump" }),
      st("sensor.kitchen_power", 800, { friendly_name: "Fridge, lights, sockets", device_class: "power", unit_of_measurement: "W" }),
    ].map((x) => [x.entity_id, x]),
  );
  const at = (t, v) => ({ s: String(v), lu: t / 1000 });
  const history = {
    [`${G}status`]: [at(NOW - 9 * DAY, "Ready"), at(NOW - 8 * DAY, "Running"), at(NOW - 8 * DAY + 112 * MIN, "Ready"), ...(run ? [at(OUT + 9000, "Running")] : [])],
    "binary_sensor.generator_outage": [at(NOW - 9 * DAY, "off"), ...(out ? [at(s.scene === "failed" ? NOW - 6 * MIN : OUT, "on")] : [])],
    [`${G}output_power`]: [at(NOW - 9 * DAY, 0), ...(run ? [at(OUT + 9000, 3.6), at(OUT + 30 * MIN, 4.1), at(NOW - 12 * MIN, 3.8)] : [])],
  };
  const stats = { [`${G}run_hours`]: months.map((change, i) => ({ start: new Date(2026, i, 1).getTime(), change })) };
  return {
    hass: {
      language: "en",
      locale: { language: "en", time_format: "24" },
      config: { currency: "€", unit_system: { temperature: "°C", volume: "L" } },
      areas: { garden: { area_id: "garden", name: "Garden" } },
      devices: { gen: { id: "gen", name: "Generator", area_id: "garden" } },
      entities: Object.fromEntries(Object.keys(states).map((id) => [id, { entity_id: id, device_id: id.includes("generator") ? "gen" : null, platform: "mqtt" }])),
      states,
      __ws: { history, stats },
    },
    config: {
      tank: 200,
      consumption: 2,
      fuel_price: 1.69,
      maintenance: [
        { name: "Oil and filter", icon: "mdi:oil", every: 100, at: 156 },
        { name: "Air filter", icon: "mdi:air-filter", every: 300, at: 0 },
      ],
      loads: [
        { entity: "sensor.heat_pump_power", switch: "switch.heat_pump", icon: "mdi:heat-pump" },
        { entity: "sensor.borehole_pump_power", switch: "switch.borehole_pump", icon: "mdi:water-pump" },
        { entity: "sensor.kitchen_power", icon: "mdi:fridge", essential: true },
      ],
      ...s.config,
    },
    open: s.open,
  };
};
