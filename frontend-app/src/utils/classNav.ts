/**
 * Router state that carries a class id between pages, so the id never shows in the address bar.
 * The browser keeps history state across a reload in the same tab.
 */
export type ClassNavState = { classId: string };

export function classNav(classId: string): ClassNavState {
  return { classId };
}

/** The class id passed with `classNav`, or null (direct visit, new tab). */
export function classIdFromState(state: unknown): string | null {
  const id = (state as Partial<ClassNavState> | null)?.classId;
  return typeof id === 'string' && id ? id : null;
}
