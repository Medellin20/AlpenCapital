const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

test("les treize traductions couvrent les mêmes textes publics", () => {
  const files = fs.readdirSync("lib/locales").filter(file => file.endsWith(".json"));
  assert.deepEqual(files.sort(), "de el en es hr it lv nl pl pt ro sl sv".split(" ").map(code => code + ".json"));
  const keys = new Set();
  for (const dir of ["components", "app"]) {
    for (const file of fs.readdirSync(dir, { recursive: true })) {
      if (!file.endsWith(".tsx")) continue;
      const source = fs.readFileSync(dir + "/" + file, "utf8");
      for (const match of source.matchAll(/\btr\("([^"]+)"\)/g)) keys.add(match[1]);
    }
  }
  const reference = Object.keys(require("../lib/locales/en.json")).sort();
  for (const file of files) {
    const messages = require("../lib/locales/" + file);
    assert.deepEqual(Object.keys(messages).sort(), reference);
    for (const key of new Set([...keys, ...reference])) assert.ok(messages[key]?.trim(), file + " — " + key);
  }
});

const ts = require("typescript");
const localeModule = {};
const compiled = ts.transpileModule(fs.readFileSync("lib/locale.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
require("node:vm").runInNewContext(compiled.outputText, { exports: localeModule });
const { resolveLocale } = localeModule;

test("la langue locale précède le navigateur, le choix manuel reste prioritaire", () => {
  for (const [country, expected] of Object.entries({
    DE: "de", AT: "de", GR: "el", HR: "hr", SI: "sl", IT: "it", LV: "lv",
    GB: "en", BJ: "fr", BR: "pt", ES: "es", NL: "nl", PL: "pl", MD: "ro", SE: "sv",
  })) {
    assert.equal(resolveLocale("", country, "fr-FR,en;q=0.9").locale, expected);
    assert.equal(resolveLocale("it", country, "de").locale, "it");
  }
  assert.equal(resolveLocale("fr", "DE").automatic, false);
  assert.equal(resolveLocale("invalid", "DE").automatic, true);
});

test("pays multilingues, préférences pondérées et repli allemand", () => {
  assert.equal(resolveLocale("", "CH", "en,fr;q=0.6,it-CH;q=0.9").locale, "it");
  assert.equal(resolveLocale("", "BE", "fr-BE,nl;q=0.8").locale, "fr");
  assert.equal(resolveLocale("", "CH", "en").locale, "de");
  assert.equal(resolveLocale("", "JP", "ja-JP,en;q=0.8").locale, "en");
  assert.equal(resolveLocale("", "", "lv-LV").locale, "lv");
  assert.equal(resolveLocale("__proto__", "", "ja,en;q=0,*").locale, "de");
  assert.equal(resolveLocale().locale, "de");
});
