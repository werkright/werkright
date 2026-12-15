import { Title } from '@solidjs/meta';
import { useLocale, useT } from '../i18n';

export default function NotFound() {
  const t = useT();
  const locale = useLocale();
  return (
    <div class="py-24 text-center">
      <Title>{t('NOT_FOUND.TITLE')}</Title>
      <h2 class="mb-4 text-2xl font-bold">{t('NOT_FOUND.TITLE')}</h2>
      <a href={`/${locale()}`} class="text-accent hover:underline">{t('NOT_FOUND.BACK')}</a>
    </div>
  );
}
