"use client";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { radians } from "@sharadox/web-library/math/radians";
import { globeColors } from "@sharadox/globe-web-library/color";
import { useGlobeDrag } from "@sharadox/globe-web-library/globe-drag";
import { useLandPoints } from "@sharadox/globe-web-library/land-points";
import { readWebGlRenderer } from "@sharadox/globe-web-library/web-gl-renderer";
import styles from "./index.module.css";
import type { GlobeProperties } from "@sharadox/globe-web-library/globe/type";

const loadScene = () => import("@sharadox/globe-web-library/globe-scene");
const GlobeScene = lazy(loadScene);

/**
 * An interactive 3D dot globe: land as twinkling dots, arcs with traveling pulses from home to each destination,
 * markers, a soft halo, drag to spin with inertia and a slow auto-rotation (off with reduced motion). It pauses
 * when off screen, and shows a static sphere without WebGL or where WebGL is drawn on the processor (no graphics card:
 * every frame there would freeze the page). Client only: load it with `next/dynamic` and `ssr: false`.
 *
 * @example
 * const Globe = dynamic(() => import("@sharadox/globe-web-library/globe").then((module) => module.Globe), { ssr: false });
 * <Globe palette={{ ink: "#fff", body: "#050505", rim: "#525252", dark: true }} home={{ latitude: 37.08, longitude: -8.03 }} />
 */
export function Globe({
  palette,
  home,
  destinations = [],
  landPoints = "/globe/land.bin",
  label = "Interactive globe",
  className,
}: GlobeProperties) {
  const data = useLandPoints(landPoints);
  const colors = useMemo(() => globeColors(palette), [palette]);
  const [visible, setVisible] = useState(true);
  const [renderer] = useState(readWebGlRenderer);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [wrapper, drag] = useGlobeDrag(
    { y: -radians(home.longitude) - 0.5, x: radians(home.latitude) * 0.62 },
    !reduced,
  );
  // On a graphics card the scene starts loading at once, beside the land dots, so it is ready when they arrive.
  useEffect(() => {
    if (renderer === "hardware") void loadScene();
  }, [renderer]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting), {
      rootMargin: "100px",
    });
    observer.observe(wrapper.current!);
    return () => observer.disconnect();
  }, [wrapper]);
  return (
    <div ref={wrapper} className={classNames(styles.globe, className)}>
      <div className={styles.halo} aria-hidden />
      {renderer === "hardware" && data ? (
        <Suspense fallback={<div className={styles.fallback} aria-hidden />}>
          <GlobeScene
            data={data}
            drag={drag}
            colors={colors}
            home={home}
            destinations={destinations}
            visible={visible}
            label={label}
          />
        </Suspense>
      ) : (
        <div className={styles.fallback} aria-hidden />
      )}
    </div>
  );
}
