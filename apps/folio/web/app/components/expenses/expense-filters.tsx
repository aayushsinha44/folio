import type { BookDetails } from "@folio/shared";
import { buttonClass, FilterSelect } from "@foundry/ui";
import { X } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { filterNames, withParams } from "../../lib/search";

const named = (name: string) => ({ value: name, label: name });

/** Narrows the list down by who paid, category and tag. The choices are kept in the address. */
export function ExpenseFilters({ book }: { book: BookDetails }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const selects = [
    { name: "paidBy", label: "Paid by", all: "Anyone", options: book.people.map(({ id, name }) => ({ value: id, label: name })) },
    { name: "category", label: "Category", all: "All categories", options: book.categories.map(named) },
    { name: "tag", label: "Tag", all: "All tags", options: book.tags.map(named) },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      {selects
        .filter(({ options }) => options.length > 0)
        .map(({ name, label, all, options }) => (
          <FilterSelect
            key={name}
            label={label}
            options={[{ value: "", label: all }, ...options]}
            value={params.get(name) ?? ""}
            onChange={(event) =>
              navigate(withParams(params, { [name]: event.target.value }), { preventScrollReset: true })
            }
          />
        ))}
      {filterNames.some((name) => params.has(name)) && (
        <Link
          to={withParams(params, Object.fromEntries(filterNames.map((name) => [name, null])))}
          preventScrollReset
          className={buttonClass({ variant: "quiet", size: "small" })}
        >
          <X className="size-4" />
          Clear
        </Link>
      )}
    </div>
  );
}
