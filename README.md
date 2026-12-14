# Sportlink Club Viewer — WordPress Plugin

Een WordPress-plugin die het [ClubInfoBoard](https://github.com/PatrickSt1991/Sportlink.Club.Info.Viewer) wedstrijdscherm naar elke WordPress-site brengt. Toon live wedstrijdschema's, uitslagen en voorwedstrijdinformatie over kleedkamers en velden op elke pagina of elk bericht via shortcodes.

## Functies

- Live wedstrijdschema en uitslagen via de Sportlink API, Sportlink Proxy of Nevobo (volleybal)
- Voorwedstrijdinformatie: kleedkamerverdeling en veldindeling
- Stand van één team (`[sportlink_standing_display]`)
- Standen-overzicht: meerdere elftallen naast elkaar op één pagina (`[sportlink_standings_overview]`)
- Automatisch wisselen tussen schema en uitslagen
- Volgende wedstrijd per team, een uitslagenpagina met filters en een teampagina met tabbladen
- Themasysteem met vier stijlen (Klassiek, Modern, Compact, Donker), clubkleuren, lettertype, hoekafronding en licht/donker/automatisch, met live voorbeeld
- Drie weergaven per onderdeel: tabel, kaarten of lijst
- Clublogo's van tegenstanders worden lokaal gecachet, met initialen als er geen logo is
- Aanpasbaar kleurenschema voor de klassieke tabel (5 kolommen, achtergrond + tekst per kolom)
- Sponsorafbeeldingenbalk (maximaal 13 afbeeldingen, uit de mediabibliotheek of via URL)
- Aangepaste achtergrondafbeelding via de WordPress-mediabibliotheek
- Volledige configuratie via een native WordPress-beheerpagina
- Gegevens worden door de server opgehaald en gecachet (`/wp-json/scv/v1/`): inloggegevens komen nooit in de browser en Sportlink wordt maar één keer per interval bevraagd
- Shortcode-attributen om per pagina af te wijken van de instellingen
- Updates verschijnen automatisch op de Plugins-pagina (vanaf GitHub-releases)
- Uitbreidbaar met hooks, CSS-variabelen, CSS-klassen en data-attributen (zie [Uitbreiden](#uitbreiden))
- Geen externe afhankelijkheden buiten de plugin zelf

## Vereisten

- WordPress 5.9 of hoger
- PHP 7.4 of hoger
- Een actieve Sportlink API client-ID, Sportlink Proxy-inloggegevens of een Nevobo-clubidentificatie

## Installatie

1. Download de nieuwste release-zip vanaf de [Releases](https://github.com/PatrickSt1991/Sportlink.Club.Info.Viewer.WordPress/releases)-pagina.
2. Ga in het WordPress-beheer naar **Plugins → Nieuwe plugin → Plugin uploaden**.
3. Upload de zip en klik op **Plugin activeren**.
4. Navigeer naar **Instellingen → Sportlink Viewer** en doorloop de installatie.

## Configuratie

De instellingenpagina heeft vier tabbladen:

### Instellingen (Algemeen)

| Instelling | Omschrijving |
|---|---|
| Sport | Kies je sport (Voetbal, Basketbal, Korfbal, Volleybal, Waterpolo, Hockey België, Handbal, Soft- en Honkbal) |
| Verbindingstype | Sportlink API, Sportlink Proxy of Nevobo Proxy |
| Client ID | Je Sportlink API client-ID (alleen bij Sportlink API) |
| Gebruikersnaam / Wachtwoord | Sportlink-app-inloggegevens (alleen bij Sportlink Proxy) |
| Club identifier | Je Nevobo-clubcode, bijv. `NELO123` (alleen bij Nevobo Proxy) |
| Club ophalen | Beschikbare clubs ophalen en je club kiezen uit de vervolgkeuzelijst |
| Programma dagen | Hoeveel dagen vooruit geplande wedstrijden worden getoond (standaard 7) |
| Uitslag dagen | Hoeveel dagen terug uitslagen worden getoond (standaard 7) |
| Voorwedstrijd verversing | Automatisch verversingsinterval in seconden voor het voorwedstrijdscherm (standaard 15) |
| Scherm automatisch wisselen | Automatisch wisselen tussen schema en uitslagen na 2 scrollcycli in- of uitschakelen |
| Sponsors weergeven | De sponsorafbeeldingenbalk tonen |
| Achtergrondafbeelding | URL van de achtergrondafbeelding (kies uit de mediabibliotheek of voer direct in) |
| Debug modus | Ruwe API-antwoorden naar de browserconsole loggen (F12) |

#### Team standen (één team)

Voor de shortcode `[sportlink_standing_display]`:

| Instelling | Omschrijving |
|---|---|
| Standen weergeven | Schakelt de stand-functionaliteit aan/uit |
| Team | Kies het team waarvan je de stand wilt tonen (klik eerst **Teams ophalen**) |
| Competitie | Kies de competitie/poule waarin het team speelt |

#### Standen overzicht (meerdere elftallen)

Voor de shortcode `[sportlink_standings_overview]` — toont de standen van meerdere elftallen naast elkaar in een raster.

| Instelling | Omschrijving |
|---|---|
| Aantal kolommen | Automatisch (responsief, zoveel mogelijk naast elkaar) of een vast aantal van 1–6 kolommen |
| Volledige paginabreedte | Breekt uit het inhoudsgebied van het thema zodat het overzicht de volledige paginabreedte gebruikt (handig als je thema een smalle inhoudsbreedte heeft). Schakel uit als dit problemen geeft, bijv. bij een sidebar |
| Elftallen | Repeatbare lijst — voeg per elftal een team + competitie toe via de twee dropdowns. Klik **+ Elftal toevoegen** voor extra rijen, of het prullenbakje om een rij te verwijderen |

Teams die in meerdere competities spelen (bijv. beker én reguliere competitie) worden in de team-dropdown als één keuze getoond — bij het kiezen van een competitie zie je alle pools waarin dat team speelt.

### Stijl

**Thema** — bovenaan het tabblad, met een live voorbeeld (met voorbeeldgegevens) dat meeverandert terwijl je kiest:

| Instelling | Omschrijving |
|---|---|
| Stijl | **Klassiek** (de vertrouwde tabel op een schermvullende achtergrond, standaard), **Modern** (kaarten met afgeronde hoeken), **Compact** (dichte lijst, handig in een zijbalk) of **Donker** (kaarten op een donkere achtergrond) |
| Licht of donker | Licht, donker of automatisch (volgt de instelling van de bezoeker). Donker is altijd donker |
| Clubkleuren | Primaire kleur en accentkleur. De tekstkleur erop wordt automatisch gekozen zodat het contrast aan WCAG AA voldoet |
| Lettertype | Standaard, het lettertype van je WordPress-thema, schreef, afgerond of smal. Er worden geen externe lettertypen geladen |
| Hoekafronding | 0–32 px; leeg laat de stijl beslissen |
| Standaardweergave | Tabel, kaarten of lijst; "Volgt de stijl" kiest tabel bij Klassiek, kaarten bij Modern/Donker en lijst bij Compact |
| Vermelding | De regel "Powered by Sportlink Club Viewer" onder de weergaven (standaard aan) |

**Kolommen** — achtergrond- en tekstkleur, breedte en zichtbaarheid van de vijf kolommen van de klassieke tabel. De andere stijlen kleuren de tabel met je clubkleuren.

Bestaande installaties houden na de update de stijl Klassiek en zien er hetzelfde uit.

### Sponsors

Voeg sponsorafbeeldingen toe vanuit de WordPress-mediabibliotheek of via een directe URL. Maximaal 13 sponsors.

### Support

Bevat een Ko-fi QR-code en knop om de ontwikkelaar te steunen, een link naar GitHub voor bugs of feature-verzoeken, en het huidige plugin-versienummer.

## Shortcodes

| Shortcode | Omschrijving |
|---|---|
| `[sportlink_match_display]` | Wedstrijdschema voor de komende *n* dagen; schakelt automatisch over naar uitslagen na 2 scrollcycli (indien ingeschakeld) |
| `[sportlink_prematch_display]` | Voorwedstrijdinformatie (kleedkamers + veld) voor wedstrijden die binnen de komende 3 uur beginnen |
| `[sportlink_standing_display]` | Stand van één team in zijn competitie/poule (configureer onder **Team standen**) |
| `[sportlink_standings_overview]` | Standen van meerdere elftallen naast elkaar in een raster, voor een overzichtspagina (configureer onder **Standen overzicht**) |
| `[sportlink_next_match]` | Eén kaart per team met de volgende wedstrijd: logo's, datum en tijd, tegenstander, thuis/uit en optioneel een vrije tekst (bijv. de wedstrijdbalsponsor) |
| `[sportlink_results_page]` | Uitslagenpagina met filters op team, thuis/uit en periode (7/14/30 dagen of alles) |
| `[sportlink_team_page team="JO11-1"]` | Teampagina met de tabbladen Overzicht, Programma, Uitslagen en Stand |

**Tip:** gebruik een paginasjabloon op volledige breedte of zonder kop- en voettekst voor een strak weergaveschermformaat.

### Shortcode-attributen

Alle attributen zijn optioneel; zonder attribuut geldt de opgeslagen instelling.

| Shortcode | Attributen |
|---|---|
| `[sportlink_match_display]` | `days="14"` `results_days="30"` `height="700"` `switch="no"` `sponsors="no"` |
| `[sportlink_prematch_display]` | `refresh="10"` `height="600"` `sponsors="no"` |
| `[sportlink_standing_display]` | `team="123"` `pool="456"` `height="600"` |
| `[sportlink_standings_overview]` | `columns="3"` `full_width="no"` `height="500"` |
| `[sportlink_next_match]` | `team="JO11-1, Heren 1"` `text="Wedstrijdbal: Bakkerij Jansen"` `limit="4"` |
| `[sportlink_results_page]` | `team="JO11-1"` (voorselectie) `period="7"` / `14` / `30` / `all` |
| `[sportlink_team_page]` | `team="JO11-1"` (verplicht) `pool="123456"` `team_id="789"` |

Alle shortcodes (en het blok) accepteren daarnaast:

| Attribuut | Waarden | Omschrijving |
|---|---|---|
| `theme` | `classic` `modern` `compact` `dark` | Overschrijft de stijl uit de instellingen |
| `layout` | `table` `cards` `list` | Weergave van programma, uitslagen en voorwedstrijdinformatie |
| `mode` | `light` `dark` `auto` | Licht of donker |
| `title` | tekst, of `no` | Eigen titel boven de weergave, of `no` om hem te verbergen |

Een teamnaam in `team` hoeft niet volledig te zijn: `JO11-1` vindt ook "VV Jouw Club JO11-1". De teampagina toont het tabblad **Stand** als je `pool` meegeeft of als het team in de lijst **Standen overzicht** staat. Meerdere shortcodes op één pagina mogen elk een eigen stijl hebben.

In het blok **Sportlink Club Viewer** kies je hetzelfde via de zijbalk (scherm, team, vrije tekst, thema en weergave).

## Hoe de gegevens worden opgehaald

De weergaven halen hun gegevens op bij de REST API van je eigen site (`/wp-json/scv/v1/program`, `/results`, `/prematch`, `/standings/{pool}`, `/logo/{bucket}/{hash}`, `/remote-logo/{key}`). WordPress haalt de gegevens bij Sportlink of Nevobo op en cachet ze: programma 5 minuten, uitslagen 10 minuten, standen 15 minuten, kleedkamerindeling 30 seconden. Teamlogo's (ook die van tegenstanders via de Sportlink API en Nevobo) worden één keer opgehaald en in `wp-content/uploads/scv-logos/` bewaard. Logo's komen alleen van bekende logodiensten (zie `scv_logo_hosts`); is er geen logo, dan toont de weergave de initialen van de club.

Instellingen opslaan leegt de cache automatisch; op het tabblad **Support** staat ook een knop **Cache legen**. Blokkeert een beveiligingsplugin de REST API voor bezoekers, sta dan de namespace `scv/v1` toe.

## Uitbreiden

Je kunt op de plugin voortbouwen zonder hem aan te passen. Een werkend voorbeeld van alles hieronder staat in [`examples/scv-example-addon`](examples/scv-example-addon).

### PHP-hooks

| Hook | Type | Argumenten | Waarvoor |
|---|---|---|---|
| `scv_shortcode_atts` | filter | `$atts`, `$tag` | Attributen van een shortcode of blok aanpassen, bijv. standaardwaarden per shortcode |
| `scv_vue_config` | filter | `$config`, `$app_type` | De volledige configuratie die naar de front-end gaat (thema, kleuren, teams, …) |
| `scv_before_render` | actie | `$app_type`, `$config` | HTML echoën vlak vóór een weergave |
| `scv_after_render` | actie | `$app_type`, `$config` | HTML echoën vlak ná een weergave |
| `scv_match_data` | filter | `$data`, `$type`, `$connection` | Ruwe wedstrijdgegevens (`program`, `results`, `prematch`) vóór ze naar de browser gaan; draait na de cache |
| `scv_standings_data` | filter | `$data`, `$pool`, `$connection` | Ruwe standgegevens, idem |
| `scv_logo_hosts` | filter | `$hosts` | Domeinen waarvan clublogo's gedownload mogen worden (`.domein.nl` = inclusief subdomeinen) |
| `scv_cors_proxy` | filter | `$url` | De proxy voor de Sportlink-app-API |

`$app_type` is `match-display`, `prematch-display`, `standing-display`, `standings-overview`, `next-match`, `results-page` of `team-page`.

### CSS-variabelen

Alle kleuren, lettertypen, afrondingen, afstanden en schaduwen zijn CSS-variabelen op `.scv-display-wrapper`. Overschrijf ze vanuit je thema, eventueel per stijl:

```css
.scv-display-wrapper[data-scv-theme="modern"] {
  --scv-radius: 20px;
  --scv-gap: 20px;
}
```

De belangrijkste: `--scv-primary`, `--scv-accent` (met `-contrast` voor de tekstkleur erop), `--scv-surface`, `--scv-surface-alt`, `--scv-text`, `--scv-text-muted`, `--scv-border`, `--scv-font`, `--scv-font-size`, `--scv-radius`, `--scv-gap`, `--scv-shadow`, `--scv-win`, `--scv-loss`, `--scv-draw` en voor de klassieke tabel `--scv-col-{left,left-mid,mid,right-mid,right}-{bg,text}` en `--scv-own-bg`/`--scv-own-text`. De volledige lijst staat bovenaan `vue-app/src/style.css`. Clubkleuren, lettertype en afronding uit de instellingen komen als inline variabelen binnen; gebruik `!important` als je die vanuit CSS wilt overschrijven.

### Klassen en data-attributen

| Selector | Betekenis |
|---|---|
| `.scv-app--{app_type}`, `[data-scv-app]` | De container van een shortcode |
| `[data-scv-theme]`, `[data-scv-layout]`, `[data-scv-scheme="dark"]` | Actieve stijl, weergave en licht/donker |
| `.scv-match`, `.scv-match--program/--results/--prematch` | Eén wedstrijd, in elke weergave |
| `.scv-match--thuis` / `--uit` | Thuis- of uitwedstrijd van je club |
| `.scv-match--winst` / `--verlies` / `--gelijk` | Uitslag vanuit je club gezien |
| `[data-team]`, `[data-match-id]`, `[data-kant]`, `[data-resultaat]` | Eigen team, wedstrijd-id, `thuis`/`uit`, `winst`/`verlies`/`gelijk` |
| `.scv-card`, `.scv-list-item`, `.matchEntry` | Kaart, lijstregel, tabelrij |
| `.scv-standing-row--own`, `[data-position]` | Eigen team in de stand, positie |

### JavaScript

Elke weergave stuurt na het laden het event `scv:mounted` (bubbelt naar `document`, `detail = { appType, config }`). Laad je inhoud later in de pagina (AJAX), mount de nieuwe weergaven dan met `window.SportlinkClubViewer.mount(element)`.

## Bouwen vanuit broncode

De Vue 3-frontend bevindt zich in `vue-app/`. Bouw de bundel opnieuw na het maken van wijzigingen:

```bash
cd vue-app
npm install
npm test
npm run build
```

De CI controleert dat `assets/dist/` overeenkomt met de broncode; commit de gebouwde bestanden dus mee.

De gecompileerde bestanden worden weggeschreven naar `assets/dist/` en samen met de PHP-bronbestanden opgeslagen, zodat een Node.js-omgeving niet vereist is voor een standaardinstallatie.

## Vermelding

Onder de weergaven staat standaard een kleine regel "Powered by Sportlink Club Viewer" met een link naar dit project. Je kunt hem uitzetten op het tabblad **Stijl**, maar het wordt erg gewaardeerd als je hem laat staan of de plugin ergens op je site noemt. Zo vinden andere clubs hem ook.

## Steun de ontwikkeling

Vind je deze plugin nuttig? Trakteer me dan op een biertje via [Ko-fi](https://ko-fi.com/patrickst) — dit project wordt in mijn vrije tijd onderhouden.

## Licentie

MIT — vrij te gebruiken, aan te passen en te verspreiden.
