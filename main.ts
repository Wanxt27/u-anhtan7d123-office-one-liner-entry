import * as fs from "node:fs";
import * as path from "node:path";

const OFFICE_LINE =
  "Our office plant died. We held a retrospective and blamed the sunlight, the watering schedule, and each other — in that order.";

function fail(message: string): never {
  throw new Error(`entry check failed: ${message}`);
}

function verifyWritten(entryPath: string, expected: string): void {
  const raw = fs.readFileSync(entryPath);
  const decoded = raw.toString("utf-8");
  if (Buffer.from(decoded, "utf-8").compare(raw) !== 0) {
    fail("file is not valid UTF-8");
  }
  const parts = decoded.split("\n");
  if (parts.length !== 2 || parts[1] !== "") {
    fail("file must hold exactly one line plus one trailing newline");
  }
  const line = parts[0];
  if (line !== expected) {
    fail("read-back line differs from the line that was written");
  }
  if (line.length < 1 || line.length > 280) {
    fail(`line is ${line.length} characters, outside the 1-280 gate`);
  }
  if (line.trim().length === 0) {
    fail("line must not be only whitespace");
  }
  const byteCount = Buffer.byteLength(line, "utf-8");
  if (byteCount < line.length) {
    fail("byte count smaller than character count, impossible for UTF-8");
  }
  console.log(`wrote ${entryPath}: ${line.length} chars, ${byteCount} bytes`);
}

function main(): void {
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  const entryPath = path.join(outDir, "entry.txt");

  fs.mkdirSync(outDir, { recursive: true });
  if (fs.existsSync(entryPath)) {
    fs.rmSync(entryPath, { force: true });
  }

  const payload = OFFICE_LINE + "\n";
  fs.writeFileSync(entryPath, payload, { encoding: "utf-8" });

  verifyWritten(entryPath, OFFICE_LINE);
}

main();
