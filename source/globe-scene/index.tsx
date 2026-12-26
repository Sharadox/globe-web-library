"use client";
import { Canvas } from "@react-three/fiber";
import { World } from "@sharadox/globe-web-library/world";
import type { GlobeSceneProperties } from "@sharadox/globe-web-library/globe-scene/type";

/**
 * The globe's canvas: three.js and its React renderer, about 900 kB, in a module of its own so that `Globe` loads
 * it only when it will draw (a graphics card, not the processor). An image named by `label`, drawing frames only
 * while visible.
 *
 * @example
 * const GlobeScene = lazy(() => import("@sharadox/globe-web-library/globe-scene"));
 * <GlobeScene data={dots} drag={controller} colors={colors} home={home} destinations={[]} visible label="Globe" />
 */
export default function GlobeScene({ data, drag, colors, home, destinations, visible, label }: GlobeSceneProperties) {
  return (
    <Canvas
      // Measured without CSS transforms: a parent that scales in (an entrance animation) would otherwise fix the
      // canvas at the scaled-down size until the next resize or scroll, and the globe would jump later.
      resize={{ offsetSize: true }}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 3.7], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={visible ? "always" : "never"}
      // An image with a name: an accessible name alone is not allowed on a plain element.
      role="img"
      aria-label={label}
    >
      <World data={data} drag={drag} colors={colors} home={home} destinations={destinations} />
    </Canvas>
  );
}
