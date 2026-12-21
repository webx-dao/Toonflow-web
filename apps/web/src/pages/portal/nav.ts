export const portalNav = [
  { name: "portal", key: "home", label: "首页" },
  { name: "portal-engine", key: "engine", label: "创作引擎" },
  { name: "portal-campus", key: "campus", label: "校园实验室" },
  { name: "portal-explore", key: "explore", label: "创星工场" },
  { name: "portal-pricing", key: "pricing", label: "会员中心" },
] as const;

export type PortalNavKey = (typeof portalNav)[number]["key"];
