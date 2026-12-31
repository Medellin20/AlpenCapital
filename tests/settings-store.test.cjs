const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

const source = ts.transpileModule(fs.readFileSync("lib/store.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
}).outputText;

function loadStore({ stored, failure, supabase = false, nativeContext = false } = {}) {
  const writes = [];
  const read = async () => {
    if (failure) throw failure;
    return stored;
  };
  const context = {
    exports: {},
    process: { cwd: () => "/test", env: nativeContext ? {} : { NETLIFY_BLOBS_CONTEXT: "test" } },
    console: { error() {} },
    ...(nativeContext ? { Netlify: { env: { get: () => "test" } } } : {}),
    require(name) {
      if (name === "@netlify/blobs") return { getStore: () => ({ get: read, setJSON: async (...args) => writes.push(args) }) };
      if (name === "./supabase") return {
        hasSupabaseConfig: () => supabase,
        getSupabase: () => ({ from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { data: stored }, error: failure }) }) }) }) }),
      };
      return require(name);
    },
  };
  vm.runInNewContext(source, context);
  return { ...context.exports, writes };
}

test("le numéro professionnel est fixe pour chaque stockage", async () => {
  for (const supabase of [false, true]) {
    const store = loadStore({ supabase, stored: { telephone: "0123456789", iban: "TEST", fraisDossier: 25 } });
    const settings = await store.getSettings();
    assert.equal(settings.telephone, "+39 3773462619");
    assert.equal(settings.iban, "TEST");
    assert.equal(settings.fraisDossier, 25);
  }
});

test("des champs invalides ne font pas planter le rendu", async () => {
  const store = loadStore({ stored: { telephone: null, whatsapp: 42, montantMin: null, paymentDisplay: "invalid", iban: "TEST" } });
  const settings = await store.getSettings();
  assert.equal(settings.telephone, store.DEFAULT_SETTINGS.telephone);
  assert.equal(settings.whatsapp, store.DEFAULT_SETTINGS.whatsapp);
  assert.equal(settings.montantMin, store.DEFAULT_SETTINGS.montantMin);
  assert.equal(settings.paymentDisplay, "bank");
  assert.equal(settings.iban, "TEST");
});

test("la marque est mise à jour et les autres réglages sont conservés", async () => {
  const store = loadStore({
    stored: {
      societe: "Finora",
      telephone: "+976 9911 2233",
      whatsapp: "+976 9911 2233",
      montantMin: 500000,
      montantMax: 1000000,
      dureeMax: 120,
      tauxAnnuel: 7.9,
    },
  });
  const settings = await store.getSettings();
  assert.equal(settings.societe, "Alpen Capital");
  assert.equal(settings.telephone, "+39 3773462619");
  assert.equal(settings.whatsapp, "+39 3773462619");
  assert.equal(settings.montantMin, 500000);
  assert.equal(settings.montantMax, 1000000);
  assert.equal(settings.dureeMax, 120);
  assert.equal(settings.tauxAnnuel, 7.9);
});

test("une panne ne bloque pas le rendu public et interdit toute écriture", async () => {
  for (const supabase of [false, true]) {
    const store = loadStore({ supabase, failure: new Error("Storage offline") });
    assert.equal((await store.getPublicSettings()).societe, store.DEFAULT_SETTINGS.societe);
    await assert.rejects(store.getSettings(), /Storage offline/);
    await assert.rejects(store.saveSettings({ societe: "Modified" }), /Storage offline/);
    assert.equal(store.writes.length, 0);
  }
});

test("le contexte Netlify.env sélectionne Blobs et conserve les paramètres", async () => {
  const store = loadStore({ nativeContext: true, stored: { iban: "EXISTING" } });
  assert.equal((await store.getSettings()).iban, "EXISTING");
  await store.saveSettings({ telephone: "0123456789" });
  assert.equal(store.writes.length, 1);
  assert.equal(store.writes[0][1].iban, "EXISTING");
});

test("les anciens réglages allemands et le téléphone vide utilisent les valeurs françaises", async () => {
  const store = loadStore({ stored: {
    baseline: "Online-Kreditvermittlung",
    adresse: "Deutschland",
    horaires: "Montag bis Freitag, 8–18 Uhr",
    telephone: "",
  } });
  const settings = await store.getSettings();
  assert.equal(settings.telephone, "+39 3773462619");
  assert.equal(settings.adresse, "Allemagne");
  assert.equal(settings.baseline, "Nous finançons vos projets et préparons votre avenir.");
  assert.equal(settings.horaires, "Du lundi au vendredi, de 8 h à 18 h");
});

test("un ancien formulaire ne peut pas remplacer les coordonnées", async () => {
  const store = loadStore();
  const saved = await store.saveSettings({ telephone: "old", whatsapp: "" });
  assert.equal(saved.telephone, "+39 3773462619");
  assert.equal(saved.whatsapp, saved.telephone);
});

test("les données de paiement restent réservées à l’administration", async () => {
  const store = loadStore({ stored: { iban: "TEST", fraisDossier: 35, paymentLink: "https://example.org" } });
  const visible = await store.getPublicSettings();
  for (const key of ["rib", "iban", "bic", "titulaireRib", "fraisDossier", "paymentLink", "paymentDisplay"]) {
    assert.equal(key in visible, false);
  }
  assert.equal((await store.getSettings()).iban, "TEST");
});

test("les anciennes valeurs espagnoles du site sont remplacées sans écraser une adresse précise", async () => {
  for (const adresse of ["Espagne", "España", "Spanien", "Spain", "Berlin, Allemagne"]) {
    const store = loadStore({ stored: { adresse } });
    assert.equal((await store.getSettings()).adresse, adresse.startsWith("Berlin") ? adresse : "Allemagne");
  }
});
