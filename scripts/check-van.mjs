import { chromium } from "playwright";
import { strict as assert } from "node:assert";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import sharp from "sharp";

// Exercise the real Next handler with a local receiver only.
let received = [];
const backend = createServer(async (req, res) => {
  let text = "";
  for await (const chunk of req) text += chunk;
  received.push(JSON.parse(text));
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ received: received.length > 1 }));
});
await new Promise((resolve) => backend.listen(0, "127.0.0.1", resolve));
const app = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "--port", "3188"],
  {
    env: {
      ...process.env,
      SITE_VISIT_ENDPOINT: `http://127.0.0.1:${backend.address().port}/receive`,
    },
  },
);
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(Error("Next startup timed out")),
      30000,
    );
    app.stdout.on("data", (data) => {
      if (/ready in/i.test(data.toString())) {
        clearTimeout(timer);
        resolve();
      }
    });
    app.stderr.pipe(process.stderr);
    app.once("exit", (code) => {
      clearTimeout(timer);
      reject(Error(`Next exited ${code}`));
    });
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(45000);
  const errors = [];
  page.on("pageerror", (e) => {
    console.error(e.message);
    errors.push(e.message);
  });
  const url = "http://localhost:3188";
  const modelResponses = [];
  page.on("response", (r) => {
    if (r.url().includes("/models/"))
      modelResponses.push([new URL(r.url()).pathname, r.status()]);
  });
  await page.goto(url);
  const van = page.locator("#mobile-van");
  await page.locator('[data-preloader]').waitFor({state: 'detached'});
  await page.waitForFunction(
    () =>
      document.documentElement.style.overflow !== "hidden" &&
      !document.documentElement.classList.contains("lenis-stopped"),
  );
  const scroll = async (progress) => {
    await van.evaluate(
      (el, p) =>
        window.scrollTo(
          0,
          scrollY +
            el.getBoundingClientRect().top +
            (el.offsetHeight - innerHeight) * p,
        ),
      progress,
    );
  };
  await scroll(0.21);
  await van.locator("[data-ready=true]").waitFor();
  // Exercise real input on the van, not just scrollTo (which bypasses Lenis).
  const surface = van.locator("canvas");
  const bounds = await surface.boundingBox();
  await page.mouse.move(
    bounds.x + bounds.width * 0.72,
    bounds.y + bounds.height * 0.64,
  );
  const start = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 600);
  await page.waitForFunction((y) => scrollY > y + 400, start);
  await page.mouse.wheel(0, -600);
  await page.waitForFunction((y) => scrollY < y + 30, start);
  await sharp(await page.screenshot())
    .resize(840)
    .toFile(".next/arrival.jpg");
  for (const [progress, step] of [
    [0.21, "01"],
    [0.44, "02"],
    [0.69, "03"],
    [0.21, "01"],
    [0.98, "03"],
  ]) {
    await scroll(progress);
    await van
      .locator("[aria-current=step]")
      .filter({ hasText: step })
      .waitFor();
  }
  await van.locator("[data-live=true]").waitFor();
  assert.deepEqual(
    modelResponses.filter(([path]) => path.endsWith("/van.bin")),
    [["/models/mobile/van.bin", 200]],
  );
  assert.ok(!modelResponses.some(([path]) => path.endsWith("/van.glb")));
  // Reproduce hosts that send their homepage instead of a binary asset.
  await page.route("**/models/mobile/van.bin", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>Not found</title>",
    }),
  );
  await page.reload();
  await page.locator('[data-preloader]').waitFor({state: 'detached'});
  await van.locator("[data-live=true]").waitFor();
  await van.locator("[data-ready=true]").waitFor();
  await page.waitForFunction(() => scrollY > 1000);
  assert.ok(
    modelResponses.some(
      ([path, status]) => path.endsWith("/van.glb") && status === 200,
    ),
  );
  await page.waitForTimeout(1200);
  const before = await page.evaluate(() => scrollY);
  const explore = van.getByRole("button", { name: "Explore in 3D" });
  await explore.click();
  const tour = page.getByRole("dialog", { name: "3D home tour" });
  await tour.waitFor();
  const canvas = tour.locator("canvas");
  assert.equal(await van.locator("canvas").count(), 1);
  const capture = async () => {
    await page.waitForTimeout(350);
    return sharp(await canvas.screenshot())
      .resize(120)
      .raw()
      .toBuffer();
  };
  const initial = await capture();
  await page.mouse.move(700, 390);
  await page.mouse.down();
  await page.mouse.move(950, 450, { steps: 6 });
  await page.mouse.up();
  const dragged = await capture();
  assert.ok(!initial.equals(dragged), "Dragging should change the viewpoint");
  await tour.getByLabel("Zoom in").click();
  assert.ok(
    !dragged.equals(await capture()),
    "Zoom should change the viewpoint",
  );
  await tour.getByLabel("Reset view").click();
  await tour.getByLabel("Next view").click();
  assert.equal(await tour.locator("select").inputValue(), "1");
  await page.keyboard.press("Escape");
  await tour.waitFor({ state: "hidden" });
  assert.ok(await explore.evaluate((el) => el === document.activeElement));
  assert.ok(Math.abs(before - (await page.evaluate(() => scrollY))) < 2);
  const book = page.getByRole("button", { name: "Book a site visit" });
  await book.click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  const submit = dialog.getByRole("button", { name: "Request a site visit" });
  await submit.click();
  assert.equal(await dialog.locator("[aria-invalid=true]").count(), 7);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.ok(await book.evaluate((el) => el === document.activeElement));
  assert.ok(Math.abs(before - (await page.evaluate(() => scrollY))) < 2);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await van.locator("article").first().waitFor();
  await book.click();
  await dialog.waitFor();
  assert.equal((await dialog.boundingBox()).width, 390);
  const data = {
    fullName: "Test User",
    mobile: "1234567890",
    city: "Pune",
    location: "Sample site",
    date: "2020-01-01",
    time: "10:30",
    requirements: "Tile sampling",
  };
  for (const [key, value] of Object.entries(data))
    await dialog.locator(`[name=${key}]`).fill(value);
  await submit.click();
  assert.equal(await dialog.locator("[aria-invalid=true]").count(), 2);
  const invalid = await page.request.post(url + "/api/site-visits", { data });
  assert.equal(invalid.status(), 422);
  assert.equal(received.length, 0);
  await dialog.locator("[name=mobile]").fill("+91 98765 43210");
  await dialog
    .locator("[name=date]")
    .fill(new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10));
  await submit.click();
  await dialog.getByRole("alert").waitFor();
  assert.equal(received[0].mobile, "+919876543210");
  await submit.click();
  await dialog
    .getByText("Thank you. Our team will contact you to confirm your visit.")
    .waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Reversible stages, drawer, validation, rejection and confirmed booking passed",
  );
} finally {
  await browser.close();
  app.kill();
  backend.close();
}
