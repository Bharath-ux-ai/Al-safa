import { useCallback, useState } from 'react';
import { useI18n } from '@/context/LanguageContext';
import { useToast } from '@/context/ToastContext';

/** Wraps a service call with a busy flag and an error toast. Resolves to undefined on failure. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const { t, serviceError } = useI18n();
  const run = useCallback(async <T,>(work: () => Promise<T>, success?: string): Promise<T | undefined> => {
    setBusy(true);
    try {
      const result = await work();
      if (success) toast(success, 'success');
      return result;
    } catch (e) {
      toast(e instanceof Error ? serviceError(e.message) : t('validation.somethingWrong'), 'error');
      return undefined;
    } finally {
      setBusy(false);
    }
  }, [toast, t, serviceError]);
  return { busy, run };
}
