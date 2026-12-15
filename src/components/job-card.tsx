import { Show } from 'solid-js';
import { useLocale, useT, type MessageKey } from '../i18n';
import type { Job } from '../lib/api';
import { ago, isNew, sourceName } from '../lib/format';
import Icon from './icon';
import SalaryPanel from './salary-panel';

export function workplaceKey(w: string | null): MessageKey | null {
  const v = (w ?? '').toLowerCase();
  if (v.includes('remote')) return 'JOB.WORKPLACE.REMOTE';
  if (v.includes('hybrid')) return 'JOB.WORKPLACE.HYBRID';
  if (v.includes('onsite') || v.includes('on-site') || v.includes('office')) return 'JOB.WORKPLACE.ONSITE';
  return null;
}

export default function JobCard(props: { job: Job }) {
  const t = useT();
  const locale = useLocale();
  const initial = () => (props.job.company ?? props.job.title).trim().charAt(0).toUpperCase();
  const place = () => props.job.locations.filter(Boolean).slice(0, 2).join(' · ') || t('JOB.LOCATION_UNKNOWN');
  const when = () => props.job.posted_at ?? props.job.first_seen;
  return (
    <article class="flex overflow-hidden rounded-2xl border border-line bg-panel transition hover:border-accent/40">
      <div class="flex min-w-0 flex-1 flex-col gap-4 p-5">
        <div class="flex gap-4">
          <div class="grid size-14 shrink-0 place-items-center rounded-xl bg-raised text-xl font-bold text-muted">{initial()}</div>
          <div class="min-w-0">
            <div class="mb-1 flex flex-wrap gap-2 text-xs">
              <span class="rounded-md bg-raised px-2 py-0.5 text-muted">{ago(when(), locale())}</span>
              <Show when={isNew(props.job.first_seen)}>
                <span class="rounded-md bg-accent-soft px-2 py-0.5 text-accent">{t('JOB.NEW')}</span>
              </Show>
            </div>
            <a href={`/${locale()}/jobs/${props.job.id}`} class="block truncate text-lg font-semibold hover:text-accent">
              {props.job.title}
            </a>
            <div class="truncate text-sm text-muted">
              {props.job.company}
              <span class="opacity-70"> · {t('JOB.VIA', { source: sourceName(props.job.source) })}</span>
            </div>
          </div>
        </div>
        <dl class="grid grid-cols-1 gap-x-6 gap-y-2 text-sm text-muted sm:grid-cols-2">
          <div class="flex items-center gap-2"><Icon name="pin" class="size-4" />{place()}</div>
          <Show when={workplaceKey(props.job.workplace)}>
            {(key) => <div class="flex items-center gap-2"><Icon name="home" class="size-4" />{t(key())}</div>}
          </Show>
          <Show when={props.job.employment_type}>
            {(type) => <div class="flex items-center gap-2"><Icon name="clock" class="size-4" /><span class="truncate">{type()}</span></div>}
          </Show>
        </dl>
        <div class="mt-auto flex justify-end">
          <a href={props.job.url} target="_blank" rel="noopener" class="flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-fg hover:opacity-90">
            {t('JOB.ORIGINAL')}
            <Icon name="external" class="size-4" />
          </a>
        </div>
      </div>
      <SalaryPanel job={props.job} />
    </article>
  );
}
