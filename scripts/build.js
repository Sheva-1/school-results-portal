// Minifies src/ into dist/. Runs inside the Docker "builder" stage.
const fs = require("fs");
const path = require("path");
const { minify: minifyHtml } = require("html-minifier-terser");
const CleanCSS = require("clean-css");
const { minify: minifyJs } = require("terser");

const SRC = path.join(__dirname, "..", "src");
const DIST = path.join(__dirname, "..", "dist");

async function main() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST, "data"), { recursive: true });

  const html = fs.readFileSync(path.join(SRC, "index.html"), "utf8");
  fs.writeFileSync(path.join(DIST, "index.html"), await minifyHtml(html, {
    collapseWhitespace: true, removeComments: true, minifyCSS: true, minifyJS: true
  }));

  const css = fs.readFileSync(path.join(SRC, "style.css"), "utf8");
  fs.writeFileSync(path.join(DIST, "style.css"), new CleanCSS().minify(css).styles);

  const js = fs.readFileSync(path.join(SRC, "app.js"), "utf8");
  fs.writeFileSync(path.join(DIST, "app.js"), (await minifyJs(js)).code);

  const json = JSON.parse(fs.readFileSync(path.join(SRC, "data/results.json"), "utf8"));
  fs.writeFileSync(path.join(DIST, "data/results.json"), JSON.stringify(json));

  console.log("Build complete -> dist/");
}

main().catch(function (err) { console.error(err); process.exit(1); });
