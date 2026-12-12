import type { RowError } from "@expense/shared";
import { Alert } from "@expense/ui";

const SHOWN = 5;

/** Nothing is imported while there are errors, so a file is never half added. */
export function ImportErrors({ errors, isEmpty }: { errors: RowError[]; isEmpty: boolean }) {
  if (isEmpty) return <Alert>This file has no expenses.</Alert>;
  if (errors.length === 0) return null;

  return (
    <div className="space-y-2 rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger-ink" role="alert">
      <p className="font-medium">Fix these in the file, then choose it again:</p>
      <ul>
        {errors.slice(0, SHOWN).map(({ line, message }) => (
          <li key={line}>
            Line {line}: {message}
          </li>
        ))}
      </ul>
      {errors.length > SHOWN && <p>And {errors.length - SHOWN} more.</p>}
    </div>
  );
}
