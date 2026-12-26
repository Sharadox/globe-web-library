// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from "vitest";
import { readWebGlRenderer } from "@sharadox/globe-web-library/web-gl-renderer";

afterEach(() => vi.restoreAllMocks());
const DEBUG = { UNMASKED_RENDERER_WEBGL: 37446 };
const contextOf = (renderer: string, debug: object | null = DEBUG) => {
  const lose = { loseContext: vi.fn() };
  return {
    RENDERER: 7937,
    lose,
    getExtension: (name: string) => (name === "WEBGL_debug_renderer_info" ? debug : lose),
    getParameter: (key: number) => (key === 37446 ? renderer : debug ? "masked" : renderer),
  };
};
const canvasWith = (getContext: (kind: string) => unknown) =>
  vi.spyOn(document, "createElement").mockReturnValue({ getContext } as unknown as HTMLElement);

test.each([
  "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)",
  "llvmpipe (LLVM 17.0.6, 256 bits)",
  "softpipe",
  "Microsoft Basic Render Driver",
  "Software Rasterizer",
])("is software when the browser draws WebGL on the processor (%s)", (renderer) => {
  const context = contextOf(renderer);
  canvasWith((kind) => (kind === "webgl2" ? context : null));
  expect(readWebGlRenderer()).toBe("software");
  // The test context is given back at once, so it never counts against the browser's limit.
  expect(context.lose.loseContext).toHaveBeenCalled();
});

test("is hardware on a graphics card, also through WebGL 1 or a masked renderer name", () => {
  canvasWith((kind) =>
    kind === "webgl2" ? contextOf("ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)") : null,
  );
  expect(readWebGlRenderer()).toBe("hardware");
  vi.restoreAllMocks();
  canvasWith((kind) => (kind === "webgl" ? contextOf("Adreno (TM) 640", null) : null));
  expect(readWebGlRenderer()).toBe("hardware");
});

test("is none without WebGL, or when the browser refuses", () => {
  canvasWith(() => null);
  expect(readWebGlRenderer()).toBe("none");
  vi.restoreAllMocks();
  canvasWith(() => {
    throw new Error("blocked");
  });
  expect(readWebGlRenderer()).toBe("none");
});
