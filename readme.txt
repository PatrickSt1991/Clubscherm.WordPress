=== Sportlink Club Viewer ===
Contributors: patrickst1991
Tags: sportlink, nevobo, voetbal, wedstrijdprogramma, uitslagen, standen, sportvereniging
Requires at least: 5.9
Tested up to: 6.9
Requires PHP: 7.4
Stable tag: 1.2.0
License: MIT
License URI: https://opensource.org/licenses/MIT

Toon het wedstrijdprogramma, uitslagen, kleedkamerindeling en standen van je sportvereniging (Sportlink of Nevobo) op je WordPress-site.

== Description ==

Sportlink Club Viewer brengt het [ClubInfoBoard](https://github.com/PatrickSt1991/Sportlink.Club.Info.Viewer) wedstrijdscherm naar WordPress. Plaats een shortcode of het blok "Sportlink Club Viewer" op een pagina en je bezoekers zien live:

* het wedstrijdprogramma van de komende dagen
* de uitslagen van de afgelopen dagen
* kleedkamer- en veldindeling voor de thuiswedstrijden van vandaag
* de stand van één team, of een overzicht van meerdere elftallen naast elkaar
* de volgende wedstrijd van elk team, een uitslagenpagina met filters en een teampagina

Kies een stijl die bij je site past: Klassiek (de vertrouwde tabel), Modern (kaarten), Compact of Donker, met je eigen clubkleuren en een live voorbeeld in de instellingen. Per shortcode kies je tabel, kaarten of lijst.

Ondersteunde databronnen: Sportlink Club.DataService (client ID), de Sportlink-app (gebruikersnaam en wachtwoord) en de publieke Nevobo API (volleybal).

**Gebouwd voor WordPress**

* Alle gegevens worden door de server opgehaald en gecachet. Inloggegevens komen nooit in de browser van een bezoeker terecht en Sportlink wordt maar één keer per interval bevraagd, hoeveel bezoekers je ook hebt.
* Instellingen via een normale WordPress-beheerpagina met de mediabibliotheek voor achtergrond en sponsors.
* Shortcode-attributen om per pagina af te wijken van de instellingen.
* Updates verschijnen gewoon op je Plugins-pagina.
* Bij verwijderen ruimt de plugin al zijn opties en cache op.
* Uitbreidbaar met hooks, CSS-variabelen en CSS-klassen; zie de README en de voorbeeld-add-on op GitHub.

**Vermelding**

Onder de weergaven staat een kleine, uitschakelbare regel "Powered by Sportlink Club Viewer". Laat je hem staan of noem je de plugin op je site, dan vinden andere clubs hem ook. Dank je wel!

== Installation ==

1. Download de nieuwste zip van de [releasepagina](https://github.com/PatrickSt1991/Sportlink.Club.Info.Viewer.WordPress/releases/latest).
2. Ga naar **Plugins → Nieuwe plugin → Plugin uploaden**, upload de zip en activeer de plugin.
3. Ga naar **Instellingen → Sportlink Viewer**, kies je sport en verbindingstype en test de verbinding.
4. Plaats `[sportlink_match_display]` (of een van de andere shortcodes) op een pagina.

== Shortcodes ==

* `[sportlink_match_display days="14" results_days="30" height="700" switch="no" sponsors="no"]`
* `[sportlink_prematch_display refresh="10" height="600"]`
* `[sportlink_standing_display team="123" pool="456"]`
* `[sportlink_standings_overview columns="3" full_width="no"]`
* `[sportlink_next_match team="JO11-1, Heren 1" text="Wedstrijdbal: Bakkerij Jansen" limit="4"]`
* `[sportlink_results_page team="JO11-1" period="30"]`
* `[sportlink_team_page team="JO11-1" pool="123456"]`

Elke shortcode accepteert ook `theme="classic|modern|compact|dark"`, `layout="table|cards|list"`, `mode="light|dark|auto"` en `title="…"` (of `title="no"`).

Alle attributen zijn optioneel (behalve `team` bij de teampagina); zonder attribuut geldt de opgeslagen instelling.

== Frequently Asked Questions ==

= De weergave blijft op "laden" staan =

De weergaven halen hun gegevens op via de REST API van je site (`/wp-json/scv/v1/`). Sommige beveiligingsplugins blokkeren de REST API voor niet-ingelogde bezoekers; sta de namespace `scv/v1` toe. Op **Instellingen → Sportlink Viewer → Support** staat een link naar het statusadres om dit te controleren.

= Hoe snel zie ik wijzigingen uit Sportlink? =

Het programma wordt 5 minuten gecachet, uitslagen 10 minuten, standen 15 minuten en de kleedkamerindeling 30 seconden. Met **Cache legen** op het tabblad Support worden de gegevens direct opnieuw opgehaald.

= Waar worden teamlogo's opgeslagen? =

In `wp-content/uploads/scv-logos/`. Ze worden één keer opgehaald en daarna van je eigen site geserveerd. Heeft een club geen logo, dan tonen de kaarten en lijsten de initialen van de club.

= Ziet mijn site er na de update anders uit? =

Nee. Bestaande installaties houden de stijl Klassiek. Nieuw is alleen de regel "Powered by Sportlink Club Viewer" onder de weergaven, die je op het tabblad Stijl kunt uitzetten.

== Changelog ==

= 1.2.0 =
* Themasysteem: alle kleuren, lettertypen, afrondingen, afstanden en schaduwen zijn CSS-variabelen (`--scv-*`).
* Vier stijlen: Klassiek (standaard, de bestaande look), Modern, Compact en Donker; licht, donker of automatisch.
* Clubkleuren, lettertype en hoekafronding in de instellingen, met een live voorbeeld; tekst op clubkleuren voldoet altijd aan WCAG AA.
* Weergaven tabel, kaarten en lijst via `layout=""`, stijl per shortcode via `theme=""`; ook in het blok.
* Nieuwe shortcodes: `[sportlink_next_match]`, `[sportlink_results_page]` en `[sportlink_team_page]`.
* Clublogo's van tegenstanders (Sportlink API, Nevobo) worden in de uploads-map gecachet; zonder logo verschijnen initialen.
* Meerdere shortcodes op één pagina werken nu elk met hun eigen instellingen.
* Nieuwe hooks: `scv_shortcode_atts`, `scv_before_render`, `scv_after_render`, `scv_match_data`, `scv_standings_data` en `scv_logo_hosts`; front-end event `scv:mounted`.
* CSS-klassen en data-attributen voor thuis/uit, winst/verlies/gelijk en het eigen team.
* Optionele regel "Powered by Sportlink Club Viewer" (vervangt de copyrightregel in de sponsorbalk).
* De bundel lekt geen globale variabelen meer naar `window`.

= 1.1.1 =
* Vue bijgewerkt naar 3.5.44 (advisory GHSA-g2v6-rqmx-r4w6 in @vue/server-renderer; de plugin gebruikt geen server-side rendering, maar de afhankelijkheid is nu schoon).

= 1.1.0 =
* Gegevens worden nu op de server opgehaald en gecachet via `wp-json/scv/v1`; inloggegevens en API-sleutels staan niet meer in de pagina.
* Teamlogo's worden in de uploads-map gecachet.
* Automatische updates vanaf GitHub-releases.
* Shortcode-attributen voor dagen, hoogte, wisselen, sponsors, team en competitie.
* Knop "Cache legen" en REST-status op het tabblad Support.
* Blok-optie voor het standenoverzicht.
* Kleedkamerinformatie voor voetbal via Sportlink Proxy werkte niet (verkeerde host).
* Nevobo-clublijst toonde maar 600 van de 1744 verenigingen.
* "Test verbinding" voor Sportlink API gaf altijd een fout.
* Scrollen stopte na twee rondes op het programmascherm.
* Opruimen bij verwijderen van de plugin (`uninstall.php`).

= 1.0.5 =
* Vorige release.
