import { makePersisted } from "@solid-primitives/storage";
import { revalidate } from "@solidjs/router";
import {
  createContext,
  createEffect,
  createMemo,
  createStore,
  useContext,
  type ParentProps,
} from "solid-js";
import {
  addEvents,
  createApplication,
  getApplications,
  getMe,
  getSaved,
  getSearches,
  importLocal,
  removeApplication,
  setSaved,
  setSearch,
  updateApplication,
} from "@/lib/api/queries";
import { useLocale } from "@/i18n";
import type { StaticPathname } from "@/i18n/routing";
import {
  COLLECTIONS_STORAGE_KEY,
  EVENT_STATUS,
  STATUS_EVENT,
  STATUSES,
} from "@/lib/config/constants";
import { today } from "@/lib/utils/format";
import {
  ApplicationStatus,
  Direction,
  EventKind,
  Origin,
  type ApplicationDetail,
  type Event,
  type ApplicationInput,
  type ApplicationPatch,
  type EventInput,
  type Job,
  type Me,
  type SavedJob,
  type SavedSearch,
} from "@/openapi";

type Collections = {
  saved: Record<string, SavedJob>;
  /** By application id. A visitor's entries live in this browser under the negative job id. */
  applications: Record<string, ApplicationDetail>;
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
  /** Whether a listed job is tracked, by job id. */
  isApplied: (jobId: number) => boolean;
  markApplied: (job: Job) => void;
  /** A job werkright does not list or an enquiry, for signed in users. */
  add: (input: ApplicationInput) => Promise<void>;
  update: (id: number, patch: ApplicationPatch) => void;
  remove: (id: number) => void;
  /** Adds a step to the timeline, in the account or in this browser. */
  addEvent: (id: number, event: EventInput) => Promise<void>;
  isSearchSaved: (key: string) => boolean;
  toggleSearch: (search: SearchInput) => void;
  /** The user opened the search now, its new jobs count from here. */
  markSeen: (key: string) => void;
  removeSearch: (key: string) => void;
  /** Mails the search's new jobs once a day, for signed in users. */
  setNotify: (key: string, on: boolean) => void;
  clear: () => void;
  /** Ends the session, the account keeps its data. */
  signOut: () => Promise<void>;
};

const CollectionsContext = createContext<CollectionsState | null>(null);

/** A step recorded in this browser, a negative id until the account takes it over. */
const localEvent = (kind: EventKind, at: string, text = ""): Event => ({
  id:
    -Temporal.Now.instant().epochMilliseconds -
    Math.floor(Math.random() * 1000),
  at,
  kind,
  text,
  origin: Origin.user,
});

/** Adds a step to an application kept in this browser and moves it to the step's stage when that comes later. */
function record(entry: ApplicationDetail, event: Event) {
  entry.timeline.push(event);
  entry.timeline.sort((a, b) => a.at.localeCompare(b.at));
  entry.events = entry.timeline.length;
  entry.last_event = entry.timeline.at(-1) ?? null;
  const next = EVENT_STATUS[event.kind];
  if (next && STATUSES.indexOf(next) > STATUSES.indexOf(entry.status))
    entry.status = next;
}

