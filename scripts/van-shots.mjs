// Renders the mobile van journey at fixed progress values (debug hook) and saves screenshots.
// usage: node scripts/van-shots.mjs <outDir> <width>x<height> <p1,p2,...> [scroll]
import { chromium } from "playwright";
import fs from "node:fs";
import sharp from "sharp";

const [
  outDir,
  size = "1440x900",
  list = "0,.06,.12,.16,.21,.26,.35,.44,.51,.58,.67,.76,.83,.89,.96,1",
  mode = "debug",
] = process.argv.slice(2);
const dimensions = size.split(",");
const [width, height] = dimensions[0].split("x").map(Number);
const values = list.split(",").map(Number);
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({
  args: [
    "--enable-unsafe-swiftshader",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--ignore-gpu-blocklist",
  ],
});
const page = await browser.newPage({
  viewport: { width, height },
  hasTouch: width < 600,
  isMobile: width < 600,
});
page.on("pageerror", (e) => console.log("pageerror", e.message));
page.on("console", (m) => {
  const t = m.text();
  if (
    ["error", "warning"].includes(m.type()) &&
    !/GPU stall|Clock|THREE.Timer/.test(t)
  )
    console.log(m.type(), t.slice(0, 220));
});
await page.goto(
  "http://localhost:3000/?vanDebug=1&clean" + (process.env.VAN_QUERY ?? ""),
  { waitUntil: "domcontentloaded", timeout: 120000 },
);
await page.waitForSelector("#mobile-van", { timeout: 60000 });
await page.waitForFunction(() => !!window.__vanSetProgress);
await page.addStyleTag({
  content: "#mobile-van pre,#mobile-van div:has(> pre){display:none!important}",
});
if (mode === "plates")
  await page.addStyleTag({
    content: `#mobile-van [data-journey]>div:has(>[data-intro]),body header{visibility:hidden!important} #mobile-van [data-journey]>div:has(>[data-intro]){display:none!important}`,
  });
await page.waitForTimeout(4700);
const top = await page.evaluate(
  () =>
    document.querySelector("#mobile-van").getBoundingClientRect().top + scrollY,
);
await page.evaluate((y) => scrollTo(0, y), top);
await page.waitForFunction(() => window.__vanSetProgress, null, {
  timeout: 60000,
});
await page.waitForFunction(
  () => document.querySelector("#mobile-van canvas"),
  null,
  { timeout: 90000 },
);
await page.waitForSelector('[data-ready="true"][data-journey]', {
  timeout: 90000,
});
await page.evaluate(() =>
  scrollTo(
    0,
    scrollY +
      document.querySelector("#mobile-van").getBoundingClientRect().top +
      100,
  ),
);
await page.waitForTimeout(1500);
for (const dimension of dimensions) {
  const [w, h] = dimension.split("x").map(Number);
  const folder = `${outDir}/${dimension}`;
  fs.mkdirSync(folder, { recursive: true });
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(550);
  await page.evaluate(() =>
    scrollTo(
      0,
      scrollY +
        document.querySelector("#mobile-van").getBoundingClientRect().top +
        innerHeight,
    ),
  );
  await page.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("[data-journey]").getBoundingClientRect().top,
      ) < 2,
  );
  const thumbs = [];
  for (const p of values) {
    if (mode === "scroll") {
      await page.evaluate((v) => {
        const el = document.querySelector("#mobile-van");
        scrollTo(
          0,
          scrollY +
            el.getBoundingClientRect().top +
            (el.offsetHeight - innerHeight) * v,
        );
      }, p);
      await page.waitForFunction(
        (v) =>
          Math.abs(
            +document.querySelector("[data-journey]").dataset.progress - v,
          ) < 0.002,
        p,
      );
    } else await page.evaluate((v) => window.__vanSetProgress(v), p);
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    await page.waitForTimeout(120);
    const i = thumbs.length;
    const image = await page.screenshot({
      path: `${folder}/p${String(Math.round(p * 1000)).padStart(4, "0")}.png`,
      timeout: 120000,
    });
    thumbs.push({
      input: await sharp(image)
        .resize(240, 160, { fit: "contain", background: "#eee" })
        .toBuffer(),
      left: (i % 4) * 240,
      top: Math.floor(i / 4) * 160,
    });
  }
  await sharp({
    create: {
      width: 960,
      height: Math.ceil(values.length / 4) * 160,
      channels: 3,
      background: "#fff",
    },
  })
    .composite(thumbs)
    .jpeg()
    .toFile(`${folder}/sheet.jpg`);
  console.log(dimension, thumbs.length);
  if (mode === "plates" || values.at(-1) < 0.93) continue;
  await page
    .getByRole("button", { name: "Book a site visit" })
    .click({ timeout: 8000 });
  await page.locator("#mobile-van dialog[open]").waitFor();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() =>
    document.activeElement.matches("#mobile-van [data-cta]>button"),
  );
}
await browser.close();
