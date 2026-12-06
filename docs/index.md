---
layout: home
hero:
  name: nitro-ui-maps
  text: One map API, any native engine
  tagline: Screens describe the map. An engine you pick once draws it natively, on iOS and Android.
  actions:
    - theme: brand
      text: Get started
      link: /guide/getting-started
    - theme: alt
      text: Engines
      link: /guide/engines
features:
  - title: Engines are values
    details: Create an engine once, then pass it to a view, the way a camera library passes a device. Its own props are typed at the call site.
  - title: Native all the way
    details: The platform map owns every gesture. Markers are GeoJSON drawn by style layers, so thousands of them cost one source update.
  - title: Same look on every engine
    details: The core fills every default in one place. An engine never applies its own, and warns once about an option it can't draw.
  - title: Cheap to re-render
    details: Inline options keep their identity, a pick redraws one marker, and only changed data crosses into native.
---