/** A visitor's application of a listed job, kept in this browser. */
function localApplication(job: Job, appliedAt = today()): ApplicationDetail {
  const now = Temporal.Now.instant().toString();
  const applied = localEvent(EventKind.applied, `${appliedAt}T12:00:00Z`);
  return {
    id: -job.id,
    job,
    direction: Direction.outbound,
    status: ApplicationStatus.applied,
    title: job.title,
    company: job.company,
    url: job.url,
    source: job.source,
    applied_at: appliedAt,
    follow_up: null,
    note: "",
    created_at: now,
    updated_at: now,
    events: 1,
    last_event: applied,
    timeline: [applied],
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// Browsers hold older shapes: camelCase entries before 2026-12-17 (savedAt, appliedAt, followUp with "" for
// none), then applications keyed by job id with only status, dates and note before 2026-12-21.
function upgrade(entry: unknown): unknown {
  if (!isRecord(entry)) return entry;
  if (typeof entry.savedAt === "string")
    return { job: entry.job, saved_at: entry.savedAt };
  if (!isRecord(entry.job) || typeof entry.job.id !== "number") return entry;
  if (typeof entry.id === "number")
    return Array.isArray(entry.timeline) ? entry : { ...entry, timeline: [] };
  const job: unknown = entry.job;
  if (!isJob(job)) return entry;
  const appliedAt = entry.applied_at ?? entry.appliedAt;
  const followUp = entry.follow_up ?? entry.followUp;
  return {
    ...localApplication(
      job,
      typeof appliedAt === "string" ? appliedAt : today(),
    ),
    status: entry.status,
    follow_up: typeof followUp === "string" && followUp ? followUp : null,
    note: typeof entry.note === "string" ? entry.note : "",
  };
}

const isJob = (value: unknown): value is Job =>
  isRecord(value) &&
  typeof value.id === "number" &&
  typeof value.title === "string";

const keyed = (applications: Record<string, unknown>) =>
  Object.fromEntries(
    Object.values(applications)
      .map(upgrade)
      .filter(isRecord)
      .map((a) => [String(a.id), a]),
  );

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
    applications: keyed(value.applications),
    searches: isRecord(value.searches) ? value.searches : {},
  };
  return isCollections(upgraded) ? upgraded : EMPTY();
}

/**
 * Saved jobs and applications. Visitors keep them in this browser, a signed in user in the
 * account: a sign in moves what the browser had there, then every change goes to the API.
 */
