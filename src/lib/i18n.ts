import type { LocaleId } from "./types";
import raw from "./locales.json";

export type Dict = {
  [K in keyof typeof raw.en]: string;
};

const dict = raw as Record<LocaleId, Dict>;

export const LOCALE_OPTIONS: { id: LocaleId; label: string }[] = [
  { id: "en", label: "English" },
  { id: "zh", label: "简体中文" },
  { id: "zh-TW", label: "繁體中文" },
  { id: "ja", label: "日本語" },
  { id: "ko", label: "한국어" },
  { id: "es", label: "Español" },
  { id: "pt", label: "Português" },
  { id: "fr", label: "Français" },
  { id: "it", label: "Italiano" },
  { id: "el", label: "Ελληνικά" },
  { id: "ca", label: "Català" },
  { id: "sv", label: "Svenska" },
  { id: "nb", label: "Norsk" },
  { id: "da", label: "Dansk" },
  { id: "fi", label: "Suomi" },
  { id: "is", label: "Íslenska" },
];

const ALIASES: Record<string, LocaleId> = {
  en: "en",
  "en-us": "en",
  "en-gb": "en",
  "en-ca": "en",
  "en-au": "en",
  zh: "zh",
  "zh-cn": "zh",
  "zh-sg": "zh",
  "zh-hans": "zh",
  "zh-tw": "zh-TW",
  "zh-hk": "zh-TW",
  "zh-mo": "zh-TW",
  "zh-hant": "zh-TW",
  ja: "ja",
  "ja-jp": "ja",
  ko: "ko",
  "ko-kr": "ko",
  es: "es",
  "es-es": "es",
  "es-mx": "es",
  "es-ar": "es",
  "es-co": "es",
  "es-cl": "es",
  "es-pe": "es",
  "es-us": "es",
  pt: "pt",
  "pt-br": "pt",
  "pt-pt": "pt",
  fr: "fr",
  "fr-fr": "fr",
  "fr-ca": "fr",
  "fr-be": "fr",
  "fr-ch": "fr",
  it: "it",
  "it-it": "it",
  "it-ch": "it",
  el: "el",
  "el-gr": "el",
  ca: "ca",
  "ca-es": "ca",
  sv: "sv",
  "sv-se": "sv",
  "sv-fi": "sv",
  nb: "nb",
  no: "nb",
  "nb-no": "nb",
  "nn-no": "nb",
  da: "da",
  "da-dk": "da",
  fi: "fi",
  "fi-fi": "fi",
  is: "is",
  "is-is": "is",
};

export function detectLocale(
  languages: readonly string[] | string | undefined = undefined,
): LocaleId {
  const list =
    typeof languages === "string"
      ? [languages]
      : languages && languages.length
        ? [...languages]
        : typeof navigator !== "undefined"
          ? [...(navigator.languages ?? []), navigator.language]
          : [];

  for (const rawLang of list) {
    if (!rawLang) continue;
    const lower = rawLang.toLowerCase().replace(/_/g, "-");
    if (ALIASES[lower]) return ALIASES[lower];
    const base = lower.split("-")[0];
    if (ALIASES[base]) return ALIASES[base];
  }
  return "en";
}

export function t(locale: LocaleId): Dict {
  return dict[locale] ?? dict.en;
}

export function htmlLang(locale: LocaleId): string {
  const map: Record<LocaleId, string> = {
    en: "en",
    zh: "zh-CN",
    "zh-TW": "zh-TW",
    ja: "ja",
    ko: "ko",
    es: "es",
    pt: "pt",
    fr: "fr",
    it: "it",
    el: "el",
    sv: "sv",
    nb: "nb",
    da: "da",
    fi: "fi",
    is: "is",
    ca: "ca",
  };
  return map[locale] ?? "en";
}
