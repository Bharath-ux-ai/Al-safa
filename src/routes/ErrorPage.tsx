import { useRouteError } from 'react-router';
import { Button } from '@/components/ui';
import { useI18n } from '@/context/LanguageContext';

export function ErrorPage() {
  const error = useRouteError();
  const { t } = useI18n();
  console.error(error);
  return <main className="mx-auto max-w-xl px-4 py-24"><h1 className="text-3xl">{t('error.title')}</h1><p className="mt-3 mb-6 text-muted">{t('error.text')}</p><div className="flex gap-3"><Button onClick={() => location.reload()}>{t('error.reload')}</Button><Button variant="outline" to="/demo">{t('error.demoGuide')}</Button></div></main>;
}
