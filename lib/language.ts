import { cache } from "react";
import { resolveLocale, type Locale } from "./locale";
import { cookies, headers } from "next/headers";
import en from "./locales/en.json";
import es from "./locales/es.json";
import de from "./locales/de.json";
import it from "./locales/it.json";
import pt from "./locales/pt.json";
import nl from "./locales/nl.json";
import pl from "./locales/pl.json";
import ro from "./locales/ro.json";
import sv from "./locales/sv.json";
import el from "./locales/el.json";
import hr from "./locales/hr.json";
import sl from "./locales/sl.json";
import lv from "./locales/lv.json";

const dictionaries: Record<Locale, Record<string, string>> = {
  fr: {}, en, es, de, it, pt, nl, pl, ro, sv, el, hr, sl, lv,
};

export const language = cache(() => {
  const request = headers();
  const { locale, automatic } = resolveLocale(
    cookies().get("alpen-language")?.value,
    request.get("x-alpen-country") || request.get("x-vercel-ip-country") || request.get("cf-ipcountry") || "",
    request.get("accept-language") || "",
  );
  return { locale, automatic, messages: dictionaries[locale] };
});

export function tr(text: string) {
  const { messages } = language();
  return Object.prototype.hasOwnProperty.call(messages, text) ? messages[text] : text;
}
