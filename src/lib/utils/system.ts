import { getRequestEvent, isServer } from "@solidjs/web";
import { env } from "virtual:solid-env/client";
import {
  AGENT_DOWNLOADS,
  AGENT_REPO,
  type AgentSystem,
} from "@/lib/config/constants";

/** The visitor's desktop system from the browser's user agent, null on phones and anything else. */
export function visitorSystem(): AgentSystem | null {
  const agent = isServer
    ? (getRequestEvent()?.request.headers.get("user-agent") ?? "")
    : navigator.userAgent;
  if (/Android|iPhone|iPad|CrOS/.test(agent)) return null;
  if (agent.includes("Windows")) return "windows";
  if (agent.includes("Macintosh")) return "macos";
  return agent.includes("Linux") ? "linux" : null;
}

/** The agent's downloads with the visitor's own system first. */
export const downloadsFor = (own: AgentSystem | null) =>
  AGENT_DOWNLOADS.toSorted(
    (a, b) => Number(b.system === own) - Number(a.system === own),
  );

export const AGENT_RELEASE = `${env.VITE_GITHUB_URL}/${AGENT_REPO}/releases/latest`;

/** A file of the agent's newest release. */
export const releaseFile = (file: string) =>
  `${AGENT_RELEASE}/download/${file}`;
