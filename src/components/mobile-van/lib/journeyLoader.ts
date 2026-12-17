import { useLoader } from "@react-three/fiber";
import {
  GLTFLoader,
  type GLTF,
} from "three/examples/jsm/loaders/GLTFLoader.js";
import { compactModels } from "@/lib/modelVariant";
import { MODEL_PATH, HOUSE } from "./journeyConfig";

// Static hosts vary in their support for .glb, Brotli rewrites and MIME types.
// The .bin is an ordinary gzip stream, decoded here rather than by the CDN.
class JourneyLoader extends GLTFLoader {
  private async read(url: string, packed: boolean) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), packed ? 15000 : 30000);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw Error(`${url}: HTTP ${response.status}`);
      let data = await response.arrayBuffer();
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
      if (
        url === HOUSE.model ||
        url === HOUSE.model.replace(/\.glb$/, ".bin")
      ) {
        const { MeshoptDecoder } =
          await import("three/examples/jsm/libs/meshopt_decoder.module.js");
        this.setMeshoptDecoder(MeshoptDecoder);
      }
      return this.parseAsync(data, "");
    } finally {
      clearTimeout(timer);
    }
  }

  override load(
    url: string,
    onLoad: (asset: GLTF) => void,
    _progress?: (event: ProgressEvent) => void,
    onError?: (error: unknown) => void,
  ) {
    const compact = url === MODEL_PATH && compactModels();
    const path = compact ? "/models/mobile/van.glb" : url;
    const plain = () => this.read(path, false);
    const request =
      typeof DecompressionStream === "undefined"
        ? plain()
        : this.read(path.replace(/\.glb$/, ".bin"), true).catch((error) => {
            console.warn("Retrying journey model as plain GLB:", error);
            return plain();
          });
    (compact ? request.catch(() => this.read(url, false)) : request).then(
      onLoad,
      onError,
    );
  }
}

export function useJourneyModel(path: string) {
  return useLoader(JourneyLoader, path);
}
