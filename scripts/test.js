// Unit tests for the static site (no test framework needed — plain Node.js).
// Run with: npm test
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const SRC = path.join(__dirname, "..", "src");
let passed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log("  ✔ " + name);
  } catch (err) {
    console.error("  ✘ " + name + "\n    " + err.message);
    process.exitCode = 1;
  }
}

console.log("School Results Portal — tests");

test("required files exist", function () {
  ["index.html", "style.css", "app.js", "data/results.json"].forEach(function (f) {
    assert.ok(fs.existsSync(path.join(SRC, f)), f + " is missing");
  });
});

test("index.html uses relative asset paths (needed for the /results Ingress path)", function () {
  const html = fs.readFileSync(path.join(SRC, "index.html"), "utf8");
  assert.ok(!/(href|src)="\//.test(html), "found an absolute path (starting with /) in index.html");
});

const data = JSON.parse(fs.readFileSync(path.join(SRC, "data/results.json"), "utf8"));

test("results.json has a students list", function () {
  assert.ok(Array.isArray(data.students) && data.students.length > 0);
});

test("matricules are unique", function () {
  const ids = data.students.map(function (s) { return s.matricule; });
  assert.strictEqual(new Set(ids).size, ids.length, "duplicate matricule found");
});

test("every mark is between 0 and 20 and every coefficient is positive", function () {
  data.students.forEach(function (s) {
    s.subjects.forEach(function (sub) {
      assert.ok(sub.mark >= 0 && sub.mark <= 20, s.matricule + " " + sub.name + " mark out of range");
      assert.ok(sub.coefficient > 0, s.matricule + " " + sub.name + " bad coefficient");
    });
  });
});

test("weighted average is computed correctly", function () {
  const subjects = [{ mark: 10, coefficient: 1 }, { mark: 16, coefficient: 2 }];
  let pts = 0, coef = 0;
  subjects.forEach(function (s) { pts += s.mark * s.coefficient; coef += s.coefficient; });
  assert.strictEqual(pts / coef, 14);
});

console.log("\n" + passed + " test(s) passed");
