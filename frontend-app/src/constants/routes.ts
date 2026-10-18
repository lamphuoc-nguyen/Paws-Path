import type { UserRole } from "../types/auth";

/**
 * Maps each user role to its dashboard route.
 */
export const roleRedirectMap: Record<UserRole, string> = {
  PARENT: "/parent",
  SCHOOL: "/school",
  TEACHER: "/teacher-dashboard",
  STUDENT: "/map",
  ADMIN: "/admin",
};
