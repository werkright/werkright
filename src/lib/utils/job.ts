import type { MessageKey } from "../../i18n";

export function workplaceKey(w?: string | null): MessageKey | null {
  const v = (w ?? "").toLowerCase();
  if (v.includes("remote")) return "JOB.WORKPLACE.REMOTE";
  if (v.includes("hybrid")) return "JOB.WORKPLACE.HYBRID";
  if (v.includes("onsite") || v.includes("on-site") || v.includes("office"))
    return "JOB.WORKPLACE.ONSITE";
  return null;
}
