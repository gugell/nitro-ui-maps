import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'nitro-ui-maps',
  description: 'One map API for NitroUI apps, drawn natively by the engine you pick.',
  base: '/nitro-ui-maps/',
  cleanUrls: true,
  lastUpdated: true,
  themeConfig: {
    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'MapLibre', link: '/engines/maplibre' },
      { text: 'API', link: '/reference/api' },
      { text: 'Changelog', link: 'https://github.com/gugell/nitro-ui-maps/blob/main/packages/core/CHANGELOG.md' },
    ],
    sidebar: [
      {
        text: 'Introduction',
        items: [
          { text: 'Getting started', link: '/guide/getting-started' },
          { text: 'How it fits together', link: '/guide/concepts' },
        ],
      },
      {
        text: 'Engines',
        items: [
          { text: 'Engines', link: '/guide/engines' },
          { text: 'Example app', link: '/guide/examples' },
          { text: 'MapLibre Native', link: '/engines/maplibre' },
          { text: 'Apple Maps', link: '/engines/apple-maps' },
          { text: 'Google Maps', link: '/engines/google-maps' },
          { text: 'Writing an engine', link: '/engines/writing-an-engine' },
        ],
      },
      {
        text: 'The map',
        items: [
          { text: 'Camera', link: '/guide/camera' },
          { text: 'Markers and icons', link: '/guide/markers' },
          { text: 'Selection', link: '/guide/selection' },
          { text: 'Polylines', link: '/guide/polylines' },
          { text: 'Polygons', link: '/guide/polygons' },
          { text: 'Clustering', link: '/guide/clustering' },
          { text: 'Gestures', link: '/guide/gestures' },
          { text: "The user's location", link: '/guide/user-location' },
        ],
      },
      {
        text: 'Going further',
        items: [
          { text: 'Performance', link: '/guide/performance' },
          { text: 'Migrating to 0.3', link: '/guide/migrating' },
          { text: 'Troubleshooting', link: '/guide/troubleshooting' },
          { text: 'API reference', link: '/reference/api' },
        ],
      },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/gugell/nitro-ui-maps' }],
    search: { provider: 'local' },
    editLink: { pattern: 'https://github.com/gugell/nitro-ui-maps/edit/main/docs/:path' },
    footer: { message: 'MIT licensed' },
  },
})
