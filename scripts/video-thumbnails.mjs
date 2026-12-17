import sharp from "sharp";
import fs from "node:fs";
const get = async (u) => { const r = await fetch(u); return r.ok ? Buffer.from(await r.arrayBuffer()) : null; };
for (const id of ["Way5bMh-eYg", "3oUVpjDzhKY", "1mRcSycdtpI"]) {
  let buf = await get(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`);
  let src = "maxres";
  if (buf) { const m = await sharp(buf).metadata(); if (m.width < 1000) buf = null; }
  if (!buf) {
    // sddefault is 4:3 with black bars; crop to the 16:9 picture and upscale a little.
    const sd = await get(`https://i.ytimg.com/vi/${id}/sddefault.jpg`);
    buf = await sharp(sd).extract({ left: 0, top: 60, width: 640, height: 360 }).resize(1280, 720, { kernel: "lanczos3" }).sharpen().jpeg({ quality: 90 }).toBuffer();
    src = "sd-cropped";
  } else buf = await sharp(buf).resize(1280, 720).jpeg({ quality: 88 }).toBuffer();
  fs.writeFileSync(`public/images/videos/${id}.jpg`, buf);
  console.log(id, src, buf.length);
}
