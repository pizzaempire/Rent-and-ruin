# Rent & Ruin — UI foundation (v0.1)

**Approved direction:** duplicate Pizza Rivals' visual system for the first Rent & Ruin build, not a redesign. Use the original palette, typography, spacing, menu layouts, panels, and artwork where it is game-neutral.

Source: Pizza Rivals v0.8.7, `pizzaempire/pizza-empire` main, `index.html` blob `2ac35512f5a6f02efe201fbc98ff391b7ff0ad50` and `art-087.js` blob `8f247f954d5199909149b7374f4570bc9e004289`.

## Imported files

- `ui/pizza-rivals-theme.css` — original first stylesheet, including the full v0.8.7 cascade, portrait/responsive shell, gold-edged panels, ClockTock posts, type, metrics, forms, overlays, navigation, and embedded illustrated button textures.
- `ui/shared-menu-art.js` — original WebP sprites for New Game, Load Game, Remove Ads, Settings, Map, Next Month, Achievements, Business Performance, Career Statistics and side Settings. Exposes `SHARED_UI_ART` (classic script).

## Build integration

Load the CSS and JS before Rent & Ruin-specific overrides and game scripts:

```html
<link rel="stylesheet" href="ui/pizza-rivals-theme.css">
<script src="ui/shared-menu-art.js"></script>
```

Reuse the source conventions: `#shell`, `.top`, `.topline`, `.brand`, `.cash`, `.stats`, `.viewport`, `.tabs`, `.tab`, `.next`, `.sheet`, `.sheethead`, `.card`, `.metric`, `.action`, `.secondary`, `.danger`, `.investment`, `#welcomeFlow`, `.welcome-card`, `.milestone-overlay`, and `.clock-post`. Use real buttons with accessible labels for art-only controls. For example, set the image source to `SHARED_UI_ART.main_new_game`. Primary textured action styling is applied to `#shell .sheet button.action`, milestones, and welcome controls. The map and tab styles expect illustrated icons; use the shared sprites where appropriate. Legacy `.overlay` is deliberately hidden by the source cascade; use the welcome or milestone overlay pattern instead.

## Colours (as in source)

| Use | Colour |
| --- | --- |
| Ink | #17362f |
| Header gradient | #173e33 → #27604b |
| Paper | #fff9ed |
| Panel gradient | #fff9e9 → #f1e3c9 |
| Gold panel border | #a88954 |
| Positive | #218a5b |
| Danger | #c54843 |
| Accent | #e86c3d |

## Deferred

New Rent & Ruin logo, loading/menu background, Toronto map, property illustrations, and property-specific navigation icons are not part of this import. Do not carry over Pizza Rivals' branded backgrounds, restaurant graphics, city art, or pizza gameplay. No gameplay code or playable v0.1 build has been added in this UI-only change. Keep any new visual override separate so the original theme remains the reference.
