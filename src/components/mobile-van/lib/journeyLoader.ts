import { useLoader } from "@react-three/fiber";
import {
  GLTFLoader,
  type GLTF,
} from "three/examples/jsm/loaders/GLTFLoader.js";
import { MODEL_PATH, HOUSE } from "./journeyConfig";

// Requests can sit behind other homepage assets before receiving headers.
// Once bytes arrive, only abort a stalled connection, not an active transfer.
async function download(url: string) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  let timer = setTimeout(abort, 90000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      priority: "high",
    });
    if (!response.ok) throw Error(`${url}: HTTP ${response.status}`);
    if (!response.body || typeof TransformStream === "undefined")
      return await response.arrayBuffer();
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(abort, 30000);
    };
    reset();
    const stream = response.body.pipeThrough(
      new TransformStream({
        transform(chunk, output) {
          reset();
          output.enqueue(chunk);
        },
      }),
    );
    return await new Response(stream).arrayBuffer();
  } finally {
    clearTimeout(timer);
  }
}

// Static hosts vary in their support for .glb, Brotli rewrites and MIME types.
// The .bin is an ordinary gzip stream, decoded here rather than by the CDN.
class JourneyLoader extends GLTFLoader {
  private async read(url: string, packed: boolean) {
    let data = await download(url);
    // Some servers already unwrap gzip. Never decode those bytes twice.
    if (packed && new Uint8Array(data)[0] === 0x1f) {
      const stream = new Blob([data])
        .stream()
        .pipeThrough(new DecompressionStream("gzip"));
      data = await new Response(stream).arrayBuffer();
    }
    if (
      data.byteLength < 12 ||
      new DataView(data).getUint32(0, true) !== 0x46546c67
    ) {
      throw Error(`${url}: expected a binary glTF model`);
    }
    if (url === "/models/home/house.glb" || url === HOUSE.model) {
      const { MeshoptDecoder } =
        await import("three/examples/jsm/libs/meshopt_decoder.module.js");
      this.setMeshoptDecoder(MeshoptDecoder);
    }
    return this.parseAsync(data, "");
  }

  override load(
    url: string,
    onLoad: (asset: GLTF) => void,
    _progress?: (event: ProgressEvent) => void,
    onError?: (error: unknown) => void,
  ) {
    const compressed = async (path: string) => {
      if (typeof DecompressionStream !== "undefined") {
        try {
          return await this.read(path.replace(/\.glb$/, ".bin"), true);
        } catch (error) {
          console.warn("Retrying journey model as plain GLB:", error);
        }
      }
      return this.read(path, false);
    };
    // The homepage house is Meshopt + Brotli. The compact fallback uses
    // standard buffers and JPEG/PNG for browsers without WebAssembly/WebP.
    const request =
      url === HOUSE.model
        ? this.read("/models/home/house.glb", false)
            .catch(() => compressed("/models/mobile/house.glb"))
            .catch(() => this.read(url, false))
        : url === MODEL_PATH
          ? compressed("/models/mobile/van.glb").catch(() => compressed(url))
          : compressed(url);
    request.then(onLoad, onError);
  }
}

export function useJourneyModel(path: string) {
  return useLoader(JourneyLoader, path);
}
