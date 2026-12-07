import {
  Check,
  Minus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  ownershipLabels,
  readingLabels,
  type Ownership,
  type Reading,
  type SharedBook,
} from "../shared/books";

export function Badges({
  book,
}: {
  book: Pick<SharedBook, "ownership" | "reading">;
}) {
  return (
    <div className="badges">
      <span className={"badge ownership-" + book.ownership}>
        {book.ownership === "owned" ? (
          <Check size={12} />
        ) : book.ownership === "want_to_buy" ? (
          <ShoppingBag size={12} />
        ) : (
          <Minus size={12} />
        )}
        {ownershipLabels[book.ownership]}
      </span>
      <span className={"badge reading-" + book.reading}>
        {readingLabels[book.reading]}
      </span>
    </div>
  );
}

export function ShelfFilters({
  books,
  query,
  setQuery,
  ownership,
  setOwnership,
  reading,
  setReading,
}: {
  books: Pick<SharedBook, "ownership">[];
  query: string;
  setQuery: (value: string) => void;
  ownership: Ownership | "all";
  setOwnership: (value: Ownership | "all") => void;
  reading: Reading | "all";
  setReading: (value: Reading | "all") => void;
}) {
  return (
    <>
      <div className="shelf-toolbar">
        <div className="search-field">
          <Search size={18} />
          <input
            aria-label="Search books"
            placeholder="Search by title, author, or ISBN…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button
              className="icon-button small"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <X size={16} />
            </button>
          )}
        </div>
        <label className="reading-filter">
          <SlidersHorizontal size={16} />
          <span className="sr-only">Reading state</span>
          <select
            aria-label="Filter by reading state"
            value={reading}
            onChange={(event) =>
              setReading(event.target.value as Reading | "all")
            }
          >
            <option value="all">All reading states</option>
            {Object.entries(readingLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div
        className="ownership-tabs"
        role="group"
        aria-label="Filter by ownership"
      >
        {(["all", "owned", "want_to_buy", "neither"] as const).map((value) => (
          <button
            key={value}
            className={ownership === value ? "selected" : ""}
            aria-pressed={ownership === value}
            onClick={() => setOwnership(value)}
          >
            {value === "all" ? "All books" : ownershipLabels[value]}
            <span>
              {value === "all"
                ? books.length
                : books.filter((book) => book.ownership === value).length}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
