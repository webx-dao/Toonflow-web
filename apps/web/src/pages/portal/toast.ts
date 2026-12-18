import type { InjectionKey } from "vue";

export const portalToastKey: InjectionKey<(message: string) => void> = Symbol("portalToast");
