<?php
/**
 * Plugin Name:       Sportlink Club Viewer — Voorbeeld-add-on
 * Description:       Laat zien hoe je op Sportlink Club Viewer voortbouwt met hooks, CSS-klassen en front-end events. Kopieer wat je nodig hebt.
 * Version:           1.0.0
 * Requires Plugins:  sportlink-club-viewer
 * Requires PHP:      7.4
 * License:           MIT
 *
 * Installeren: kopieer deze map naar wp-content/plugins/ en activeer
 * "Sportlink Club Viewer — Voorbeeld-add-on". Elk voorbeeld staat los;
 * haal weg wat je niet gebruikt.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/*
 * 1. scv_shortcode_atts (filter)
 *    Standaardwaarden per shortcode. Hier: de volgende-wedstrijdkaarten tonen
 *    altijd een sponsorregel, tenzij de shortcode zelf text="…" meegeeft.
 */
add_filter( 'scv_shortcode_atts', function ( array $atts, string $tag ) {
    if ( $tag === 'sportlink_next_match' && $atts['text'] === '' ) {
        $atts['text'] = 'Wedstrijdbal aangeboden door Bakkerij Jansen';
    }
    return $atts;
}, 10, 2 );

/*
 * 2. scv_vue_config (filter)
 *    De volledige configuratie die naar de front-end gaat. Hier: op de pagina
 *    met slug "jeugd" altijd de stijl Modern met andere clubkleuren.
 */
add_filter( 'scv_vue_config', function ( array $config, string $app_type ) {
    if ( is_page( 'jeugd' ) ) {
        $config['theme']        = 'modern';
        $config['primaryColor'] = '#0f766e';
        $config['accentColor']  = '#facc15';
    }
    return $config;
}, 10, 2 );

/*
 * 3. scv_before_render / scv_after_render (acties)
 *    Echo HTML vlak voor of na een weergave.
 */
add_action( 'scv_before_render', function ( string $app_type, array $config ) {
    if ( $app_type === 'next-match' ) {
        echo '<h2 class="scv-example-heading">Deze week spelen wij</h2>';
    }
}, 10, 2 );

add_action( 'scv_after_render', function ( string $app_type ) {
    if ( $app_type === 'results-page' ) {
        echo '<p class="scv-example-note">Uitslag niet juist? Mail de wedstrijdsecretaris.</p>';
    }
} );

/*
 * 4. scv_match_data (filter)
 *    De ruwe gegevens van Sportlink/Nevobo, vóór ze naar de browser gaan.
 *    Hier: oefenwedstrijden weglaten bij een Sportlink API-koppeling.
 */
add_filter( 'scv_match_data', function ( $data, string $type, string $connection ) {
    if ( $connection !== 'Sportlink API' || ! is_array( $data ) ) {
        return $data;
    }
    return array_values( array_filter( $data, function ( $match ) {
        return strtolower( (string) ( $match['competitiesoort'] ?? '' ) ) !== 'friendly';
    } ) );
}, 10, 3 );

/*
 * 5. scv_standings_data (filter)
 *    De ruwe stand. Hier: een (te) lange teamnaam inkorten bij Sportlink API.
 */
add_filter( 'scv_standings_data', function ( $data, string $pool, string $connection ) {
    if ( $connection !== 'Sportlink API' || ! is_array( $data ) ) {
        return $data;
    }
    foreach ( $data as &$row ) {
        if ( isset( $row['teamnaam'] ) ) {
            $row['teamnaam'] = str_replace( 'Voetbalvereniging ', 'VV ', $row['teamnaam'] );
        }
    }
    unset( $row );
    return $data;
}, 10, 3 );

/*
 * 6. scv_logo_hosts (filter)
 *    Extra domeinen waarvan clublogo's gedownload mogen worden.
 */
add_filter( 'scv_logo_hosts', function ( array $hosts ) {
    $hosts[] = 'cdn.mijnclub.nl';
    return $hosts;
} );

/*
 * 7. CSS en JavaScript
 *    Styling via de --scv-* variabelen, de klassen en data-attributen, en een
 *    script dat reageert op het event "scv:mounted".
 */
add_action( 'wp_enqueue_scripts', function () {
    wp_enqueue_style(
        'scv-example-addon',
        plugins_url( 'example.css', __FILE__ ),
        [ 'scv-viewer' ],
        '1.0.0'
    );
    wp_enqueue_script(
        'scv-example-addon',
        plugins_url( 'example.js', __FILE__ ),
        [],
        '1.0.0',
        true
    );
} );
