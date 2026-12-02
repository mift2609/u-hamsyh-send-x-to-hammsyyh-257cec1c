// Relay a single validated post file from the bot folder to the output folder.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const fileName = "POST.json";
const sourcePath = join(sourceDir, fileName);

async function relayPost(): Promise<void> {
  const rawBytes = await readFile(sourcePath);

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBytes.toString("utf8"));
  } catch {
    throw new Error("POST.json is not valid JSON");
  }

  const isRecord = typeof parsed === "object" && parsed !== null && !Array.isArray(parsed);
  const link = isRecord ? (parsed as Record<string, unknown>).url : undefined;
  if (typeof link !== "string" || link.trim().length === 0) {
    throw new Error('POST.json must be an object with a non-empty string "url" field');
  }

  await mkdir(targetDir, { recursive: true });
  await writeFile(join(targetDir, fileName), rawBytes);
  console.log(`Relayed post ${link} to ${targetDir}`);
}

relayPost().catch((failure: unknown) => {
  const detail = failure instanceof Error ? failure.message : String(failure);
  console.error(`relay failed: ${detail}`);
  process.exit(1);
});
