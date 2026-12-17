import { useLoader } from "@react-three/fiber";
import {
  GLTFLoader,
  type GLTF,
} from "three/examples/jsm/loaders/GLTFLoader.js";
import { compactModels } from "@/lib/modelVariant";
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
    if (url === HOUSE.model || url === HOUSE.model.replace(/\.glb$/, ".bin")) {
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
    const house = url === HOUSE.model;
    const compact = (house || url === MODEL_PATH) && compactModels();
    const path = compact ? url.replace("/mobile-van/", "/mobile/") : url;
    const plain = () => this.read(path, false);
    const request =
      typeof DecompressionStream === "undefined"
        ? plain()
        : this.read(path.replace(/\.glb$/, ".bin"), true).catch((error) => {
            console.warn("Retrying journey model as plain GLB:", error);
            return plain();
          });
    // The compact house uses standard GLB buffers and JPEG/PNG textures, so
    // it also works when the desktop Meshopt decoder or WebP is unavailable.
    const fallback = compact ? url : house ? "/models/mobile/house.glb" : null;
    (fallback ? request.catch(() => this.read(fallback, false)) : request).then(
      onLoad,
      onError,
    );
  }
}

export function useJourneyModel(path: string) {
  return useLoader(JourneyLoader, path);
}
