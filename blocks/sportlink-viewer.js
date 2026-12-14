/* global wp */
( function () {
    var blocks            = wp.blocks;
    var el                = wp.element.createElement;
    var InspectorControls = wp.blockEditor.InspectorControls;
    var PanelBody         = wp.components.PanelBody;
    var SelectControl     = wp.components.SelectControl;
    var TextControl       = wp.components.TextControl;

    var SCREENS = [
        { label: 'Wedstrijdprogramma / Uitslagen',          value: 'match'              },
        { label: 'Voorwedstrijdinformatie',                 value: 'prematch'           },
        { label: 'Team standen',                            value: 'standings'          },
        { label: 'Standen overzicht (meerdere elftallen)',  value: 'standings-overview' },
        { label: 'Volgende wedstrijd (per team)',           value: 'next-match'         },
        { label: 'Uitslagenpagina met filters',             value: 'results-page'       },
        { label: 'Teampagina',                              value: 'team-page'          },
    ];

    var THEMES = [
        { label: 'Volgens instellingen', value: ''        },
        { label: 'Klassiek',             value: 'classic' },
        { label: 'Modern',               value: 'modern'  },
        { label: 'Compact',              value: 'compact' },
        { label: 'Donker',               value: 'dark'    },
    ];

    var LAYOUTS = [
        { label: 'Volgens instellingen', value: ''      },
        { label: 'Tabel',                value: 'table' },
        { label: 'Kaarten',              value: 'cards' },
        { label: 'Lijst',                value: 'list'  },
    ];

    /** Screens whose rows can be shown as table, cards or list. */
    var HAS_LAYOUT = [ 'match', 'prematch', 'results-page', 'team-page' ];
    /** Screens that take a team name. */
    var HAS_TEAM = [ 'next-match', 'results-page', 'team-page' ];

    function labelOf( list, value ) {
        for ( var i = 0; i < list.length; i++ ) {
            if ( list[ i ].value === value ) return list[ i ].label;
        }
        return value;
    }

    blocks.registerBlockType( 'sportlink-club-viewer/display', {
        title:       'Sportlink Club Viewer',
        icon:        'calendar',
        category:    'widgets',
        description: 'Toon wedstrijdprogramma, uitslagen, de volgende wedstrijd, een teampagina of de stand van je team.',
        attributes: {
            displayType: { type: 'string', default: 'match' },
            layout:      { type: 'string', default: ''      },
            theme:       { type: 'string', default: ''      },
            team:        { type: 'string', default: ''      },
            text:        { type: 'string', default: ''      },
        },

        edit: function ( props ) {
            var a             = props.attributes;
            var setAttributes = props.setAttributes;
            var type          = a.displayType;

            var display = [
                el( SelectControl, {
                    key:      'screen',
                    label:    'Scherm',
                    value:    type,
                    options:  SCREENS,
                    onChange: function ( val ) { setAttributes( { displayType: val } ); },
                } ),
            ];

            if ( HAS_TEAM.indexOf( type ) !== -1 ) {
                display.push( el( TextControl, {
                    key:      'team',
                    label:    'Team',
                    help:     type === 'team-page'
                        ? 'Teamnaam zoals in Sportlink, bijv. JO11-1.'
                        : 'Optioneel: één of meer teams, gescheiden door komma\'s. Leeg = alle teams.',
                    value:    a.team,
                    onChange: function ( val ) { setAttributes( { team: val } ); },
                } ) );
            }

            if ( type === 'next-match' ) {
                display.push( el( TextControl, {
                    key:      'text',
                    label:    'Vrije tekst op de kaart',
                    help:     'Bijvoorbeeld de wedstrijdbalsponsor.',
                    value:    a.text,
                    onChange: function ( val ) { setAttributes( { text: val } ); },
                } ) );
            }

            var look = [
                el( SelectControl, {
                    key:      'theme',
                    label:    'Thema',
                    value:    a.theme,
                    options:  THEMES,
                    onChange: function ( val ) { setAttributes( { theme: val } ); },
                } ),
            ];
            if ( HAS_LAYOUT.indexOf( type ) !== -1 ) {
                look.push( el( SelectControl, {
                    key:      'layout',
                    label:    'Weergave',
                    value:    a.layout,
                    options:  LAYOUTS,
                    onChange: function ( val ) { setAttributes( { layout: val } ); },
                } ) );
            }

            var summary = labelOf( SCREENS, type );
            if ( a.team ) summary += ' — ' + a.team;
            if ( a.theme ) summary += ' · ' + labelOf( THEMES, a.theme );
            if ( a.layout && HAS_LAYOUT.indexOf( type ) !== -1 ) summary += ' · ' + labelOf( LAYOUTS, a.layout );

            return [
                el( InspectorControls, { key: 'inspector' },
                    el( PanelBody, { title: 'Weergave-instelling', initialOpen: true }, display ),
                    el( PanelBody, { title: 'Uiterlijk', initialOpen: true }, look )
                ),
                el(
                    'div',
                    {
                        key:       'preview',
                        className: 'scv-block-preview',
                        style: {
                            padding:      '16px',
                            background:   '#f6f7f7',
                            border:       '1px solid #dcdcde',
                            borderRadius: '4px',
                        },
                    },
                    el( 'strong', null, '⚽ Sportlink Club Viewer' ),
                    el( 'p', { style: { margin: '4px 0 0', color: '#646970' } }, summary )
                ),
            ];
        },

        save: function () {
            return null;
        },
    } );
} )();
