import { useEffect, useState } from "react";
import { BookOpen, LoaderCircle } from "lucide-react";
import {
  matchesBookQuery,
  type Ownership,
  type Reading,
  type SharedBook,
} from "../shared/books";
import { api, ApiError } from "./api";
import Cover from "./Cover";
import { Badges, ShelfFilters } from "./ShelfControls";

type LoadState =
  | { status: "loading" | "unavailable" | "error" }
  | { status: "loaded"; books: SharedBook[] };

export default function SharedLibrary({ token }: { token: string }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [ownership, setOwnership] = useState<Ownership | "all">("all");
  const [reading, setReading] = useState<Reading | "all">("all");

  useEffect(() => {
    if (!/^[a-f0-9]{32}$/.test(token)) {
      setState({ status: "unavailable" });
      return;
    }
    let active = true;
    api.sharedBooks(token).then(
      ({ books }) => {
        if (active) setState({ status: "loaded", books });
      },
      (error: unknown) => {
        if (active)
          setState({
            status:
              error instanceof ApiError && error.status === 404
                ? "unavailable"
                : "error",
          });
      },
    );
    return () => {
      active = false;
    };
  }, [token, attempt]);

  const books = state.status === "loaded" ? state.books : [];
  const filtered = books.filter(
    (book) =>
      (ownership === "all" || book.ownership === ownership) &&
      (reading === "all" || book.reading === reading) &&
      matchesBookQuery(book, query),
  );

  return (
    <div className="shared-library">
      <title>Shared bookshelf | Booxs</title>
      <meta name="robots" content="noindex" />
      <header className="topbar">
        <span className="brand">
          <span className="brand-icon">
            <BookOpen size={24} />
          </span>
          booxs<span className="brand-dot">.</span>
        </span>
      </header>
      <main>
        <div className="page-title">
          <div>
            <h1>
              Shared bookshelf<span>.</span>
            </h1>
          </div>
        </div>
        {state.status === "loaded" ? (
          <section className="shelf-section" aria-label="Books">
            <ShelfFilters
              books={books}
              query={query}
              setQuery={setQuery}
              ownership={ownership}
              setOwnership={setOwnership}
              reading={reading}
              setReading={setReading}
            />
            {filtered.length ? (
              <div className="book-grid">
                {filtered.map((book) => (
                  <article className="book-card" key={book.id}>
                    <Cover book={book} />
                    <div className="book-info">
                      <h3>{book.title}</h3>
                      {book.author && <p>{book.author}</p>}
                      <Badges book={book} />
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state" role="status">
                <h3>{books.length ? "No matching books" : "No books yet"}</h3>
                {books.length > 0 && (
                  <p>Try another search or change your filters.</p>
                )}
              </div>
            )}
          </section>
        ) : (
          <div className="empty-state" role="status">
            {state.status === "loading" ? (
              <>
                <LoaderCircle className="spin" size={28} />
                <h3>Opening the bookshelf…</h3>
              </>
            ) : state.status === "unavailable" ? (
              <h3>This bookshelf link is no longer available.</h3>
            ) : (
              <>
                <h3>The bookshelf could not be loaded.</h3>
                <button
                  className="button secondary"
                  onClick={() => {
                    setState({ status: "loading" });
                    setAttempt((current) => current + 1);
                  }}
                >
                  Try again
                </button>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
