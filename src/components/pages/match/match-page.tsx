import { For, Show, createMemo, createSignal, onSettled } from "solid-js";
import { env } from "virtual:solid-env/client";
import { EmptyState } from "@/components/elements/feedback/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocale, useT, type MessageKey } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { findMatches } from "@/lib/api/queries";
import {
  COUNTRY_FILTERS,
  KIND_NAV,
  MATCH_SHOWN,
  MATCH_STORAGE_KEY,
  MATCH_TITLES,
  REGION_CODES,
  REGION_LABELS,
  SENIORITY_FILTERS,
  SENIORITY_LABELS,
} from "@/lib/config/constants";
import { readProfile, type Profile } from "@/lib/match/profile";
import { rate, ranked } from "@/lib/match/rate";
import { forget, recall, remember, type Filters } from "@/lib/match/remember";
import { ReadError, readCv, type ReadProblem } from "@/lib/match/read-file";
import { loadWords, type Words } from "@/lib/match/words";
import { cn } from "@/lib/utils/cn";
import { JobKind, type Job } from "@/openapi";
import { ChipList } from "./profile-editor";
import { MatchCard } from "./match-card";

const PROBLEMS: Record<ReadProblem, MessageKey> = {
  kind: "MATCH.PROBLEM_KIND",
  scan: "MATCH.PROBLEM_SCAN",
  broken: "MATCH.PROBLEM_BROKEN",
};
const EMPTY: Profile = { titles: [], skills: [], level: null };
const RESULT = "match-result";
const APP = { app: env.VITE_APP_NAME };

