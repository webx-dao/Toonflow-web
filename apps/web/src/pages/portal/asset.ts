export function portalAsset(file: string) {
  const base = import.meta.env.BASE_URL || "./";
  return `${base}portal/assets/${file}`;
}
