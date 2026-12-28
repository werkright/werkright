import {
  makePersisted,
  type PersistenceSyncAPI,
} from "@solid-primitives/storage";
import { revalidate } from "@solidjs/router";
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  createStore,
  onSettled,
  snapshot,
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
  readMe,
  removeApplication,
  removeEvent,
  setSaved,
  setSearch,
  updateApplication,
} from "@/lib/api/queries";
import { useLocale } from "@/i18n";
import type { StaticPathname } from "@/i18n/routing";
import {
  COLLECTIONS_STORAGE_KEY,
  EVENT_STATUS,
  FREE_SEARCHES,
  PLAN_LIMIT,
  STATUS_EVENT,
  STATUSES,
} from "@/lib/config/constants";
import { dayStamp, today } from "@/lib/utils/format";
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
  /** The last change did not reach the account and was taken back. */
  failed: () => "change" | "limit" | "signOut" | undefined;
  dismissFailed: () => void;
  /** Whether this ad or another one of the same job is saved. */
  isSaved: (job: Job) => boolean;
  toggleSaved: (job: Job) => void;
  /** Whether this ad or another one of the same job is tracked. */
  isApplied: (job: Job) => boolean;
  markApplied: (job: Job) => void;
  /** A job werkright does not list or an enquiry, for signed in users. Returns its id, rejects when it was not saved. */
  add: (input: ApplicationInput) => Promise<number | undefined>;
  update: (id: number, patch: ApplicationPatch) => void;
  /** The same for a form, rejects when it was not saved. */
  save: (id: number, patch: ApplicationPatch) => Promise<void>;
  remove: (id: number) => void;
  /** Adds a step to the timeline, in the account or in this browser. Rejects when it was not saved. */
  addEvent: (id: number, event: EventInput) => Promise<void>;
  /** Takes a step out again, and the stage it had set. */
  removeEvent: (id: number, eventId: number) => void;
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

/** Takes a step out. A stage that no other step stands for goes back to the furthest one left. */
function erase(entry: ApplicationDetail, eventId: number) {
  const gone = entry.timeline.find((e) => e.id === eventId);
  if (!gone) return;
  entry.timeline = entry.timeline.filter((e) => e.id !== eventId);
  entry.events = entry.timeline.length;
  entry.last_event = entry.timeline.at(-1) ?? null;
  const left = entry.timeline.map((e) => EVENT_STATUS[e.kind]);
  if (EVENT_STATUS[gone.kind] === entry.status && !left.includes(entry.status))
    entry.status =
      STATUSES.findLast((status) => left.includes(status)) ?? entry.status;
}

/** A visitor's application of a listed job, kept in this browser. */
function localApplication(job: Job, appliedAt = today()): ApplicationDetail {
  const now = Temporal.Now.instant().toString();
  const applied = localEvent(EventKind.applied, dayStamp(appliedAt));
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

/** Saved entries, also those an older version turned into applications and stored without their date. */
const keyedSaved = (saved: Record<string, unknown>) => {
  const entries: Record<string, SavedJob> = {};
  for (const entry of Object.values(saved)) {
    if (!isRecord(entry)) continue;
    const job: unknown = entry.job;
    if (!isJob(job)) continue;
    const at = entry.saved_at ?? entry.savedAt;
    entries[String(job.id)] = {
      job,
      saved_at: typeof at === "string" ? at : Temporal.Now.instant().toString(),
    };
  }
  return entries;
};

/** The ad that leads the job's group, entries older browsers hold do not know it. */
const leadOf = (job: Job) => job.lead_id ?? job.id;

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
    saved: keyedSaved(value.saved),
    applications: keyed(value.applications),
    searches: isRecord(value.searches) ? value.searches : {},
  };
  return isCollections(upgraded) ? upgraded : EMPTY();
}

/** Takes over what another tab stored. The library's `storageSync` drops the changes of tabs that show another address. */
const otherTabs: PersistenceSyncAPI = [
  (subscriber) => {
    const take = (event: StorageEvent) =>
      subscriber({
        key: event.key ?? "",
        newValue: event.newValue,
        timeStamp: event.timeStamp,
      });
    window.addEventListener("storage", take);
    return () => window.removeEventListener("storage", take);
  },
  () => {},
];

const isLimit = (error: unknown) =>
  error instanceof Error && error.message === PLAN_LIMIT;

/** After a refused write the account may differ from what is shown, unless the API is out of reach. */
const recover = async () => {
  if ((await readMe().catch(() => undefined)) === undefined) return;
  revalidate([getMe.key, getSaved.key, getApplications.key, getSearches.key]);
};

/**
 * Saved jobs and applications. Visitors keep them in this browser, a signed in user in the
 * account: a sign in moves what the browser had there, then every change goes to the API.
 */
