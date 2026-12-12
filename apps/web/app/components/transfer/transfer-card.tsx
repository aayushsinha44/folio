import { buttonClass, Card } from "@expense/ui";
import { Download, Upload } from "lucide-react";
import { Link } from "react-router";
import { useBook } from "../../lib/book";

const look = buttonClass({ variant: "secondary", size: "small" });

/** Export and import, in the book's settings. */
export function TransferCard() {
  return (
    <div className="mx-auto max-w-lg">
      <Card>
        <div className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight">Export and import</h2>
            <p className="text-sm text-muted">
              Keep a copy of this book, or bring in expenses you have elsewhere.
            </p>
          </div>
          <TransferRow
            title="Expenses"
            text="A CSV file that opens in Excel and Google Sheets."
            kind="expenses"
          />
          <TransferRow
            title="Settings"
            text="Name, period, people, categories, tags and budgets, to restore the book later."
            kind="settings"
          />
        </div>
      </Card>
    </div>
  );
}

function TransferRow({ title, text, kind }: { title: string; text: string; kind: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
      <div className="min-w-0 flex-1 basis-52">
        <h3 className="font-medium">{title}</h3>
        <p className="text-sm text-muted">{text}</p>
      </div>
      <div className="flex gap-2">
        <a href={`/books/${useBook().id}/export/${kind}`} download className={look}>
          <Download className="size-4" />
          Export
        </a>
        <Link to={`import/${kind}`} prefetch="render" className={look}>
          <Upload className="size-4" />
          Import
        </Link>
      </div>
    </div>
  );
}
