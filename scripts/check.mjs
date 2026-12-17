import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
const url = process.env.BASE_URL || "http://localhost:3000";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
const dir = ".next/inspection";
await fs.mkdir(dir, { recursive: true });
const errors = [];
try {
  const page = await browser.newPage({ hasTouch: true });
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.url().startsWith(url) && r.status() >= 400)
      errors.push(r.status() + " " + r.url());
  });
  const shots = [];
  for (const [i, [width, height]] of [
    [1920, 1080],
    [1440, 900],
    [1280, 800],
    [1024, 768],
    [768, 1024],
    [430, 932],
    [390, 844],
    [375, 812],
  ].entries()) {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    await page.waitForFunction(
      () => document.querySelector(".hero .scene").naturalWidth > 0,
    );
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(950);
    const frame = await page.screenshot({ path: `${dir}/${width}.png` });
    shots.push({
      input: await sharp(frame)
        .resize(i < 4 ? 500 : 245, i < 4 ? 350 : 470, { fit: "contain" })
        .toBuffer(),
      left: i < 4 ? (i % 2) * 500 : (i - 4) * 250,
      top: i < 4 ? Math.floor(i / 2) * 350 : 700,
    });
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
    if (width === 1440 || width === 390) {
      await page
        .getByRole("button", {
          name: width === 1440 ? "Products" : "Menu",
          exact: true,
        })
        .click();
      await page.locator(".panel").waitFor();
      await page.keyboard.press("Escape");
      await page.locator(".hero .controls button").last().click();
      assert.match(await page.locator("h1").innerText(), /larger spaces/);
      await page.locator(".hero .controls button").first().click();
    }
  }
  await sharp({
    create: { width: 1000, height: 1170, channels: 3, background: "white" },
  })
    .composite(shots)
    .jpeg()
    .toFile(`${dir}/sheet.jpg`);
  await page.locator(".hero .actions a").first().click();
  await page.waitForTimeout(400);
  const session = await page.context().newCDPSession(page);
  for (let i = 0; i <= 10; i++) {
    await session.send("Input.dispatchTouchEvent", {
      type: i === 0 ? "touchStart" : "touchMove",
      touchPoints: [{ x: 300 - i * 24, y: 400 }],
    });
  }
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.waitForTimeout(700);
  assert.match(await page.locator(".packs .controls").innerText(), /02/);
  await page.getByRole("button", { name: "Epoxy", exact: true }).click();
  await page.locator(".packs .related a").last().click();
  await page.locator("select").first().waitFor();
  assert.equal(await page.locator("select").first().inputValue(), "infinia");
  await page.locator("input").first().fill("100");
  assert.match(await page.locator("output").innerText(), /kg/);
  for (const slug of [
    "k50",
    "k60",
    "k80",
    "k90",
    "kamdhenu-x",
    "infinia",
    "grout",
  ]) {
    await page.goto(`${url}/products/${slug}`);
    const pdf = await page.locator('a[href$=".pdf"]').all();
    assert.ok(pdf.length);
    for (const a of pdf) {
      const response = await page.request.get(
        new URL(await a.getAttribute("href"), url).href,
      );
      assert.equal((await response.body()).subarray(0, 4).toString(), "%PDF");
    }
    await page.locator(".related a").last().click();
    await page.locator("select").first().waitFor();
    assert.equal(await page.locator("select").first().inputValue(), slug);
    await page.locator("input").first().fill("100");
    if (slug === "kamdhenu-x") await page.locator("input").nth(2).fill("1.5");
    assert.match(await page.locator("output").innerText(), /×/);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url);
  await page.waitForTimeout(1000);
  for (const [i, selector] of [
    "#products",
    ".visual",
    ".science",
    ".magazine",
    ".videos",
    "#faq",
    ".studies",
    "footer",
  ].entries()) {
    const element = page.locator(selector).first();
    await element.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(650);
    if (selector === ".science") {
      await element.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await page.waitForTimeout(800);
    }
    await sharp(await page.screenshot())
      .resize(500)
      .toFile(`${dir}/section${i}.jpg`);
  }
  await sharp({
    create: { width: 1000, height: 1252, channels: 3, background: "white" },
  })
    .composite(
      Array.from({ length: 8 }, (_, i) => ({
        input: `${dir}/section${i}.jpg`,
        left: (i % 2) * 500,
        top: Math.floor(i / 2) * 313,
      })),
    )
    .jpeg()
    .toFile(`${dir}/sections.jpg`);
  const faq = page.locator("#faq button").first();
  await faq.focus();
  await page.keyboard.press("Enter");
  assert.equal(await faq.getAttribute("aria-expanded"), "true");
  assert.equal(await page.locator("iframe").count(), 0);
  await page.locator(".video").first().click();
  await page.locator("dialog video").waitFor();
  await page.keyboard.press("Escape");
  await page.locator("dialog video").waitFor({ state: "detached" });
  await page.locator(".video").nth(1).click();
  assert.equal(await page.locator("iframe").count(), 1);
  await page.keyboard.press("Escape");
  await page.locator("iframe").waitFor({ state: "detached" });
  await page.goto(url);
  const pack = page.locator(".turn");
  await pack.hover();
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector(".pack img")).opacity === "0",
  );
  await pack.focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(250);
  const canvas = page.locator(".pack canvas");
  const first = await canvas.screenshot();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(250);
  assert.ok(!first.equals(await canvas.screenshot()));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 812 });
  for (const route of [
    "/",
    "/products",
    "/applications",
    "/articles",
    "/articles/tile-joints",
    "/research",
    "/research/grout-performance",
    "/about",
    "/contact",
    "/calculator?product=infinia",
    "/videos",
  ]) {
    await page.goto(url + route);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(
      await page.evaluate(() => document.body.scrollWidth),
      375,
      route,
    );
    if (route === "/") {
      await page.locator(".hero .controls button").last().click();
      await page.locator(".hero .controls button").last().click();
      assert.equal(await page.locator("canvas").count(), 0);
    }
  }
  assert.deepEqual(errors, []);
  console.log("Responsive checks passed");
} finally {
  await browser.close();
}
