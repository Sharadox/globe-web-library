import type { GlobeColors } from "@sharadox/globe-web-library/color/type";
import type { GlobeDragController } from "@sharadox/globe-web-library/drag-controller/type";
import type { Place } from "@sharadox/globe-web-library/place/type";

export interface GlobeSceneProperties {
  /** Float32 [latitude, longitude] land pairs. */
  data: Float32Array;
  /** Supplies the rotation each frame. */
  drag: GlobeDragController;
  colors: GlobeColors;
  home: Place;
  destinations: readonly Place[];
  /** Whether it is on screen: frames are drawn only then. */
  visible: boolean;
  /** Accessible name of the canvas. */
  label: string;
}