export function CollectionsProvider(props: ParentProps) {
  const me = createMemo(() => getMe());
  const locale = useLocale();
  const [browser, setBrowser] = makePersisted(
    createStore<Collections>(EMPTY()),
    {
      name: COLLECTIONS_STORAGE_KEY,
      hydrated: true,
      deserialize: parseCollections,
      sync: otherTabs,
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

  const [failed, setFailed] = createSignal<"change" | "limit" | "signOut">();
  /** What the API makes of an application shown under a negative id until it answers. */
  const created = new Map<number, Promise<number>>();

  /**
   * Changes one group of the collections. A visitor's change stays in the browser. In the account it shows at
   * once and is sent, one request per entry at a time, then the entry takes what the API stored last.
   */
  const writer = <T extends object>(
    group: (collections: Collections) => Record<string, T>,
  ) => {
    const queues = new Map<
      string,
      { last: Promise<void>; stored: T | undefined }
    >();
    return async (
      key: string,
      change: (entries: Record<string, T>) => void,
      send: () => Promise<T | undefined>,
    ) => {
      if (!signedIn()) {
        setBrowser((draft) => change(group(draft)));
        return;
      }
      const queue = queues.get(key) ?? {
        last: Promise.resolve(),
        stored: snapshot(group(account)[key]),
      };
      queues.set(key, queue);
      setAccount((draft) => change(group(draft)));
      const sent = queue.last.then(send);
      const last = sent.then(
        (stored) => {
          queue.stored = stored;
        },
        () => {},
      );
      queue.last = last;
      await last;
      if (queue.last === last) {
        queues.delete(key);
        setAccount((draft) => {
          const entries = group(draft);
          const entry = entries[key];
          if (!queue.stored) delete entries[key];
          else if (entry) Object.assign(entry, queue.stored);
          else entries[key] = queue.stored;
        });
      }
      try {
        await sent;
      } catch (error) {
        // Nothing to read again after a limit, and it would take the message away.
        if (!isLimit(error)) void recover();
        throw error;
      }
    };
  };
  const writeSaved = writer((c) => c.saved);
  const writeApplication = writer((c) => c.applications);
  const writeSearch = writer((c) => c.searches);

  /** A write without a form of its own, the app shell says when it failed. */
  const report = (write: Promise<void>) => {
    setFailed(undefined);
    void write.catch((error: unknown) =>
      setFailed(isLimit(error) ? "limit" : "change"),
    );
  };

  const dropSaved = (id: number) =>
    report(
      writeSaved(
        String(id),
        (entries) => {
          delete entries[String(id)];
        },
        async () => {
          await setSaved(id, false);
          return undefined;
        },
      ),
    );

  /** Changes fields of a saved search. */
  const patchSearch = (
    key: string,
    patch: Partial<Pick<SavedSearch, "seen_at" | "notify">>,
  ) => {
    const current = state.store.searches[key];
    if (!current) return;
    const next = { ...current, ...patch };
    report(
      writeSearch(
        key,
        (entries) => {
          const entry = entries[key];
          if (entry) Object.assign(entry, patch);
        },
        async () => {
          await setSearch(next, key);
          return next;
        },
      ),
    );
  };

  /** Moves what this browser kept before the sign in into the account. */
  const importBrowser = async () => {
    // Read from the storage, the delayed restore of makePersisted may not have run yet.
    const stored = localStorage.getItem(COLLECTIONS_STORAGE_KEY);
    if (stored === null) return;
    const before = parseCollections(stored);
    if (!Object.values(before).some((group) => Object.keys(group).length))
      return;
    await importLocal({
      saved: Object.values(before.saved).map((s) => ({
        job_id: s.job.id,
        saved_at: s.saved_at,
      })),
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
    if (user) report(importBrowser());
  });

  const signedIn = () => me() !== null;

  /** Deletes a step of the account, `before` is the stage it had set. */
  const takeBack = async (
    id: number,
    eventId: number,
    before: ApplicationStatus | undefined,
  ) => {
    await removeEvent(id, eventId);
    const left = snapshot(account.applications[String(id)]);
    if (!left || left.status === before) return left;
    const detail = await updateApplication(id, { status: left.status });
    // The API records a stage set by hand as a step, going back is none.
    for (const e of detail.timeline)
      if (!left.timeline.some((l) => l.id === e.id))
        await removeEvent(id, e.id);
    return left;
  };

  // The browser's back button may show a page as it was before a sign out.
  const reload = (event: PageTransitionEvent) => {
    if (event.persisted && signedIn()) window.location.reload();
  };
  // The user's agent writes to the account while the page is open in another tab.
  const refresh = () => {
    if (document.visibilityState === "visible" && signedIn())
      revalidate([getSaved.key, getApplications.key]);
  };
  onSettled(() => {
    window.addEventListener("pageshow", reload);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("pageshow", reload);
      document.removeEventListener("visibilitychange", refresh);
    };
  });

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
    failed,
    dismissFailed: () => setFailed(undefined),
    isSaved: (job) =>
      Object.values(state.store.saved).some(
        (s) => leadOf(s.job) === leadOf(job),
      ),
    toggleSaved: (job) => {
      const same = Object.values(state.store.saved).filter(
        (s) => leadOf(s.job) === leadOf(job),
      );
      if (same.length) {
        for (const s of same) dropSaved(s.job.id);
        return;
      }
      const entry = { job, saved_at: Temporal.Now.instant().toString() };
      report(
        writeSaved(
          String(job.id),
          (entries) => {
            entries[String(job.id)] = entry;
          },
          async () => {
            await setSaved(job.id, true);
            return entry;
          },
        ),
      );
    },
    isApplied: (job) =>
      Object.values(state.store.applications).some(
        (a) => a.job && leadOf(a.job) === leadOf(job),
      ),
    markApplied: (job) => {
      if (state.isApplied(job)) return;
      const entry = localApplication(job);
      const key = String(entry.id);
      const stored = Promise.withResolvers<number>();
      stored.promise.catch(() => {});
      if (signedIn()) created.set(entry.id, stored.promise);
      report(
        writeApplication(
          key,
          (entries) => {
            entries[key] = entry;
          },
          // The stored application takes the place of the local one.
          async () => {
            const detail = await createApplication({ job_id: job.id }).catch(
              (error: unknown) => {
                stored.reject(error);
                throw error;
              },
            );
            stored.resolve(detail.id);
            setAccount((draft) => {
              draft.applications[String(detail.id)] = detail;
            });
            return undefined;
          },
        ),
      );
    },
    add: async (input) => {
      if (!signedIn()) return;
      try {
        const detail = await createApplication(input);
        setAccount((draft) => {
          draft.applications[String(detail.id)] = detail;
        });
        return detail.id;
      } catch (error) {
        void recover();
        throw error;
      }
    },
    update: (id, patch) => report(state.save(id, patch)),
    save: async (id, patch) => {
      const key = String(id);
      const current = state.store.applications[key];
      if (current === undefined) return;
      const moved = patch.status && patch.status !== current.status;
      const change = (entries: Record<string, ApplicationDetail>) => {
        const entry = entries[key];
        if (!entry) return;
        Object.assign(entry, patch);
        // A stage set by hand is also a step, as the API records it.
        const kind = patch.status ? STATUS_EVENT[patch.status] : null;
        if (id < 0 && moved && kind)
          record(entry, localEvent(kind, Temporal.Now.instant().toString()));
      };
      if (signedIn() && id < 0) {
        setAccount((draft) => change(draft.applications));
        const real = await created.get(id);
        if (real !== undefined) await state.save(real, patch);
        return;
      }
      await writeApplication(key, change, () => updateApplication(id, patch));
    },
    remove: (id) =>
      report(
        writeApplication(
          String(id),
          (entries) => {
            delete entries[String(id)];
          },
          async () => {
            const real = id > 0 ? id : await created.get(id);
            if (real === undefined) return undefined;
            await removeApplication(real);
            if (real !== id)
              setAccount((draft) => {
                delete draft.applications[String(real)];
              });
            return undefined;
          },
        ),
      ),
    addEvent: (id, event) =>
      writeApplication(
        String(id),
        (entries) => {
          const entry = entries[String(id)];
          if (entry && id < 0)
            record(entry, localEvent(event.kind, event.at, event.text));
        },
        () => addEvents(id, [event]),
      ),
    removeEvent: (id, eventId) => {
      const key = String(id);
      const status = state.store.applications[key]?.status;
      report(
        writeApplication(
          key,
          (entries) => {
            const entry = entries[key];
            if (entry) erase(entry, eventId);
          },
          // oxlint-disable-next-line solid/reactivity -- the stage as it was before the step went
          () => takeBack(id, eventId, status),
        ),
      );
    },
    isSearchSaved: (key) => state.store.searches[key] !== undefined,
    toggleSearch: (search) => {
      const key = searchKeyOf(search.path, search.query);
      if (state.store.searches[key] !== undefined) {
        state.removeSearch(key);
        return;
      }
      // A sign in moves them into the account, which has room for no more.
      if (!me() && state.counts.searches() >= FREE_SEARCHES) {
        setFailed("limit");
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
      report(
        writeSearch(
          key,
          (entries) => {
            entries[key] = entry;
          },
          async () => {
            await setSearch(entry, key);
            return entry;
          },
        ),
      );
    },
    markSeen: (key) =>
      patchSearch(key, { seen_at: Temporal.Now.instant().toString() }),
    setNotify: (key, on) => {
      if (signedIn()) patchSearch(key, { notify: on });
    },
    removeSearch: (key) =>
      report(
        writeSearch(
          key,
          (entries) => {
            delete entries[key];
          },
          async () => {
            await setSearch(null, key);
            return undefined;
          },
        ),
      ),
    clear: () => {
      for (const s of Object.values(state.store.saved)) dropSaved(s.job.id);
      for (const a of Object.values(state.store.applications))
        state.remove(a.id);
      for (const key of Object.keys(state.store.searches))
        state.removeSearch(key);
    },
    signOut: async () => {
      setFailed(undefined);
      try {
        const response = await fetch("/auth/logout", { method: "POST" });
        if (!response.ok) throw new Error(response.statusText);
        window.location.assign(`/${locale()}`);
      } catch {
        setFailed("signOut");
      }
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
