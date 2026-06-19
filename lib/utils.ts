import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Progress, Project, ProjectStatus } from "./types";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
export function projectStatus(project: Project, progress: Progress | undefined, level = 0): ProjectStatus {
  if (progress?.status === "PASSED") return "PASSED";
  if (progress?.status && !["LOCKED", "UNLOCKED"].includes(progress.status)) return progress.status;
  return project.requiredLevel <= level ? "UNLOCKED" : "LOCKED";
}
export function xpWindow(level: number, rules: { level:number; requiredXp:number }[]) {
  const sorted = [...rules].sort((a,b) => a.level-b.level);
  const current = sorted.find(r => r.level === level)?.requiredXp ?? 0;
  const next = sorted.find(r => r.level === level + 1)?.requiredXp ?? current;
  return { current, next, span: Math.max(1, next-current) };
}
