import {readFileSync, statSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {resolve} from "node:path";
import {execFileSync} from "node:child_process";

const root = fileURLToPath(new URL("./dist/", import.meta.url));
const page = readFileSync(root + "index.html", "utf8");
const styles = readFileSync(root + "style.css", "utf8");
const targets = new Set([...page.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
const localFiles = new Set();
for (const [, target] of page.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
  if (target.startsWith("#")) {
    if (!targets.has(target.slice(1))) throw Error("Unknown anchor " + target);
  } else if (!/^(https:|mailto:)/.test(target)) {
    localFiles.add(target);
  }
}
for (const [, path] of styles.matchAll(/url\((assets\/[^)]+)\)/g)) localFiles.add(path);
for (const path of localFiles) {
  const file = resolve(root, path);
  if (!file.startsWith(root) || !statSync(file).isFile() || !statSync(file).size) {
    throw Error("Missing asset " + path);
  }
}
if (!readFileSync(root + "Kundan-Kumar-Resume.pdf").subarray(0,5).equals(Buffer.from("%PDF-"))) {
  throw Error("Invalid resume PDF");
}
execFileSync(process.execPath, ["--check", root + "main.js"], {stdio: "inherit"});
console.log("Checked navigation, JavaScript, resume and " + localFiles.size + " linked files.");
