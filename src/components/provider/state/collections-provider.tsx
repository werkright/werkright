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
import type { StaticPathname } from "@/i18n/routing";
import { COLLECTIONS_STORAGE_KEY } from "@/lib/config/constants";
import { today } from "@/lib/utils/format";
import {
  ApplicationStatus,
  type Application,
  type ApplicationInput,
  type Job,
  type Me,
  type SavedJob,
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
  /** The badge count of a nav entry, undefined for pages that are not a collection. */
  count: (path: StaticPathname) => number | undefined;
  isSaved: (id: number) => boolean;
  toggleSaved: (job: Job) => void;
  isApplied: (id: number) => boolean;
  markApplied: (job: Job) => void;
  update: (id: number, patch: Partial<ApplicationInput>) => void;
  remove: (id: number) => void;
  clear: () => void;
  /** Ends the session, then forgets this browser's copy (the account keeps its data). */
  signOut: () => Promise<void>;
};

const CollectionsContext = createContext<CollectionsState | null>(null);

// The API takes the editable fields without the job, which its path already names.
const input = (a: Application): ApplicationInput => ({
  status: a.status,
  applied_at: a.applied_at,
  follow_up: a.follow_up,
  note: a.note,
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// Browsers that saved before 2026-12-17 hold camelCase entries (savedAt, appliedAt, followUp with "" for none).
function upgrade(entry: unknown): unknown {
  if (!isRecord(entry)) return entry;
  if (typeof entry.savedAt === "string")
    return { job: entry.job, saved_at: entry.savedAt };
  if (typeof entry.appliedAt === "string")
    return {
      job: entry.job,
      status: entry.status,
      applied_at: entry.appliedAt,
      follow_up: entry.followUp || null,
      note: entry.note,
    };
  return entry;
}

const isCollections = (value: unknown): value is Collections =>
  isRecord(value) && isRecord(value.saved) && isRecord(value.applications);

const upgradeAll = (group: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(group).map(([k, v]) => [k, upgrade(v)]));

function parseCollections(data: string): Collections {
  const value: unknown = JSON.parse(data);
  if (!isCollections(value)) return { saved: {}, applications: {} };
  const upgraded: unknown = {
    saved: upgradeAll(value.saved),
    applications: upgradeAll(value.applications),
  };
  return isCollections(upgraded) ? upgraded : { saved: {}, applications: {} };
}

/**
 * Saved jobs and applications. Visitors keep them in this browser, a signed in user in the
 * account: the first sign in imports what the browser had, then every change goes to the API.
 */
export function CollectionsProvider(props: ParentProps) {
  const [store, setStore, stored] = makePersisted(
    createStore<Collections>({ saved: {}, applications: {} }),
    {
      name: COLLECTIONS_STORAGE_KEY,
      hydrated: true,
      deserialize: parseCollections,
    },
  );
  const me = createMemo(() => getMe());

  // Reads the raw stored value, the delayed restore of makePersisted may not have run yet.
  const local = (): Collections | null =>
    typeof stored === "string" ? parseCollections(stored) : null;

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
          ...input(a),
        })),
      });
    }
    const [saved, applications] = await Promise.all([
      getSaved(),
      getApplications(),
    ]);
    setStore((draft) => {
      draft.saved = Object.fromEntries(saved.map((s) => [String(s.job.id), s]));
      draft.applications = Object.fromEntries(
        applications.map((a) => [String(a.job.id), a]),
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
    count: (path) =>
      path === "/saved"
        ? Object.keys(store.saved).length
        : path === "/applications"
          ? Object.keys(store.applications).length
          : undefined,
    // A property read is tracked, `in` misses keys that the restore adds later.
    isSaved: (id) => store.saved[String(id)] !== undefined,
    toggleSaved: (job) => {
      const key = String(job.id);
      const next = store.saved[key] === undefined;
      setStore((draft) => {
        if (next)
          draft.saved[key] = {
            job,
            saved_at: Temporal.Now.instant().toString(),
          };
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
        status: ApplicationStatus.applied,
        applied_at: today(),
        follow_up: null,
        note: "",
      };
      setStore((draft) => {
        draft.applications[key] = entry;
      });
      if (signedIn()) void setApplication(job.id, input(entry));
    },
    update: (id, patch) => {
      const current = store.applications[String(id)];
      if (!current) return;
      setStore((draft) => {
        const entry = draft.applications[String(id)];
        if (entry) Object.assign(entry, patch);
      });
      if (signedIn()) void setApplication(id, { ...input(current), ...patch });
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
