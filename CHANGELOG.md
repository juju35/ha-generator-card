# Changelog

## 1.0.3 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.0.2 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.0.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.0.0 - 2026-12-22

### Features
- **Generator Card** (`custom:generator-card`): the backup generator, illustrated. At rest: one tile for **ready for an outage** with the checks that fail, the **fuel** and how long it lasts, the starter battery, the next test and the **service**.
- **During an outage**: the power flow from the generator to the home, the **load** against the rated power, the fuel left, what it feeds with a *Pause* button per load, and *Did not start* when the engine stays still.
- Foldable sections: the **last 12 months** with the months it never ran, the **maintenance** by hours, the outage so far.
- **Test and stop** buttons, always asked first.
- **Illustrated header**: the house, the generator and the power pole; the storm and the smoke during an outage; night with a dark theme.
- **Auto-discovery** with Rehlko, Generac, Genmon over MQTT and any generator named so, every role settable by hand.
- **Generator Mini Card** (`custom:generator-mini-card`): the fuel, the battery and the service, or the outage, the load and the fuel, with a zoom to the full card.
- Visual editor for both cards, light and dark themes, 22 languages.
