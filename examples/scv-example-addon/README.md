# Voorbeeld-add-on voor Sportlink Club Viewer

Een kleine plugin die laat zien hoe je op Sportlink Club Viewer voortbouwt zonder de plugin zelf aan te passen. Elk voorbeeld in `scv-example-addon.php` staat los; kopieer wat je nodig hebt.

| Bestand | Wat het laat zien |
|---|---|
| `scv-example-addon.php` | Alle PHP-hooks: `scv_shortcode_atts`, `scv_vue_config`, `scv_before_render`, `scv_after_render`, `scv_match_data`, `scv_standings_data`, `scv_logo_hosts` |
| `example.css` | Restylen met de `--scv-*` variabelen, de klassen `.scv-match--thuis`/`--winst` en `data-team` |
| `example.js` | Het front-end event `scv:mounted` en `window.SportlinkClubViewer.mount()` |

Installeren: kopieer de map `scv-example-addon` naar `wp-content/plugins/` en activeer de plugin. De volledige lijst met hooks staat in de [README van de plugin](../../README.md#uitbreiden).
