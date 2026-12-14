<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class SCV_Shortcodes {

    /** Shortcode tag => front-end app type. */
    const SHORTCODES = [
        'sportlink_match_display'      => 'match-display',
        'sportlink_prematch_display'   => 'prematch-display',
        'sportlink_standing_display'   => 'standing-display',
        'sportlink_standings_overview' => 'standings-overview',
        'sportlink_next_match'         => 'next-match',
        'sportlink_results_page'       => 'results-page',
        'sportlink_team_page'          => 'team-page',
    ];

    /** Full-screen display screens; in the classic look they fill the viewport. */
    const KIOSK_TYPES = [ 'match-display', 'prematch-display', 'standing-display', 'standings-overview' ];

    /** Attributes every shortcode accepts. */
    const COMMON_ATTS = [ 'theme' => '', 'layout' => '', 'mode' => '', 'title' => '' ];

    /** Rendered instances per app type, so every mount point gets a unique id. */
    private static $instances = [];

    public static function init() {
        add_shortcode( 'sportlink_match_display',      [ __CLASS__, 'render_match_display' ] );
        add_shortcode( 'sportlink_prematch_display',   [ __CLASS__, 'render_prematch_display' ] );
        add_shortcode( 'sportlink_standing_display',   [ __CLASS__, 'render_standing_display' ] );
        add_shortcode( 'sportlink_standings_overview', [ __CLASS__, 'render_standings_overview' ] );
        add_shortcode( 'sportlink_next_match',         [ __CLASS__, 'render_next_match' ] );
        add_shortcode( 'sportlink_results_page',       [ __CLASS__, 'render_results_page' ] );
        add_shortcode( 'sportlink_team_page',          [ __CLASS__, 'render_team_page' ] );
    }

    /**
     * [sportlink_match_display]
     * Shows match schedule + results (auto-switches if setting is enabled).
     */
    public static function render_match_display( $atts ) {
        $a = self::atts( [ 'days' => '', 'results_days' => '', 'height' => '', 'switch' => '', 'sponsors' => '' ], $atts, 'sportlink_match_display' );
        return self::render( 'match-display', self::overrides( $a ) );
    }

    /**
     * [sportlink_prematch_display]
     * Shows pre-match room/field information.
     */
    public static function render_prematch_display( $atts ) {
        $a = self::atts( [ 'height' => '', 'refresh' => '', 'sponsors' => '' ], $atts, 'sportlink_prematch_display' );
        return self::render( 'prematch-display', self::overrides( $a ) );
    }

    /**
     * [sportlink_standing_display]
     * Shows the league standings for the configured team.
     */
    public static function render_standing_display( $atts ) {
        $a = self::atts( [ 'team' => '', 'pool' => '', 'height' => '', 'sponsors' => '' ], $atts, 'sportlink_standing_display' );
        return self::render( 'standing-display', self::overrides( $a ) );
    }

    /**
     * [sportlink_standings_overview]
     * Shows multiple league standings side-by-side, one per configured elftal.
     */
    public static function render_standings_overview( $atts ) {
        $a = self::atts( [ 'columns' => '', 'full_width' => '', 'height' => '' ], $atts, 'sportlink_standings_overview' );
        return self::render( 'standings-overview', self::overrides( $a ) );
    }

    /**
     * [sportlink_next_match team="JO11-1, Heren 1" text="Wedstrijdbal: Bakkerij Jansen" limit="4"]
     * One card per team with its next match.
     */
    public static function render_next_match( $atts ) {
        $a = self::atts( [ 'team' => '', 'text' => '', 'limit' => '', 'sponsors' => '' ], $atts, 'sportlink_next_match' );
        return self::render( 'next-match', self::overrides( $a, [ 'team' => [ 'teamName', 'sanitize_text_field' ] ] ) );
    }

    /**
     * [sportlink_results_page team="" period="30"]
     * Results with filters for team, home/away and period.
     */
    public static function render_results_page( $atts ) {
        $a = self::atts( [ 'team' => '', 'period' => '', 'height' => '', 'sponsors' => '' ], $atts, 'sportlink_results_page' );
        return self::render( 'results-page', self::overrides( $a, [ 'team' => [ 'teamName', 'sanitize_text_field' ] ] ) );
    }

    /**
     * [sportlink_team_page team="JO11-1" pool="123456" team_id="789"]
     * Tabs Overzicht, Programma, Uitslagen and Stand for one team.
     */
    public static function render_team_page( $atts ) {
        $a = self::atts( [ 'team' => '', 'pool' => '', 'team_id' => '', 'sponsors' => '' ], $atts, 'sportlink_team_page' );
        return self::render( 'team-page', self::overrides( $a, [
            'team' => [ 'teamName',   'sanitize_text_field' ],
            'pool' => [ 'teamPoolId', 'sanitize_text_field' ],
        ] ) );
    }

    /**
     * Server-side render of the "Sportlink Club Viewer" block.
     */
    public static function render_block( array $attrs ): string {
        $types = [
            'match'              => 'render_match_display',
            'prematch'           => 'render_prematch_display',
            'standings'          => 'render_standing_display',
            'standings-overview' => 'render_standings_overview',
            'next-match'         => 'render_next_match',
            'results-page'       => 'render_results_page',
            'team-page'          => 'render_team_page',
        ];
        $type   = isset( $attrs['displayType'], $types[ $attrs['displayType'] ] ) ? $attrs['displayType'] : 'match';
        $method = $types[ $type ];

        $atts = [];
        foreach ( [ 'layout' => 'layout', 'theme' => 'theme', 'text' => 'text' ] as $attr => $att ) {
            if ( ! empty( $attrs[ $attr ] ) ) $atts[ $att ] = (string) $attrs[ $attr ];
        }
        // "team" is a team name for the newer widgets; the classic standings block uses the settings.
        if ( ! empty( $attrs['team'] ) && in_array( $type, [ 'next-match', 'results-page', 'team-page' ], true ) ) {
            $atts['team'] = (string) $attrs['team'];
        }

        return self::$method( $atts );
    }

    /**
     * shortcode_atts() plus the common attributes and the `scv_shortcode_atts` filter.
     */
    private static function atts( array $defaults, $atts, string $tag ): array {
        $a = shortcode_atts( $defaults + self::COMMON_ATTS, $atts, $tag );

        /**
         * Filter the attributes of a Sportlink Club Viewer shortcode (or block)
         * before they are turned into front-end settings.
         *
         * @param array  $a   Attributes after shortcode_atts(), all strings.
         * @param string $tag Shortcode tag, e.g. 'sportlink_next_match'.
         */
        $filtered = apply_filters( 'scv_shortcode_atts', $a, $tag );
        return is_array( $filtered ) ? $filtered : $a;
    }

    /**
     * Map shortcode attributes to config keys. Empty attributes keep the saved setting;
     * invalid values are ignored.
     *
     *   days="14" results_days="30" height="700" refresh="10" switch="no" sponsors="no"
     *   team="123" pool="456" columns="3" full_width="no"
     *   theme="modern" layout="cards" mode="dark" title="Uitslagen"
     *   text="…" limit="4" period="14" team_id="789"
     *
     * @param array $extra Per-shortcode mapping that replaces a default one (attribute => [config key, sanitizer]).
     */
    private static function overrides( array $atts, array $extra = [] ): array {
        $bool = function ( $v ) {
            return in_array( strtolower( (string) $v ), [ '1', 'yes', 'ja', 'true', 'on' ], true );
        };
        $one_of = function ( array $allowed ) {
            return function ( $v ) use ( $allowed ) {
                $v = strtolower( trim( (string) $v ) );
                return in_array( $v, $allowed, true ) ? $v : null;
            };
        };

        $map = array_merge( [
            'days'         => [ 'programmaDagen',     'absint' ],
            'results_days' => [ 'uitslagDagen',       'absint' ],
            'height'       => [ 'displayHeight',      'absint' ],
            'refresh'      => [ 'prematchRefresh',    'absint' ],
            'switch'       => [ 'enableScreenSwitch', $bool ],
            'sponsors'     => [ 'activeSponsors',     $bool ],
            'team'         => [ 'standingTeamId',     'sanitize_text_field' ],
            'pool'         => [ 'standingPoolId',     'sanitize_text_field' ],
            'columns'      => [ 'overviewColumns',    'sanitize_text_field' ],
            'full_width'   => [ 'overviewFullWidth',  $bool ],
            'theme'        => [ 'theme',              $one_of( array_keys( SCV_Admin::get_theme_presets() ) ) ],
            'layout'       => [ 'layout',             $one_of( array_keys( SCV_Admin::get_layouts() ) ) ],
            'mode'         => [ 'themeMode',          $one_of( [ 'light', 'dark', 'auto' ] ) ],
            'title'        => [ 'title',              'sanitize_text_field' ],
            'text'         => [ 'freeText',           'sanitize_text_field' ],
            'limit'        => [ 'maxItems',           'absint' ],
            'period'       => [ 'resultsPeriod',      $one_of( [ '7', '14', '30', 'all' ] ) ],
            'team_id'      => [ 'teamId',             'sanitize_text_field' ],
        ], $extra );

        $overrides = [];
        foreach ( $map as $att => $def ) {
            if ( ! isset( $atts[ $att ] ) || $atts[ $att ] === '' ) continue;
            $value = call_user_func( $def[1], $atts[ $att ] );
            if ( $value === null ) continue;
            $overrides[ $def[0] ] = $value;
        }
        return $overrides;
    }

    /** Layout the front-end will use: explicit setting, otherwise the preset's own. */
    public static function resolve_layout( array $config ): string {
        $layout = isset( $config['layout'] ) ? (string) $config['layout'] : '';
        if ( array_key_exists( $layout, SCV_Admin::get_layouts() ) ) return $layout;

        $preset_layouts = [ 'classic' => 'table', 'modern' => 'cards', 'compact' => 'list', 'dark' => 'cards' ];
        $theme          = isset( $config['theme'] ) ? (string) $config['theme'] : 'classic';
        return $preset_layouts[ $theme ] ?? 'table';
    }

    private static function render( string $app_type, array $overrides = [] ): string {
        // Check if built assets exist
        $js_path  = SCV_PLUGIN_DIR . 'assets/dist/sportlink-viewer.js';
        $css_path = SCV_PLUGIN_DIR . 'assets/dist/sportlink-viewer.css';

        if ( ! file_exists( $js_path ) ) {
            return '<div class="scv-notice">'
                . esc_html__( 'Sportlink Club Viewer: de Vue-app is nog niet gebouwd. Voer `npm run build` uit in de vue-app map.', 'sportlink-club-viewer' )
                . '</div>';
        }

        // Enqueue Vue bundle (registered in SCV_Assets)
        wp_enqueue_script( 'scv-viewer' );
        if ( file_exists( $css_path ) ) {
            wp_enqueue_style( 'scv-viewer' );
        }

        $config = SCV_Admin::build_vue_config( $app_type, $overrides );

        // The first instance keeps the 1.1 ids (custom CSS may target them); later ones get a suffix.
        $key      = sanitize_key( $app_type );
        $instance = self::$instances[ $key ] = ( self::$instances[ $key ] ?? 0 ) + 1;
        $suffix   = $instance > 1 ? '-' . $instance : '';
        $id        = 'scv-' . $key . $suffix;
        $config_id = 'scv-config-' . $key . $suffix;

        $theme  = isset( $config['theme'] ) ? sanitize_key( (string) $config['theme'] ) : 'classic';
        $layout = self::resolve_layout( $config );
        $fluid  = ! ( $theme === 'classic' && in_array( $app_type, self::KIOSK_TYPES, true ) );

        $classes = [ 'scv-display-wrapper', 'scv-app', 'scv-app--' . $key, 'scv-theme--' . $theme, 'scv-layout--' . $layout ];
        if ( $fluid ) $classes[] = 'scv-app--fluid';

        // JSON_HEX_TAG escapes < and > so a URL containing </script> can never
        // break the surrounding script tag.
        $config_json = wp_json_encode( $config, JSON_HEX_TAG | JSON_HEX_AMP );

        // Deliver config the WordPress-native way: a <script type="application/json">
        // element embedded directly in the shortcode output.  This is the same
        // pattern WordPress itself uses for block-editor data and emoji settings —
        // it sits in the page HTML regardless of script-loading hook order, is never
        // executed by the browser, and is trivially read with JSON.parse().
        //
        // wp_localize_script is kept as an opportunistic fallback; if it works on
        // the current host it sets window.scvConfig — if not, the JSON element wins.
        wp_localize_script( 'scv-viewer', 'scvConfig', $config );

        $html = '<script type="application/json" id="' . esc_attr( $config_id ) . '">'
            . $config_json
            . '</script>'
            . '<div id="' . esc_attr( $id ) . '"'
            . ' class="' . esc_attr( implode( ' ', $classes ) ) . '"'
            . ' data-scv-app="' . esc_attr( $app_type ) . '"'
            . ' data-scv-config="' . esc_attr( $config_id ) . '"'
            . ' data-scv-theme="' . esc_attr( $theme ) . '"'
            . ' data-scv-layout="' . esc_attr( $layout ) . '"'
            . ' data-scv-instance="' . esc_attr( (string) $instance ) . '"'
            . '></div>';

        return self::capture( 'scv_before_render', $app_type, $config )
            . $html
            . self::capture( 'scv_after_render', $app_type, $config );
    }

    /**
     * Run an action and return what its callbacks echo, so add-ons can print
     * HTML before or after a widget even though shortcodes must return a string.
     */
    private static function capture( string $hook, string $app_type, array $config ): string {
        if ( ! has_action( $hook ) ) return '';
        ob_start();
        /**
         * Fires right before (scv_before_render) or after (scv_after_render) a
         * widget's markup. Echo HTML to place it next to the widget.
         *
         * @param string $app_type match-display | prematch-display | standing-display | standings-overview
         *                         | next-match | results-page | team-page
         * @param array  $config   The configuration passed to the front-end (after scv_vue_config).
         */
        do_action( $hook, $app_type, $config );
        return (string) ob_get_clean();
    }
}
