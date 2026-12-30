export const languages = {
  de: "Deutsch", fr: "Français", en: "English", es: "Español", it: "Italiano",
  pt: "Português", nl: "Nederlands", pl: "Polski", ro: "Română", sv: "Svenska",
  el: "Ελληνικά", hr: "Hrvatski", sl: "Slovenščina", lv: "Latviešu",
};
export type Locale = keyof typeof languages;
export const defaultLocale: Locale = "de";

const countries: Record<Locale, string> = {
  de: "DE AT LI",
  fr: "FR MC BJ BF CI GA GN ML NE SN TG CD CG GF GP MQ RE YT NC PF PM WF BL MF",
  en: "GB US AU NZ IE ZA NG GH KE UG ZM ZW JM TT BS BB AG DM GD KN LC VC GY BZ IN PH SG MT BW GM LR SL MW NA SS FJ PG SB VU WS TO FM MH PW KI NR TV GI IM JE GG GU VI",
  es: "ES MX AR BO CL CO CR CU DO EC SV GQ GT HN NI PA PY PE PR UY VE",
  it: "IT SM VA",
  pt: "PT BR AO CV GW MZ ST TL",
  nl: "NL SR AW CW",
  pl: "PL",
  ro: "RO MD",
  sv: "SE AX",
  el: "GR CY",
  hr: "HR",
  sl: "SI",
  lv: "LV",
};

const byCountry = new Map<string, Locale[]>();
for (const code of Object.keys(countries) as Locale[]) {
  for (const country of countries[code].split(" ")) byCountry.set(country, [code]);
}
// In multilingual countries, prefer a local language listed by the browser.
byCountry.set("CH", ["de", "fr", "it"]);
byCountry.set("BE", ["nl", "fr", "de"]);
byCountry.set("CA", ["en", "fr"]);
byCountry.set("LU", ["fr", "de"]);
byCountry.set("CM", ["fr", "en"]);
byCountry.set("HT", ["fr"]);
byCountry.set("RW", ["en", "fr"]);

function supported(value: string): value is Locale {
  return Object.prototype.hasOwnProperty.call(languages, value);
}

export function resolveLocale(choice = "", country = "", acceptLanguage = "") {
  if (supported(choice)) return { locale: choice, automatic: false };
  const preferred = acceptLanguage.split(",").map(entry => {
    const [tag, weight] = entry.trim().toLowerCase().split(/\s*;\s*q\s*=\s*/);
    return { code: tag.split("-")[0], quality: weight === undefined ? 1 : Number(weight) };
  }).filter(({ quality }) => quality > 0 && quality <= 1)
    .sort((a, b) => b.quality - a.quality)
    .map(({ code }) => code).filter(supported);
  const local = byCountry.get(country.trim().toUpperCase());
  const locale = local
    ? preferred.find(code => local.includes(code)) ?? local[0]
    : preferred[0] ?? defaultLocale;
  return { locale, automatic: true };
}
