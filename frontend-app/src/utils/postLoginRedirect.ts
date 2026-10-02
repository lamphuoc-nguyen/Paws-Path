import { roleRedirectMap } from "../constants/routes";
import type { UserRole } from "../types/auth";

/**
 * Roles allowed per protected route. Mirrors the <ProtectedRoute roles> declared
 * in App.tsx; paths not listed here fall back to the role's own dashboard.
 */
const ROUTE_ROLES: Record<string, UserRole[] | "any"> = {
  "/teacher-dashboard": ["TEACHER"],
  "/class-management": ["TEACHER", "SCHOOL"],
  "/assignments": ["TEACHER"],
  "/teacher": ["TEACHER"],
  "/student": ["TEACHER", "SCHOOL"],
  "/3d-map": ["TEACHER"],
  "/school-profile": ["TEACHER", "SCHOOL"],
  "/parent": ["PARENT"],
  "/school": ["SCHOOL"],
  "/map": "any",
};

type FromLocation = { pathname?: string; search?: string } | undefined;

/** Where to send a user after login: the page they were bounced from, if their role may open it. */
export function getPostLoginTarget(role: UserRole, from: FromLocation): string {
  const fallback = roleRedirectMap[role];
  const pathname = from?.pathname;
  if (!pathname) return fallback;

  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const key = Object.keys(ROUTE_ROLES).find((p) => clean === p || clean.startsWith(`${p}/`));
  if (!key) return fallback;

  const allowed = ROUTE_ROLES[key];
  if (allowed === "any" || allowed.includes(role)) return clean + (from?.search ?? "");
  return fallback;
}
