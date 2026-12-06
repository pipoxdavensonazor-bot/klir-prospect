import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/i18n.js", import.meta.url), "utf8");

function load(stored) {
  const storage = new Map(stored ? [["klir.lang", stored]] : []);
  const document = {
    documentElement: { lang: "" },
    readyState: "complete",
    querySelectorAll: () => [],
    getElementById: () => null,
    addEventListener() {}
  };
  const sandbox = {
    localStorage: {
      getItem: (key) => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, value) => storage.set(key, String(value))
    },
    document,
    CustomEvent: class CustomEvent {
      constructor(type) { this.type = type; }
    },
    NodeFilter: { SHOW_TEXT: 4 }
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  return sandbox;
}

test("la langue par défaut est le français", () => {
  const sandbox = load();
  assert.equal(sandbox.KlirI18n.getLang(), "fr");
  assert.equal(sandbox.document.documentElement.lang, "fr");
  assert.equal(sandbox.KlirI18n.t("Connexion"), "Connexion");
  assert.equal(sandbox.KlirI18n.t("Nouvelle recherche"), "Nouvelle recherche");
});

test("une préférence enregistrée est relue et le basculement change les libellés", () => {
  const restored = load("en");
  assert.equal(restored.KlirI18n.getLang(), "en");
  assert.equal(restored.document.documentElement.lang, "en");
  assert.equal(restored.KlirI18n.t("Connexion"), "Sign in");

  const sandbox = load();
  sandbox.KlirI18n.setLang("en");
  assert.equal(sandbox.KlirI18n.getLang(), "en");
  assert.equal(sandbox.document.documentElement.lang, "en");
  assert.equal(sandbox.localStorage.getItem("klir.lang"), "en");
  assert.equal(sandbox.KlirI18n.t("Connexion"), "Sign in");
  assert.equal(sandbox.KlirI18n.t("Nouvelle recherche"), "New search");
  assert.equal(sandbox.KlirI18n.t("Se déconnecter"), "Sign out");
  sandbox.KlirI18n.setLang("fr");
  assert.equal(sandbox.KlirI18n.t("Connexion"), "Connexion");
  assert.equal(sandbox.KlirI18n.t("Nouvelle recherche"), "Nouvelle recherche");
  sandbox.KlirI18n.setLang("de");
  assert.equal(sandbox.KlirI18n.getLang(), "fr");
});

test("chaque clé existe dans les deux dictionnaires", () => {
  const pairs = load().KlirI18n.pairs();
  const french = new Set();
  for (const [fr, en] of pairs) {
    assert.equal(typeof fr, "string");
    assert.equal(typeof en, "string");
    assert.ok(fr.length > 0);
    assert.ok(en.length > 0, fr);
    assert.equal(french.has(fr), false, "doublon " + fr);
    french.add(fr);
  }
  assert.ok(pairs.length > 200);
});

test("chaque appel ui() vise une clé traduite dans les deux langues", async () => {
  const keys = new Set(load().KlirI18n.pairs().map((pair) => pair[0]));
  const files = ["app.js", "billing.js", "projects.js", "webai.js", "webintel.js", "opportunity.js", "engine.js", "auth.js", "auth-policy.js"];
  for (const file of files) {
    const src = await readFile(new URL("../src/" + file, import.meta.url), "utf8");
    for (const match of src.matchAll(/ui\("((?:\\.|[^"\\])*)"\)/g)) {
      const key = JSON.parse('"' + match[1] + '"');
      assert.equal(keys.has(key), true, file + " : " + key);
    }
  }
});