/** A CV compared with jobs in the visitor's own browser. The file is read here, only titles and filters go to the search. */
export function MatchPage() {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const [ready, setReady] = createSignal(false);
  const [words, setWords] = createSignal<Words>();
  const [profile, setProfile] = createSignal<Profile>();
  const [filters, setFilters] = createSignal<Filters>({
    kind: JobKind.job,
    country: locale() === "de" ? "DE" : "",
    region: "",
    remote: false,
  });
  const [problem, setProblem] = createSignal<MessageKey>();
  const [busy, setBusy] = createSignal(false);
  const [found, setFound] = createSignal<{ jobs: Job[]; total: number }>();
  const [shown, setShown] = createSignal(MATCH_SHOWN);
  const [kept, setKept] = createSignal(false);

  const load = async () => {
    const known = words();
    if (known) return known;
    const loaded = await loadWords();
    setWords(loaded);
    return loaded;
  };
  onSettled(() => {
    setReady(true);
    void (async () => {
      if (!localStorage.getItem(MATCH_STORAGE_KEY)) return;
      const saved = recall(await load());
      if (!saved) return;
      setProfile(saved.profile);
      setFilters(saved.filters);
      setKept(true);
    })();
  });

  const pick = async (file: File | undefined) => {
    if (!file || busy()) return;
    setBusy(true);
    setProblem(undefined);
    try {
      const list = await load();
      setProfile(readProfile(await readCv(file), list));
      setFound(undefined);
    } catch (error) {
      setProblem(
        error instanceof ReadError
          ? PROBLEMS[error.problem]
          : "MATCH.PROBLEM_BROKEN",
      );
    }
    setBusy(false);
  };
  const byHand = async () => {
    setProblem(undefined);
    try {
      await load();
      setProfile(EMPTY);
    } catch {
      setProblem("MATCH.PROBLEM_SEARCH");
    }
  };
  const search = async () => {
    const now = profile();
    if (!now?.titles.length || busy()) return;
    setBusy(true);
    setProblem(undefined);
    try {
      setFound(await findMatches({ titles: now.titles, ...filters() }));
      setShown(MATCH_SHOWN);
      requestAnimationFrame(() =>
        document.getElementById(RESULT)?.scrollIntoView({ block: "start" }),
      );
    } catch {
      setProblem("MATCH.PROBLEM_SEARCH");
    }
    setBusy(false);
  };
  const change = (next: Partial<Profile>) => {
    const changed = { ...(profile() ?? EMPTY), ...next };
    setProfile(changed);
    const list = words();
    if (kept() && list) remember(changed, filters(), list);
  };
  const filter = (next: Partial<Filters>) => {
    const changed = { ...filters(), ...next };
    setFilters(changed);
    const now = profile();
    const list = words();
    if (kept() && now && list) remember(now, changed, list);
  };
  const keep = () => {
    const now = profile();
    const list = words();
    if (kept()) forget();
    else if (now && list) remember(now, filters(), list);
    setKept(!kept());
  };
  const reset = () => {
    forget();
    setKept(false);
    setProfile(undefined);
    setFound(undefined);
  };
  const addSkill = (text: string) => {
    const skill = words()?.skillOf.get(text.toLowerCase());
    const list = words()?.skills ?? [];
    const named =
      skill ??
      list.findIndex((s) => s[locale()].toLowerCase() === text.toLowerCase());
    if (named < 0) return false;
    if (!profile()?.skills.includes(named))
      change({ skills: [...(profile()?.skills ?? []), named] });
    return true;
  };
  const rated = createMemo(() => {
    const now = profile();
    const list = words();
    const jobs = found()?.jobs;
    return now && list && jobs
      ? ranked(jobs.map((job) => rate(job, now, list)))
      : [];
  });
  const names = createMemo(() =>
    (words()?.skills ?? []).map((s) => s[locale()]).toSorted(),
  );
  const countries = () =>
    COUNTRY_FILTERS.map((c) => ({ value: c.code, label: t(c.key) }));
  const regions = () => [
    { value: "", label: t("MATCH.ALL_REGIONS") },
    ...(REGION_CODES[filters().country] ?? []).map((code) => ({
      value: code,
      label: t(REGION_LABELS[code]),
    })),
  ];
  const levels = () => [
    { value: "", label: t("MATCH.ANY_LEVEL") },
    ...SENIORITY_FILTERS.map((level) => ({
      value: level,
      label: t(SENIORITY_LABELS[level]),
    })),
  ];

  return (
    <div class="flex flex-col gap-3">
      <Card variant="flat" class="block p-6">
        <p class="text-sm/5.25">{t("MATCH.INTRO", APP)}</p>
        <p class="mt-3 flex items-center gap-2 text-[13px]/5 text-muted-foreground">
          <span
            class="icon-[lucide--shield-check] size-4 shrink-0"
            aria-hidden="true"
          />
          {t("MATCH.PRIVATE", APP)}
        </p>
        <div class="mt-5 flex flex-wrap items-center gap-3">
          <label
            class={cn(
              buttonVariants({
                variant: profile() ? "chip" : "brand",
                size: "cta",
              }),
              "cursor-pointer has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              (!ready() || busy()) && "pointer-events-none opacity-50",
            )}
          >
            {t(profile() ? "MATCH.PICK_OTHER" : "MATCH.PICK")}
            <input
              type="file"
              accept=".pdf,.docx,.txt,.md"
              class="sr-only"
              disabled={!ready() || busy()}
              onChange={(event) => {
                const field = event.currentTarget;
                void pick(field.files?.[0]);
                field.value = "";
              }}
            />
          </label>
          <Show
            when={profile()}
            fallback={
              <Button
                variant="chip"
                size="chip"
                disabled={!ready()}
                onClick={() => void byHand()}
              >
                {t("MATCH.BY_HAND")}
              </Button>
            }
          >
            <Button variant="chip" size="chip" onClick={reset}>
              {t("MATCH.RESET")}
            </Button>
          </Show>
        </div>
        <Show when={problem()}>
          {(key) => (
            <p role="alert" class="mt-3 text-[13px]/5 text-destructive">
              {t(key())}
            </p>
          )}
        </Show>
      </Card>

      <Show when={profile()}>
        {(now) => (
          <Card variant="flat" class="flex flex-col gap-6 p-6">
            <h2 class="text-base/5 font-extrabold">{t("MATCH.CHECK")}</h2>
            <ChipList
              label="MATCH.TITLES"
              hint="MATCH.TITLES_HINT"
              add="MATCH.ADD"
              items={now().titles.map((name) => ({ id: name, name }))}
              onRemove={(id) =>
                change({ titles: now().titles.filter((x) => x !== id) })
              }
              onAdd={(text) => {
                if (!now().titles.includes(text))
                  change({
                    titles: [...now().titles, text].slice(-MATCH_TITLES),
                  });
                return true;
              }}
            />
            <ChipList
              label="MATCH.SKILLS"
              hint="MATCH.SKILLS_HINT"
              add="MATCH.ADD"
              items={now().skills.map((id) => ({
                id,
                name: words()?.skills[id]?.[locale()] ?? "",
              }))}
              choices={names()}
              onRemove={(id) =>
                change({ skills: now().skills.filter((x) => x !== id) })
              }
              onAdd={addSkill}
            />
            <div class="flex flex-wrap items-center gap-2">
              <For each={KIND_NAV}>
                {(kind) => (
                  <Button
                    variant={
                      filters().kind === kind.kind ? "chip-active" : "chip"
                    }
                    size="chip"
                    aria-pressed={
                      filters().kind === kind.kind ? "true" : "false"
                    }
                    onClick={() => filter({ kind: kind.kind })}
                  >
                    {t(kind.key)}
                  </Button>
                )}
              </For>
              <Choice
                label={t("MATCH.COUNTRY")}
                items={countries()}
                value={filters().country}
                onChange={(country) => filter({ country, region: "" })}
              />
              <Show when={regions().length > 1}>
                <Choice
                  label={t("MATCH.REGION")}
                  items={regions()}
                  value={filters().region}
                  onChange={(region) => filter({ region })}
                />
              </Show>
              <Choice
                label={t("MATCH.LEVEL")}
                items={levels()}
                value={now().level ?? ""}
                onChange={(level) =>
                  change({
                    level: SENIORITY_FILTERS.find((x) => x === level) ?? null,
                  })
                }
              />
              <Button
                variant={filters().remote ? "chip-active" : "chip"}
                size="chip"
                aria-pressed={filters().remote ? "true" : "false"}
                onClick={() => filter({ remote: !filters().remote })}
              >
                {t("MATCH.REMOTE")}
              </Button>
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <Button
                variant="brand"
                size="cta"
                disabled={!now().titles.length || busy()}
                onClick={() => void search()}
              >
                {t(busy() ? "MATCH.SEARCHING" : "MATCH.SEARCH")}
              </Button>
              <Button
                variant={kept() ? "chip-active" : "chip"}
                size="chip"
                aria-pressed={kept() ? "true" : "false"}
                onClick={keep}
              >
                {t(kept() ? "MATCH.KEPT" : "MATCH.KEEP")}
              </Button>
            </div>
            <p class="text-[13px]/5 text-muted-foreground">
              {t("MATCH.SENT", APP)}
            </p>
          </Card>
        )}
      </Show>

      <Show when={found()}>
        {(result) => (
          <Show
            when={rated().length}
            fallback={
              <EmptyState
                icon="icon-[lucide--search-x]"
                title={t("MATCH.NONE")}
                text={t("MATCH.NONE_TEXT")}
                action={{ href: href("/jobs"), label: t("MATCH.ALL_JOBS") }}
              />
            }
          >
            <div id={RESULT} class="flex scroll-mt-20 flex-col gap-1 px-1 pt-3">
              <h2 class="text-base/5 font-extrabold">
                {t("MATCH.RESULT", {
                  n: String(rated().length),
                  total: result().total.toLocaleString(locale()),
                })}
              </h2>
              <details class="text-[13px]/5 text-muted-foreground">
                <summary class="cursor-pointer">{t("MATCH.HOW")}</summary>
                <p class="mt-1 whitespace-pre-line">{t("MATCH.HOW_TEXT")}</p>
              </details>
            </div>
            <For each={rated().slice(0, shown())}>
              {(item) => (
                <MatchCard
                  rated={item}
                  skills={words()?.skills ?? []}
                  onHave={(skill) =>
                    change({ skills: [...(profile()?.skills ?? []), skill] })
                  }
                />
              )}
            </For>
            <Show when={rated().length > shown()}>
              <Button
                variant="chip"
                size="chip"
                class="self-center"
                onClick={() => setShown(shown() + MATCH_SHOWN)}
              >
                {t("MATCH.MORE")}
              </Button>
            </Show>
          </Show>
        )}
      </Show>
    </div>
  );
}

function Choice(props: {
  label: string;
  items: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Select
      items={props.items}
      value={props.value}
      onValueChange={(value) => props.onChange(String(value ?? ""))}
    >
      <SelectTrigger aria-label={props.label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <For each={props.items}>
          {(item) => <SelectItem value={item.value}>{item.label}</SelectItem>}
        </For>
      </SelectContent>
    </Select>
  );
}
