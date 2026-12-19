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
  getSearches,
  importLocal,
  setApplication,
  setSaved,
  setSearch,
} from "@/lib/api/queries";
import { useLocale } from "@/i18n";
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
  type SavedSearch,
} from "@/openapi";

type Collections = {
  saved: Record<string, SavedJob>;
  applications: Record<string, Application>;
  /** Saved list searches by key (`path?query`). */
  searches: Record<string, SavedSearch>;
};

/** A list search to keep: `query` is the canonical query of the list (`canonicalQuery`). */
export type SearchInput = {
  path: "/jobs" | "/freelance";
  query: string;
  label: string;
};

export const searchKeyOf = (path: string, query: string) => `${path}?${query}`;

type CollectionsState = {
  store: Collections;
  /** The signed in user, null for visitors. */
  me: () => Me | null;
  counts: {
    saved: () => number;
    applications: () => number;
    searches: () => number;
  };
  /** The badge count of a nav entry, undefined for pages that are not a collection. */
  count: (path: StaticPathname) => number | undefined;
  isSaved: (id: number) => boolean;
  toggleSaved: (job: Job) => void;
  isApplied: (id: number) => boolean;
  markApplied: (job: Job) => void;
  update: (id: number, patch: Partial<ApplicationInput>) => void;
  remove: (id: number) => void;
  isSearchSaved: (key: string) => boolean;
  toggleSearch: (search: SearchInput) => void;
  /** The user opened the search now, its new jobs count from here. */
  markSeen: (key: string) => void;
  removeSearch: (key: string) => void;
  /** Mails the search's new jobs once a day, for signed in users. */
  setNotify: (key: string, on: boolean) => void;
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

const EMPTY = (): Collections => ({
  saved: {},
  applications: {},
  searches: {},
});

const isCollections = (value: unknown): value is Collections =>
  isRecord(value) &&
  isRecord(value.saved) &&
  isRecord(value.applications) &&
  isRecord(value.searches);

const upgradeAll = (group: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(group).map(([k, v]) => [k, upgrade(v)]));

function parseCollections(data: string): Collections {
  const value: unknown = JSON.parse(data);
  if (
    !isRecord(value) ||
    !isRecord(value.saved) ||
    !isRecord(value.applications)
  )
    return EMPTY();
  // Browsers that stored before saved searches existed have no `searches`.
  const upgraded: unknown = {
    saved: upgradeAll(value.saved),
    applications: upgradeAll(value.applications),
    searches: isRecord(value.searches) ? value.searches : {},
  };
  return isCollections(upgraded) ? upgraded : EMPTY();
}

/**
 * Saved jobs and applications. Visitors keep them in this browser, a signed in user in the
 * account: the first sign in imports what the browser had, then every change goes to the API.
 */
export function CollectionsProvider(props: ParentProps) {
  const [store, setStore, stored] = makePersisted(
    createStore<Collections>(EMPTY()),
    {
      name: COLLECTIONS_STORAGE_KEY,
      hydrated: true,
      deserialize: parseCollections,
    },
  );
  const me = createMemo(() => getMe());
  const locale = useLocale();

  // Reads the raw stored value, the delayed restore of makePersisted may not have run yet.
  const local = (): Collections | null =>
    typeof stored === "string" ? parseCollections(stored) : null;

  const syncAccount = async () => {
    const before = local();
    if (
      before &&
      (Object.keys(before.saved).length ||
        Object.keys(before.applications).length ||
        Object.keys(before.searches).length)
    ) {
      await importLocal({
        saved: Object.values(before.saved).map((s) => s.job.id),
        applications: Object.values(before.applications).map((a) => ({
          job_id: a.job.id,
          ...input(a),
        })),
        searches: Object.values(before.searches),
      });
    }
    const [saved, applications, searches] = await Promise.all([
      getSaved(),
      getApplications(),
      getSearches(),
    ]);
    setStore((draft) => {
      draft.saved = Object.fromEntries(saved.map((s) => [String(s.job.id), s]));
      draft.applications = Object.fromEntries(
        applications.map((a) => [String(a.job.id), a]),
      );
      draft.searches = Object.fromEntries(searches.map((s) => [s.key, s]));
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
      searches: () => Object.keys(store.searches).length,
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
    isSearchSaved: (key) => store.searches[key] !== undefined,
    toggleSearch: (search) => {
      const key = searchKeyOf(search.path, search.query);
      if (store.searches[key] !== undefined) {
        state.removeSearch(key);
        return;
      }
      const now = Temporal.Now.instant().toString();
      const entry: SavedSearch = {
        key,
        ...search,
        created_at: now,
        seen_at: now,
        notify: false,
        locale: locale(),
      };
      setStore((draft) => {
        draft.searches[key] = entry;
      });
      if (signedIn()) void setSearch(entry, key);
    },
    markSeen: (key) => {
      const current = store.searches[key];
      if (!current) return;
      const entry = { ...current, seen_at: Temporal.Now.instant().toString() };
      setStore((draft) => {
        draft.searches[key] = entry;
      });
      if (signedIn()) void setSearch(entry, key);
    },
    setNotify: (key, on) => {
      const current = store.searches[key];
      if (!current || !signedIn()) return;
      const entry = { ...current, notify: on };
      setStore((draft) => {
        draft.searches[key] = entry;
      });
      void setSearch(entry, key);
    },
    removeSearch: (key) => {
      setStore((draft) => {
        delete draft.searches[key];
      });
      if (signedIn()) void setSearch(null, key);
    },
    clear: () => {
      if (signedIn()) {
        for (const s of Object.values(store.saved))
          void setSaved(s.job.id, false);
        for (const a of Object.values(store.applications))
          void setApplication(a.job.id, null);
        for (const key of Object.keys(store.searches))
          void setSearch(null, key);
      }
      setStore((draft) => {
        draft.saved = {};
        draft.applications = {};
        draft.searches = {};
      });
    },
    signOut: async () => {
      await fetch("/auth/logout", { method: "POST" });
      setStore((draft) => {
        draft.saved = {};
        draft.applications = {};
        draft.searches = {};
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
