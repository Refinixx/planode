import type { Role } from "./types";

export function roleHome(role: Role) {
  if (role === "admin") return "/admin";
  if (role === "tutor") return "/studio";
  return "/learn";
}

export function roleLabel(role: Role) {
  if (role === "admin") return "Administrator";
  if (role === "tutor") return "Tutor";
  return "Student";
}

export function workspaceLabel(role: Role) {
  if (role === "admin") return "Admin workspace";
  if (role === "tutor") return "Tutor studio";
  return "Learner workspace";
}
