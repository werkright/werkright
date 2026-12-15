import { Show } from 'solid-js';
import { useLocale, useT, type MessageKey } from '../i18n';
import type { Job } from '../lib/api';
import { payRange } from '../lib/format';

const periods: Record<string, MessageKey> = {
  hour: 'PERIOD.HOUR',
  day: 'PERIOD.DAY',
  week: 'PERIOD.WEEK',
  month: 'PERIOD.MONTH',
  year: 'PERIOD.YEAR',
};

/** Right hand panel of a job, where Jobright shows its match score. Ours leads with pay. */
export default function SalaryPanel(props: { job: Job; detailed?: boolean }) {
  const t = useT();
  const locale = useLocale();
  const period = (p: string) => (periods[p] ? t(periods[p]) : p);
  const stated = () => payRange(props.job.pay, locale(), { to: t('PAY.TO'), per: (p) => t('PAY.PER', { period: period(p) }) }) ?? props.job.pay_text;
  return (
    <div class="flex w-56 shrink-0 flex-col justify-center gap-2 rounded-r-2xl bg-gradient-to-b from-accent-soft/60 to-panel p-5 text-center">
      <div class="text-xs font-semibold tracking-wider text-muted uppercase">{t('SALARY.TITLE')}</div>
      <Show
        when={stated()}
        fallback={
          <>
            <div class="mx-auto grid size-20 place-items-center rounded-full border-4 border-dashed border-line text-2xl text-muted">?</div>
            <div class="text-sm font-semibold">{t('SALARY.PENDING')}</div>
            <Show when={props.detailed}>
              <p class="text-xs text-muted">{t('SALARY.PENDING_NOTE')}</p>
            </Show>
          </>
        }
      >
        {(text) => (
          <>
            <div class="text-lg leading-snug font-bold text-accent">{text()}</div>
            <div class="text-xs text-muted">{t('SALARY.STATED')}</div>
          </>
        )}
      </Show>
    </div>
  );
}
