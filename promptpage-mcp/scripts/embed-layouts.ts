/** Build script: read layouts/*.yaml and generate TypeScript modules with embedded YAML. */

import { readdirSync, readFileSync, writeFileSync } from "fs";
import { join, basename, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const layoutsDir = join(__dirname, "../../layouts");
const outputDir = join(__dirname, "../src/layouts");

const files = readdirSync(layoutsDir).filter((f) => f.endsWith(".yaml"));
const entries: { id: string; varName: string; filename: string }[] = [];

for (const file of files) {
  const id = basename(file, ".yaml");
  const varName = id.replace(/_/g, "").toUpperCase();
  const yamlContent = readFileSync(join(layoutsDir, file), "utf-8");

  const tsContent = `export const YAML = ${JSON.stringify(yamlContent)};\n`;
  const outFile = join(outputDir, `${id.replace(/_/g, "-")}.ts`);
  writeFileSync(outFile, tsContent);
  entries.push({ id, varName, filename: `${id.replace(/_/g, "-")}.js` });
  console.log(`  Generated ${id.replace(/_/g, "-")}.ts`);
}

// Generate index.ts barrel
const imports = entries
  .map((e) => `import { YAML as ${e.varName} } from "./${e.filename}";`)
  .join("\n");

const record = entries
  .map((e) => `  ${e.id}: ${e.varName},`)
  .join("\n");

const indexContent = `${imports}

export const LAYOUTS: Record<string, string> = {
${record}
};
`;

writeFileSync(join(outputDir, "index.ts"), indexContent);
console.log(`\nGenerated index.ts with ${entries.length} layouts`);
