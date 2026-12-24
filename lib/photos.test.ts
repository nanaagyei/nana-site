import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { PHOTOS, ROSES, SMALL_FLOWERS } from "./photos";

const root = process.cwd();
const all = [...Object.values(PHOTOS), ...ROSES, ...SMALL_FLOWERS];

describe("photos", () => {
  it.each(all)("$src exists at its stated size and is described", async (p) => {
    const { width, height } = await sharp(path.join(root, "public", p.src)).metadata();
    expect([width, height]).toEqual([p.w, p.h]);
    expect(p.alt.length).toBeGreaterThan(10);
  });

  // Phone photos say where they were taken. Checks files git tracks, or would add.
  it("publishes no picture that carries camera or location data", async () => {
    const listed = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "public"], { cwd: root, encoding: "utf8" });
    const pictures = listed.split("\0").filter((f) => /\.(jpe?g|png|webp|avif|heic|tiff?)$/i.test(f) && fs.existsSync(path.join(root, f)));
    expect(pictures.length).toBeGreaterThan(all.length);
    const telling: string[] = [];
    for (const f of pictures) {
      const { exif } = await sharp(path.join(root, f)).metadata();
      // 0x8825 is the tag that points at the GPS block, in either byte order.
      if (exif && (exif.includes(Buffer.from([0x88, 0x25])) || exif.includes(Buffer.from([0x25, 0x88])))) telling.push(f);
    }
    expect(telling).toEqual([]);
  }, 30_000);
});
