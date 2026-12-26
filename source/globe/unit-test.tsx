// @vitest-environment happy-dom
import { act, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

// three.js and its React renderer (about 900 kB) load only when the globe will draw.
const sceneLoaded = vi.hoisted(() => vi.fn());
vi.mock("@react-three/fiber", () => {
  sceneLoaded();
  return import("@sharadox/test-web-library/three-fiber");
});
vi.mock("@sharadox/globe-web-library/web-gl-renderer", () => ({ readWebGlRenderer: vi.fn(() => "hardware") }));
const { Globe } = await import("@sharadox/globe-web-library/globe");
const loadedWithGlobe = sceneLoaded.mock.calls.length;
const { Canvas } = await import("@sharadox/test-web-library/three-fiber");
const { readWebGlRenderer } = await import("@sharadox/globe-web-library/web-gl-renderer");

let visibility: (entries: { isIntersecting: boolean }[]) => void = () => {};
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ arrayBuffer: async () => new Float32Array([1, 2]).buffer })),
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: typeof visibility) {
        visibility = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const palette = { ink: "#ffffff", body: "#050505", rim: "#525252", dark: true };

// First, before any globe draws: these must never load the scene.
test.each(["none", "software"] as const)("shows a static sphere with WebGL %s", (renderer) => {
  // Drawn on the processor, every frame of the globe is slow enough to freeze the page.
  vi.mocked(readWebGlRenderer).mockReturnValueOnce(renderer);
  const { container, queryByTestId } = render(
    <Globe
      palette={palette}
      home={{ latitude: 0, longitude: 0 }}
      destinations={[]}
      landPoints="/x.bin"
      label="Globe"
    />,
  );
  expect(queryByTestId("canvas")).toBeNull();
  expect(container.querySelectorAll("div").length).toBe(3);
  expect(loadedWithGlobe).toBe(0);
  expect(sceneLoaded).not.toHaveBeenCalled();
});

test("draws the globe once the land dots arrive, and pauses off screen", async () => {
  const { getByTestId, unmount, container } = render(
    <Globe palette={palette} home={{ latitude: 37, longitude: -8 }} className="hero" />,
  );
  expect(container.firstElementChild!.className).toContain("hero");
  await waitFor(() => getByTestId("canvas"));
  // Sized by layout, not by transforms, so an entrance scale animation never leaves it the wrong size.
  expect(vi.mocked(Canvas).mock.calls.at(-1)![0]).toMatchObject({ resize: { offsetSize: true } });
  // An image with a name, as an accessible name alone is not allowed on a plain element.
  expect(vi.mocked(Canvas).mock.calls.at(-1)![0]).toMatchObject({ role: "img", "aria-label": "Interactive globe" });
  act(() => visibility([{ isIntersecting: false }]));
  act(() => visibility([]));
  unmount();
});
