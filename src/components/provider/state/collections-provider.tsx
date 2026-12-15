import { makePersisted } from "@solid-primitives/storage";
import {
  createContext,
  createEffect,
  createMemo,
  createStore,
  useContext,
  type ParentProps,
} from "solid-js";
import {
  getApplications,
  getMe,
  getSaved,
  importLocal,
  setApplication,
  setSaved,
} from "@/lib/api/queries";
import { COLLECTIONS_STORAGE_KEY } from "@/lib/config/constants";
import type { Application, SavedJob } from "@/lib/types";
import type {
  Application as ServerApplication,
  ApplicationInput,
  Job,
  Me,
} from "@/openapi/model";

type Collections = {
  saved: Record<string, SavedJob>;
  applications: Record<string, Application>;
};

type CollectionsState = {
  store: Collections;
  /** The signed in user, null for visitors. */
  me: () => Me | null;
  counts: { saved: () => number; applications: () => number };
  isSaved: (id: number) => boolean;
  toggleSaved: (job: Job) => void;
  isApplied: (id: number) => boolean;
  markApplied: (job: Job) => void;
  update: (id: number, patch: Partial<Omit<Application, "job">>) => void;
  remove: (id: number) => void;
  clear: () => void;
  /** Ends the session, then forgets this browser's copy (the account keeps its data). */
  signOut: () => Promise<void>;
};

const CollectionsContext = createContext<CollectionsState | null>(null);

const toInput = (a: Application): ApplicationInput => ({
  status: a.status,
  applied_at: a.appliedAt,
  follow_up: a.followUp || null,
  note: a.note,
});

const fromServer = (a: ServerApplication): Application => ({
  job: a.job,
  status: a.status,
  appliedAt: a.applied_at,
  followUp: a.follow_up ?? "",
  note: a.note,
});

const isCollections = (value: unknown): value is Collections =>
  typeof value === "object" &&
  value !== null &&
  "saved" in value &&
  "applications" in value;

/**
 * Saved jobs and applications. Visitors keep them in this browser, a signed in user in the
 * account: the first sign in imports what the browser had, then every change goes to the API.
 */
export function CollectionsProvider(props: ParentProps) {
  const [store, setStore, stored] = makePersisted(
    createStore<Collections>({ saved: {}, applications: {} }),
    { name: COLLECTIONS_STORAGE_KEY, hydrated: true },
  );
  const me = createMemo(() => getMe());

  // Reads the raw stored value, the delayed restore of makePersisted may not have run yet.
  const local = (): Collections | null => {
    if (typeof stored !== "string") return null;
    const value: unknown = JSON.parse(stored);
    return isCollections(value) ? value : null;
  };

  const syncAccount = async () => {
    const before = local();
    if (
      before &&
      (Object.keys(before.saved).length ||
        Object.keys(before.applications).length)
    ) {
      await importLocal({
        saved: Object.values(before.saved).map((s) => s.job.id),
        applications: Object.values(before.applications).map((a) => ({
          job_id: a.job.id,
          ...toInput(a),
        })),
      });
    }
    const [saved, applications] = await Promise.all([
      getSaved(),
      getApplications(),
    ]);
    setStore((draft) => {
      draft.saved = Object.fromEntries(
        saved.map((s) => [
          String(s.job.id),
          { job: s.job, savedAt: s.saved_at },
        ]),
      );
      draft.applications = Object.fromEntries(
        applications.map((a) => [String(a.job.id), fromServer(a)]),
      );
    });
  };

  createEffect(me, (user) => {
    if (user) void syncAccount();
  });

  const signedIn = () => me() !== null;

  const state: CollectionsState = {
    store,
    me,
    counts: {
      saved: () => Object.keys(store.saved).length,
      applications: () => Object.keys(store.applications).length,
    },
    // A property read is tracked, `in` misses keys that the restore adds later.
    isSaved: (id) => store.saved[String(id)] !== undefined,
    toggleSaved: (job) => {
      const key = String(job.id);
      const next = store.saved[key] === undefined;
      setStore((draft) => {
        if (next) draft.saved[key] = { job, savedAt: new Date().toISOString() };
        else delete draft.saved[key];
      });
      if (signedIn()) void setSaved(job.id, next);
    },
    isApplied: (id) => store.applications[String(id)] !== undefined,
    markApplied: (job) => {
      const key = String(job.id);
      if (store.applications[key] !== undefined) return;
      const entry: Application = {
        job,
        status: "applied",
        appliedAt: new Date().toISOString().slice(0, 10),
        followUp: "",
        note: "",
      };
      setStore((draft) => {
        draft.applications[key] = entry;
      });
      if (signedIn()) void setApplication(job.id, toInput(entry));
    },
    update: (id, patch) => {
      const current = store.applications[String(id)];
      if (!current) return;
      setStore((draft) => {
        const entry = draft.applications[String(id)];
        if (entry) Object.assign(entry, patch);
      });
      if (signedIn())
        void setApplication(id, toInput({ ...current, ...patch }));
    },
    remove: (id) => {
      setStore((draft) => {
        delete draft.applications[String(id)];
      });
      if (signedIn()) void setApplication(id, null);
    },
    clear: () => {
      if (signedIn()) {
        for (const s of Object.values(store.saved))
          void setSaved(s.job.id, false);
        for (const a of Object.values(store.applications))
          void setApplication(a.job.id, null);
      }
      setStore((draft) => {
        draft.saved = {};
        draft.applications = {};
      });
    },
    signOut: async () => {
      await fetch("/auth/logout", { method: "POST" });
      setStore((draft) => {
        draft.saved = {};
        draft.applications = {};
      });
      window.location.assign("/");
    },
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
