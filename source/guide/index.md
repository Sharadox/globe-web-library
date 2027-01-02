An interactive 3D dot globe for React websites, built on three.js:

- **Land:** twinkling dots that fade towards the edge.
- **Arcs:** a pulse travels from your home to each destination, and a marker with a pulsing ring sits at home.
- **Motion:** drag to spin with inertia, a slow auto-rotation that eases back in, and a small tilt towards the pointer.
- **Colors:** they come from your page, so a dark style draws white light and a light style draws dark ink.
- **Performance and fallbacks:** it pauses while off screen, shows a static sphere without WebGL or where WebGL is drawn on the processor (no graphics card, virtual machines, headless test browsers such as Lighthouse's: there every frame is copied back by the processor, slow enough to freeze the page), and stops auto-rotating for reduced motion. The canvas is an image (`role="img"`) named by `label`, and three.js loads only when it will draw (its own module, `…/globe-scene`).

It also ships `globe-land-points`, which generates the land dots file from Natural Earth data.

## Use

```tsx
"use client";
import dynamic from "next/dynamic";

const Globe = dynamic(() => import("@sharadox/globe-web-library/globe").then((module) => module.Globe), { ssr: false });

<div style={{ position: "relative", aspectRatio: 1 }}>
  <Globe
    palette={{ ink: "#ffffff", body: "#050505", rim: "#525252", dark: true }}
    home={{ latitude: 37.08, longitude: -8.03 }}
    destinations={[
      { latitude: 51.51, longitude: -0.13 },
      { latitude: 40.71, longitude: -74 },
    ]}
  />
</div>;
```

The globe fills its positioned parent. Its halo and fallback follow `--globe-glow` (default `currentColor`) and `--globe-surface`.
