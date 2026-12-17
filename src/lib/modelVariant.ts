// Resolve once when loading, including phones held in landscape.
export function compactModels() {
  return matchMedia("(max-width: 860px), (pointer: coarse)").matches;
}

export function mobileProduct(path: string) {
  return path.replace("/models/web/", "/models/mobile/");
}