export function CollectionsProvider(props: ParentProps) {
  const me = createMemo(() => getMe());
  const locale = useLocale();
  const [browser, setBrowser, stored] = makePersisted(
    createStore<Collections>(EMPTY()),
    {
      name: COLLECTIONS_STORAGE_KEY,
      hydrated: true,
      deserialize: parseCollections,
    },
  );
  // Read while the server renders, so a signed in user's page opens complete.
  const [account, setAccount] = createStore<Collections>(async () => {
    if (!me()) return EMPTY();
    const reads = await Promise.all([
      getSaved(),
      getApplications(),
      getSearches(),
    ]);
    return {
      saved: Object.fromEntries(reads[0].map((s) => [String(s.job.id), s])),
      applications: Object.fromEntries(reads[1].map((a) => [String(a.id), a])),
      searches: Object.fromEntries(reads[2].map((s) => [s.key, s])),
    };
  }, EMPTY());

  const setStore = (change: (draft: Collections) => void) =>
    signedIn() ? setAccount(change) : setBrowser(change);

  /** Moves what this browser kept before the sign in into the account. */
  const importBrowser = async () => {
    // The raw stored value, the delayed restore of makePersisted may not have run yet.
    if (typeof stored !== "string") return;
    const before = parseCollections(stored);
    if (!Object.values(before).some((group) => Object.keys(group).length))
      return;
    await importLocal({
      saved: Object.values(before.saved).map((s) => s.job.id),
      applications: Object.values(before.applications)
        .filter((a) => a.id < 0 && a.job)
        .map((a) => ({
          job_id: -a.id,
          status: a.status,
          applied_at: a.applied_at ?? today(),
          follow_up: a.follow_up,
          note: a.note,
          events: a.timeline.map((e) => ({
            at: e.at,
            kind: e.kind,
            text: e.text,
          })),
        })),
      searches: Object.values(before.searches),
    });
    setBrowser((draft) => {
      Object.assign(draft, EMPTY());
    });
    revalidate([getSaved.key, getApplications.key, getSearches.key]);
  };

  createEffect(me, (user) => {
    if (user) void importBrowser();
  });

  const signedIn = () => me() !== null;

  const state: CollectionsState = {
    get store() {
      return signedIn() ? account : browser;
    },
    me,
    counts: {
      saved: () => Object.keys(state.store.saved).length,
      applications: () => Object.keys(state.store.applications).length,
      searches: () => Object.keys(state.store.searches).length,
    },
    count: (path) =>
      path === "/saved"
        ? Object.keys(state.store.saved).length
        : path === "/applications"
          ? Object.keys(state.store.applications).length
          : undefined,
    // A property read is tracked, `in` misses keys that the restore adds later.
    isSaved: (id) => state.store.saved[String(id)] !== undefined,
    toggleSaved: (job) => {
      const key = String(job.id);
      const next = state.store.saved[key] === undefined;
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
    isApplied: (jobId) =>
      Object.values(state.store.applications).some((a) => a.job?.id === jobId),
    markApplied: (job) => {
      if (state.isApplied(job.id)) return;
      const entry = localApplication(job);
      setStore((draft) => {
        draft.applications[String(entry.id)] = entry;
      });
      if (!signedIn()) return;
      void createApplication({ job_id: job.id }).then((detail) =>
        setStore((draft) => {
          delete draft.applications[String(entry.id)];
          draft.applications[String(detail.id)] = detail;
        }),
      );
    },
    add: async (input) => {
      if (!signedIn()) return;
      const detail = await createApplication(input);
      setStore((draft) => {
        draft.applications[String(detail.id)] = detail;
      });
    },
    update: (id, patch) => {
      const current = state.store.applications[String(id)];
      if (current === undefined) return;
      const moved = patch.status && patch.status !== current.status;
      setStore((draft) => {
        const entry = draft.applications[String(id)];
        if (!entry) return;
        Object.assign(entry, patch);
        // A stage set by hand is also a step, as the API records it.
        const kind = patch.status ? STATUS_EVENT[patch.status] : null;
        if (id < 0 && moved && kind)
          record(entry, localEvent(kind, Temporal.Now.instant().toString()));
      });
      if (!signedIn() || id < 0) return;
      const sent = updateApplication(id, patch);
      // Other fields stay as typed, an answer may be older than the field.
      if (moved)
        void sent.then((detail) =>
          setStore((draft) => {
            const entry = draft.applications[String(id)];
            if (!entry) return;
            entry.timeline = detail.timeline;
            entry.events = detail.events;
            entry.last_event = detail.last_event;
          }),
        );
      else void sent;
    },
    remove: (id) => {
      setStore((draft) => {
        delete draft.applications[String(id)];
      });
      if (signedIn() && id > 0) void removeApplication(id);
    },
    addEvent: async (id, event) => {
      if (!signedIn() || id < 0) {
        setStore((draft) => {
          const entry = draft.applications[String(id)];
          if (entry)
            record(entry, localEvent(event.kind, event.at, event.text));
        });
        return;
      }
      const detail = await addEvents(id, [event]);
      setStore((draft) => {
        const entry = draft.applications[String(id)];
        if (entry) Object.assign(entry, detail);
      });
    },
    isSearchSaved: (key) => state.store.searches[key] !== undefined,
    toggleSearch: (search) => {
      const key = searchKeyOf(search.path, search.query);
      if (state.store.searches[key] !== undefined) {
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
      const current = state.store.searches[key];
      if (!current) return;
      const entry = { ...current, seen_at: Temporal.Now.instant().toString() };
      setStore((draft) => {
        draft.searches[key] = entry;
      });
      if (signedIn()) void setSearch(entry, key);
    },
    setNotify: (key, on) => {
      const current = state.store.searches[key];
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
        for (const s of Object.values(state.store.saved))
          void setSaved(s.job.id, false);
        for (const a of Object.values(state.store.applications))
          if (a.id > 0) void removeApplication(a.id);
        for (const key of Object.keys(state.store.searches))
          void setSearch(null, key);
      }
      setStore((draft) => {
        Object.assign(draft, EMPTY());
      });
    },
    signOut: async () => {
      await fetch("/auth/logout", { method: "POST" });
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
