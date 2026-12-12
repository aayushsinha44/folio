import type { Book } from "@expense/shared";

export function BookList({ books }: { books: Book[] }) {
  if (books.length === 0) return <p className="text-stone-600">No books yet.</p>;

  return (
    <ul className="divide-y divide-stone-200">
      {books.map((book) => (
        <li key={book.id} className="flex justify-between py-3">
          <span>{book.name}</span>
          <span className="text-stone-600">{book.currency}</span>
        </li>
      ))}
    </ul>
  );
}
