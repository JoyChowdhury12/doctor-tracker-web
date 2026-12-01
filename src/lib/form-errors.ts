import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { toast } from 'sonner';
import { ApiError } from './api';

/** Show server-side validation errors (422/409) next to the matching fields; anything else as a toast. */
export function handleFormError<T extends FieldValues>(err: unknown, setError: UseFormSetError<T>, fields: readonly string[]) {
  if (err instanceof ApiError && err.details?.length) {
    let mapped = false;
    for (const d of err.details) {
      if (fields.includes(d.field)) {
        setError(d.field as Path<T>, { message: d.message }, { shouldFocus: !mapped });
        mapped = true;
      }
    }
    if (mapped) return;
  }
  toast.error(err instanceof Error ? err.message : 'Something went wrong');
}
