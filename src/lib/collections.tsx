import { makePersisted } from "@solid-primitives/storage";
import {
  createContext,
  createStore,
  useContext,
  type ParentProps,
} from "solid-js";
import type { MessageKey } from "../i18n";
import type { Job } from "../openapi";

export const STATUSES = [
  "applied",
  "interviewing",
  "offer",
  "rejected",
  "archived",
] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<Status, MessageKey> = {
  applied: "STATUS.APPLIED",
  interviewing: "STATUS.INTERVIEWING",
  offer: "STATUS.OFFER",
  rejected: "STATUS.REJECTED",
  archived: "STATUS.ARCHIVED",
};

export type SavedJob = { job: Job; savedAt: string };

/** What Jobright's tracker lacks and job seekers ask for: a note and a follow up date. */
export type Application = {
  job: Job;
  status: Status;
  appliedAt: string;
  followUp: string;
  note: string;
};

type Collections = {
  saved: Record<string, SavedJob>;
  applications: Record<string, Application>;
};

type CollectionsState = {
  store: Collections;
  isSaved: (id: number) => boolean;
  toggleSaved: (job: Job) => void;
  isApplied: (id: number) => boolean;
  markApplied: (job: Job) => void;
  update: (id: number, patch: Partial<Omit<Application, "job">>) => void;
  remove: (id: number) => void;
  clear: () => void;
};

const CollectionsContext = createContext<CollectionsState | null>(null);

/** Saved jobs and applications live in this browser until accounts exist. */
export function CollectionsProvider(props: ParentProps) {
  const [store, setStore] = makePersisted(
    createStore<Collections>({ saved: {}, applications: {} }),
    { name: "werkright-collections", hydrated: true },
  );
  const state: CollectionsState = {
    store,
    // A property read is tracked, `in` misses keys that the restore adds later.
    isSaved: (id) => store.saved[String(id)] !== undefined,
    toggleSaved: (job) =>
      setStore((draft) => {
        const key = String(job.id);
        if (key in draft.saved) delete draft.saved[key];
        else draft.saved[key] = { job, savedAt: new Date().toISOString() };
      }),
    isApplied: (id) => store.applications[String(id)] !== undefined,
    markApplied: (job) =>
      setStore((draft) => {
        const key = String(job.id);
        if (key in draft.applications) return;
        draft.applications[key] = {
          job,
          status: "applied",
          appliedAt: new Date().toISOString().slice(0, 10),
          followUp: "",
          note: "",
        };
      }),
    update: (id, patch) =>
      setStore((draft) => {
        const entry = draft.applications[String(id)];
        if (entry) Object.assign(entry, patch);
      }),
    remove: (id) =>
      setStore((draft) => {
        delete draft.applications[String(id)];
      }),
    clear: () =>
      setStore((draft) => {
        draft.saved = {};
        draft.applications = {};
      }),
  };
  return (
    <CollectionsContext value={state}>{props.children}</CollectionsContext>
  );
}

export function useCollections(): CollectionsState {
  const ctx = useContext(CollectionsContext);
  if (!ctx) throw new Error("useCollections needs a CollectionsProvider");
  return ctx;
}
