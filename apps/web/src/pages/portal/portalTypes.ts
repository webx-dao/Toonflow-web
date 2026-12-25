export type PortalRouteName =
  | 'portal'
  | 'portal-engine'
  | 'portal-campus'
  | 'portal-explore'
  | 'portal-pricing'
  | 'portal-works'
  | 'portal-work'
  | 'portal-about'
  | 'portal-contact';

export interface RouteState {
  name: PortalRouteName;
  params: Record<string, string>;
  query: Record<string, string>;
  path: string;
}

export type AuthRole = 'student' | 'teacher';
export type AuthMode = 'login' | 'register';
export type LabEntry = 'entry' | 'online' | 'offline' | 'payment';
export type WorkspacePanel = 'create' | 'works' | 'teacher' | 'team' | 'projects' | 'membership';
export type ModalKey = 'lab' | 'offline' | 'auth' | 'verify' | 'invite' | 'payment';
export type BillingCycle = 'month' | 'year';
export type PayMethod = 'wechat' | 'alipay';
