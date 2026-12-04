import type { UserRole } from '../../domain/constants/user';
import type { SessionResponse } from '../../application/dto/responses/user-responses';

export interface GuardMeta {
  public?: boolean;
  roles?: UserRole[];
}

export interface RedirectTarget {
  path: string;
  query?: { redirect: string };
}

export type NavigationDecision = true | RedirectTarget;

export function resolveNavigation(
  meta: GuardMeta,
  session: Pick<SessionResponse, 'role'> | null,
  fullPath: string,
): NavigationDecision {
  if (!meta.public && !session) return { path: '/login', query: { redirect: fullPath } };
  if (meta.roles && (!session || !meta.roles.includes(session.role))) return { path: '/' };
  return true;
}
