import type { WebGlRenderer } from "@sharadox/globe-web-library/web-gl-renderer/type";

/** Renderer names of the WebGL implementations that draw on the processor instead of a graphics card. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/**
 * How this browser draws WebGL: on a graphics card ("hardware"), on the processor ("software": SwiftShader,
 * llvmpipe, Microsoft Basic Render Driver…, as on machines without a usable graphics card, in virtual machines and in
 * headless test browsers such as Lighthouse's, where every frame is drawn and copied back by the processor, slow
 * enough to freeze the page), or not at all ("none"). A hidden renderer name counts as hardware. The test context is
 * given back at once.
 *
 * @example
 * const [renderer] = useState(readWebGlRenderer);
 * renderer === "hardware" ? <Canvas /> : <StaticPicture />;
 */
export function readWebGlRenderer(): WebGlRenderer {
  try {
    const canvas = document.createElement("canvas");
    const context = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (!context) return "none";
    const debug = context.getExtension("WEBGL_debug_renderer_info");
    const name = String(context.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : context.RENDERER));
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return SOFTWARE.test(name) ? "software" : "hardware";
  } catch {
    return "none";
  }
}
