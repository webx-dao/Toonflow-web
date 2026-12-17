import type { Locale } from "./index";
import zhCn from "./elementPlus/zhCn.json";

type ElementLocale = typeof zhCn;
const elementLoaders: Partial<Record<Locale, () => Promise<{ default: ElementLocale }>>> = {
  "zh-TW": () => import("./elementPlus/zhTw.json"),
  en: () => import("./elementPlus/en.json"),
  ja: () => import("./elementPlus/ja.json"),
  ru: () => import("./elementPlus/ru.json"),
  vi: () => import("./elementPlus/vi.json"),
  th: () => import("./elementPlus/th.json"),
  ko: () => import("./elementPlus/ko.json"),
  hi: () => import("./elementPlus/hi.json"),
  id: () => import("./elementPlus/id.json"),
  ms: () => import("./elementPlus/ms.json"),
  fil: () => import("./elementPlus/fil.json"),
  bn: () => import("./elementPlus/bn.json"),
  ur: () => import("./elementPlus/ur.json"),
  ta: () => import("./elementPlus/ta.json"),
  te: () => import("./elementPlus/te.json"),
  mr: () => import("./elementPlus/mr.json"),
  pa: () => import("./elementPlus/pa.json"),
  ar: () => import("./elementPlus/ar.json"),
  fa: () => import("./elementPlus/fa.json"),
  tr: () => import("./elementPlus/tr.json"),
  pt: () => import("./elementPlus/pt.json"),
};
export const elementLocales: Partial<Record<Locale, ElementLocale>> & { "zh-CN": ElementLocale } = { "zh-CN": zhCn };
const elementLoading = new Map<Locale, Promise<void>>();

export function loadElementLocale(locale: Locale) {
  if (elementLocales[locale]) return Promise.resolve();
  const load = elementLoaders[locale];
  if (!load) return Promise.resolve();
  const pending = elementLoading.get(locale);
  if (pending) return pending;
  const task = load().then((pack) => { elementLocales[locale] = pack.default; }).finally(() => { elementLoading.delete(locale); });
  elementLoading.set(locale, task);
  return task;
}
