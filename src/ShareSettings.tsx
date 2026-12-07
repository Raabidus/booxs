import { useEffect, useState } from "react";
import { Copy, Link2, Unlink2 } from "lucide-react";
import { api } from "./api";

export default function ShareSettings() {
  const [token, setToken] = useState<string | null | undefined>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    api.shareSettings().then(
      ({ token }) => {
        if (active) setToken(token);
      },
      () => {
        if (active) setError("Sharing settings could not be loaded.");
      },
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  async function updateSharing() {
    setBusy(true);
    setError("");
    setCopied(false);
    try {
      const result = await (token ? api.disableShare() : api.enableShare());
      setToken(result.token);
    } catch {
      setError("Sharing settings could not be updated. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const link = token
    ? new URL("/shared/" + token, window.location.origin).href
    : "";

  async function copyLink() {
    setError("");
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setError("Select the link and copy it manually.");
    }
  }

  return (
    <div className="share-settings">
      <p className="dialog-intro">
        Anyone with the link can see all your books, including their ownership
        and reading states.
      </p>
      {error && (
        <p className="message error" role="alert">
          {error}
        </p>
      )}
      {token === undefined ? (
        error ? (
          <button
            className="button secondary"
            onClick={() => {
              setError("");
              setAttempt((current) => current + 1);
            }}
          >
            Try again
          </button>
        ) : (
          <p role="status">Loading sharing settings…</p>
        )
      ) : token ? (
        <>
          <label htmlFor="share-link">Bookshelf link</label>
          <div className="input-with-button">
            <input
              id="share-link"
              type="url"
              value={link}
              readOnly
              onFocus={(event) => event.currentTarget.select()}
            />
            <button
              className="button primary"
              onClick={() => void copyLink()}
              disabled={busy}
            >
              <Copy size={16} />
              Copy link
            </button>
          </div>
          {copied && <p role="status">Link copied.</p>}
          <button
            className="button text-danger share-stop"
            onClick={() => void updateSharing()}
            disabled={busy}
          >
            <Unlink2 size={16} />
            Stop sharing
          </button>
        </>
      ) : (
        <button
          className="button primary"
          onClick={() => void updateSharing()}
          disabled={busy}
        >
          <Link2 size={17} />
          Create share link
        </button>
      )}
    </div>
  );
}
