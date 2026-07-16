import { createI18n } from "vue-i18n";
import { useLocalStorage } from "@vueuse/core";
import zhCN from "./language/zh-CN.json";

const languageList = [
  { label: "简体中文", tips: "Chinese (Simplified)", value: "zh-CN" },
  { label: "繁體中文", tips: "Chinese (Traditional)", value: "zh-TW" },
  { label: "English", tips: "English", value: "en" },
  { label: "ไทย", tips: "Thai", value: "th-TH" },
  { label: "Tiếng Việt", tips: "Vietnamese", value: "vi-VN" },
  { label: "日本語", tips: "Japanese", value: "ja-JP" },
  { label: "Русский", tips: "Russian", value: "ru-RU" },
];

const localeLoaders: Record<string, () => Promise<{ default: Record<string, unknown> }>> = {
  "zh-CN": () => import("./language/zh-CN.json"),
  "zh-TW": () => import("./language/zh-TW.json"),
  en: () => import("./language/en.json"),
  "th-TH": () => import("./language/th_TH.json"),
  "vi-VN": () => import("./language/vi-VN.json"),
  "ja-JP": () => import("./language/ja_JP.json"),
  "ru-RU": () => import("./language/ru_RU.json"),
};

const cachedLocale = useLocalStorage("locale", "zh-CN");
const initialLocale = cachedLocale.value || "zh-CN";

/** 首屏只同步挂载中文，其余语言切换时再拉 */
const i18n = createI18n({
  legacy: false,
  locale: "zh-CN",
  fallbackLocale: "zh-CN",
  messages: {
    "zh-CN": zhCN,
  },
});

async function loadLocaleMessages(locale: string) {
  if ((i18n.global.availableLocales as string[]).includes(locale)) return;
  const loader = localeLoaders[locale];
  if (!loader) return;
  const mod = await loader();
  i18n.global.setLocaleMessage(locale, mod.default as any);
}

async function setAppLocale(locale: string) {
  await loadLocaleMessages(locale);
  (i18n.global.locale as any).value = locale;
  cachedLocale.value = locale;
}

if (initialLocale !== "zh-CN") {
  void setAppLocale(initialLocale);
}

export { languageList, cachedLocale, setAppLocale, loadLocaleMessages };
export default i18n;
