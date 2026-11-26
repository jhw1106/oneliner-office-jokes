// Office Jokes entry for make.fun: emits one original one-line office
// joke into $MAKEFUN_OUTPUT_DIR/entry.txt (falls back to /output).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const JOKE = "Our office printer is the only coworker who jams under pressure and still gets thanked for it.";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const length = [...JOKE].length;
if (JOKE.trim().length === 0 || length < 1 || length > 200) {
  console.error(`joke must be 1-200 characters, got ${length}`);
  process.exit(1);
}
// A one-liner has to stay on one line, so any carriage return or newline
// fails the run. The byte cap guards the same limit for multi-byte text,
// where a short-looking line could otherwise exceed the size the gate allows.
if (/[\r\n]/.test(JOKE)) {
  console.error("joke must not contain a line break");
  process.exit(1);
}
const size = Buffer.byteLength(JOKE, "utf8");
if (size > 800) {
  console.error(`joke is ${size} UTF-8 bytes, over the 800-byte cap`);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
const entryPath = join(outputDir, "entry.txt");
writeFileSync(entryPath, JOKE, "utf8");
// Read the file back and confirm the bytes on disk are exactly the joke,
// so a truncated or mangled write fails loudly instead of passing silently.
if (readFileSync(entryPath, "utf8") !== JOKE) {
  console.error("read-back check failed: entry.txt does not match the joke");
  process.exit(1);
}
console.log(`wrote ${length} characters to ${entryPath}`);
