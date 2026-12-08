import fs from "fs";

const src = fs.readFileSync("src/components/ui markdowns/shader.md", "utf8");
const start = src.indexOf('"use client"');
const end = src.indexOf("\ndemo.tsx");
if (start < 0 || end < 0) {
  console.error("markers", start, end);
  process.exit(1);
}
let code = src.slice(start, end).trimEnd() + "\n";
const idx = code.indexOf(".join(");
console.log("join context:", JSON.stringify(code.slice(idx, idx + 40)));
code = code.replace(/\.join\("\r?\n"\)/, '.join("\\n")');
const idx2 = code.indexOf(".join(");
console.log("after:", JSON.stringify(code.slice(idx2, idx2 + 24)));
fs.writeFileSync("src/components/ui/gradient-wave.tsx", code);
console.log("bytes", code.length);
