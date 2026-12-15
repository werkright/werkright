import type { ParentProps } from 'solid-js';
import { For } from 'solid-js';
import { Meta, Title } from '@solidjs/meta';
import { useSearchParams } from '@solidjs/router';
import { useLocale, useT, type MessageKey } from '../i18n';
import Icon, { type IconName } from './icon';

const nav: { icon: IconName; key: MessageKey; path: string }[] = [
  { icon: 'jobs', key: 'NAV.JOBS', path: '' },
  { icon: 'saved', key: 'NAV.SAVED', path: '/saved' },
  { icon: 'applications', key: 'NAV.APPLICATIONS', path: '/applications' },
  { icon: 'salaries', key: 'NAV.SALARIES', path: '/salaries' },
];

/** App frame like Jobright: icon rail on the left, title and search on top. */
export default function Shell(props: ParentProps) {
  const t = useT();
  const locale = useLocale();
  const [params] = useSearchParams<{ q: string; country: string }>();
  return (
    <div class="flex min-h-screen">
      <Title>werkright</Title>
      <Meta name="description" content={t('META.DESCRIPTION')} />
      <aside class="sticky top-0 flex h-screen w-16 shrink-0 flex-col items-center gap-2 border-r border-line bg-panel py-4">
        <a href={`/${locale()}`} class="mb-4 grid size-10 place-items-center rounded-xl bg-accent text-lg font-bold text-accent-fg" aria-label="werkright">
          w
        </a>
        <For each={nav}>
          {(item) => (
            <a href={`/${locale()}${item.path}`} title={t(item.key)} class="grid size-10 place-items-center rounded-lg text-muted hover:bg-raised hover:text-fg">
              <Icon name={item.icon} />
            </a>
          )}
        </For>
        <div class="mt-auto">
          <a href={`/${locale()}/settings`} title={t('NAV.SETTINGS')} class="grid size-10 place-items-center rounded-lg text-muted hover:bg-raised hover:text-fg">
            <Icon name="settings" />
          </a>
        </div>
      </aside>
      <div class="flex min-w-0 flex-1 flex-col">
        <header class="sticky top-0 z-10 flex items-center gap-6 border-b border-line bg-bg/90 px-6 py-3 backdrop-blur">
          <h1 class="text-xl font-bold tracking-wide uppercase">{t('TOP.TITLE')}</h1>
          <form action={`/${locale()}`} method="get" class="ml-auto flex w-full max-w-md items-center gap-2 rounded-full border border-line bg-panel px-4 py-2">
            <Icon name="search" class="size-4 text-muted" />
            <input name="q" value={params.q ?? ''} placeholder={t('SEARCH.PLACEHOLDER')} class="w-full bg-transparent text-sm outline-none placeholder:text-muted" />
            <input type="hidden" name="country" value={params.country ?? ''} />
            <button type="submit" class="sr-only">{t('SEARCH.SUBMIT')}</button>
          </form>
          <a href={`/${locale()}/signin`} class="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-fg hover:opacity-90">
            {t('TOP.SIGN_IN')}
          </a>
        </header>
        <main class="flex-1 px-6 py-5">{props.children}</main>
      </div>
    </div>
  );
}
