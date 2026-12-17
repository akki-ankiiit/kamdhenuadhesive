import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.route("http://render.local/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/")
      return route.fulfill({
        contentType: "text/html",
        body: '<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script>',
      });
    return route.fulfill({ path: "." + path });
  });
  await page.goto("http://render.local/");
  for (const slug of process.argv.slice(2).length
    ? process.argv.slice(2)
    : ["k90", "kamdhenu-x", "infinia", "k50", "k60", "k80", "crystalx", "shinex"]) {
    const png = await page.evaluate(async (slug) => {
      const T = await import("three");
      const { GLTFLoader } =
        await import("/node_modules/three/examples/jsm/loaders/GLTFLoader.js");
      const { MeshoptDecoder } =
        await import("/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js");
      const { scene: model } = await new GLTFLoader()
        .setMeshoptDecoder(MeshoptDecoder)
        .loadAsync(`/public/models/web/${slug}.glb`);
      const scene = new T.Scene(),
        renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(1240, 1240);
      const camera = new T.PerspectiveCamera(20, 1, 0.1, 10);
      camera.position.set(0, 0.18, 3);
      camera.lookAt(0, 0, 0);
      const key = new T.DirectionalLight("white", 2.1);
      key.position.set(3, 4, 4);
      const box = new T.Box3().setFromObject(model),
        size = box.getSize(new T.Vector3());
      const pivot = new T.Group();
      pivot.add(model);
      model.position.copy(box.getCenter(new T.Vector3()).negate());
      pivot.scale.setScalar(1 / Math.max(size.y, size.x));
      pivot.rotation.y = -0.32;
      scene.add(pivot, key, new T.HemisphereLight("white", "#dbd1be", 1.7));
      renderer.render(scene, camera);
      const result = renderer.domElement.toDataURL();
      renderer.dispose();
      renderer.forceContextLoss();
      return result.split(",")[1];
    }, slug);
    await sharp(Buffer.from(png, "base64"))
      .trim()
      .webp({ quality: 93 })
      .toFile(`public/images/products/${slug}.webp`);
    const b = await fs.readFile(`public/models/web/${slug}.glb`);
    const offset = 20 + b.readUInt32LE(12);
    const data = JSON.parse(b.toString("utf8", 20, offset));
    const pdf = await PDFDocument.create();
    for (const image of data.images.filter((i) =>
      /^(.*Front|.*Back|5kg)/i.test(i.name),
    )) {
      const view = data.bufferViews[image.bufferView],
        start = offset + 8 + (view.byteOffset || 0);
      const jpg = await pdf.embedJpg(
        Uint8Array.from(b.subarray(start, start + view.byteLength)),
      );
      const dims = jpg.scale(0.55);
      pdf.addPage([dims.width, dims.height]).drawImage(jpg, dims);
    }
    if (pdf.getPageCount())
      await fs.writeFile(`public/documents/${slug}-pack.pdf`, await pdf.save());
  }
} finally {
  await browser.close();
}
