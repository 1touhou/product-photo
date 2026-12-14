// SPDX-License-Identifier: MIT
// The Product Photo Prompt Formula — make.fun entry.
// Writes one reusable fill-in AI image prompt formula plus one filled
// example to OUTPUT (default /output/entry.txt), then byte-verifies it.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Revision: split surface from background, lock light direction,
// aperture/depth of field, framing margin and contact shadow, and make
// the example mirror the template slot-for-slot so reuse is obvious.
const entry = [
  "Swap only brackets: Studio e-commerce photo of [PRODUCT] on [SURFACE] against [BACKGROUND] background, [LIGHTING] lighting from upper left, [ANGLE] camera angle, [LENS] lens at f/8, deep focus, [STYLE] style, centered, 15% margin, true colors, soft contact shadow, no hands/text/props/watermark.",
  "Example: Studio e-commerce photo of sage ceramic mug on pale oak against seamless warm-white background, soft daylight lighting from upper left, 45-degree camera angle, 85mm lens at f/8, deep focus, minimalist Scandinavian style, centered, 15% margin, true colors, soft contact shadow, no hands/text/props/watermark.",
].join("\n");

function validate(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 780) throw new Error(`char count ${chars} outside 1-780`);
  if (Buffer.byteLength(text, "utf8") > 780) throw new Error("utf8 bytes over 780");
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words >= 120) throw new Error(`word count ${words} not under 120`);
  if (/[\u0000-\u0009\u000b-\u001f\u007f]/.test(text)) throw new Error("control character found");
  if (text !== text.trim()) throw new Error("entry is padded");
  if (/ {2,}/.test(text)) throw new Error("double space found");
  for (const slot of ["[PRODUCT]", "[SURFACE]", "[BACKGROUND]", "[LIGHTING]", "[ANGLE]", "[LENS]", "[STYLE]"]) {
    if (!text.includes(slot)) throw new Error(`missing slot ${slot}`);
  }
  for (const term of ["lighting", "background", "angle", "lens", "style"]) {
    if (!text.toLowerCase().includes(term)) throw new Error(`missing term ${term}`);
  }
  const [template, example, ...rest] = text.split("\n");
  if (!example?.startsWith("Example: ") || rest.length > 0) throw new Error("need template line + Example: line");
  if (/[[\]]/.test(example)) throw new Error("example still has unfilled brackets");
  // Locked photographic decisions must appear in both lines.
  for (const locked of ["from upper left", "camera angle", "lens at f/8", "deep focus", "15% margin", "soft contact shadow", "no hands/text/props/watermark"]) {
    if (!template.includes(locked) || !example.includes(locked)) throw new Error(`locked decision missing: ${locked}`);
  }
}

validate(entry);

const outputPath = process.env.OUTPUT ?? "/output/entry.txt";
mkdirSync(dirname(outputPath), { recursive: true });
const payload = entry + "\n";
writeFileSync(outputPath, payload, "utf8");
const readBack = readFileSync(outputPath, "utf8");
if (readBack !== payload) throw new Error("read-back mismatch");
console.log(`wrote ${[...entry].length} chars, ${entry.split(/\s+/).length} words to ${outputPath}`);
