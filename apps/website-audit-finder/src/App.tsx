import { useState } from "react";
import type { FormEvent } from "react";

type Finding = { id: string; category: string; severity: "high" | "medium" | "low"; title: string; detail: string; recommendation: string };
type Audit = { url: string; checkedAt: string; httpStatus: number; title: string | null; description: string | null; score: number; findings: Finding[]; checks: Record<string, boolean | string | number | null> };

export default function App() {
  const [url, setUrl] = useState("");
  const [audit, setAudit] = useState<Audit | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setAudit(null);
    try {
      const response = await fetch("/api/audit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The audit could not be completed.");
      setAudit(data as Audit);
    } catch (err) { setError(err instanceof Error ? err.message : "Unexpected error."); }
    finally { setBusy(false); }
  }
  const count = audit?.findings.length ?? 0;
  return <main className="shell">
    <header><a className="brand" href="/">SITESIGNAL<span> / AUDIT</span></a><span className="top-note">CLEAR FINDINGS. PRACTICAL FIXES.</span></header>
    <section className="hero">
      <p className="eyebrow">WEBSITE HEALTH CHECK</p>
      <h1>Find what’s holding<br/><em>your website back.</em></h1>
      <p className="intro">Run a practical technical check and get a prioritised list of issues worth fixing. No account required.</p>
      <form onSubmit={submit} className="audit-form">
        <label htmlFor="url">Website address</label>
        <div className="input-row"><input id="url" type="url" required placeholder="https://example.com" value={url} onChange={e=>setUrl(e.target.value)}/><button disabled={busy}>{busy ? "CHECKING…" : "RUN FREE AUDIT"}</button></div>
        <small>Only public websites. The check does not attempt to log in, submit forms, or change website data.</small>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
    </section>
    {audit && <section className="results" aria-live="polite">
      <div className="result-head"><div><p className="eyebrow">AUDIT RESULTS</p><h2>{new URL(audit.url).hostname}</h2><p className="muted">Checked {new Date(audit.checkedAt).toLocaleString()}</p></div><div className="score"><strong>{audit.score}</strong><span>/ 100</span><small>technical score</small></div></div>
      <div className="summary"><strong>{count} findings identified</strong><span>HTTP {audit.httpStatus}</span><span>{audit.title ? "Page title found" : "Missing page title"}</span></div>
      <div className="finding-list">{audit.findings.map(f=><article className="finding" key={f.id}><div className="finding-meta"><span>{f.category}</span><b className={f.severity}>{f.severity}</b></div><h3>{f.title}</h3><p>{f.detail}</p><div className="recommendation"><strong>Recommended fix</strong><p>{f.recommendation}</p></div></article>)}</div>
      <p className="disclaimer">This is an automated first-pass check, not a full penetration test, accessibility certification, SEO guarantee, or substitute for manual review.</p>
    </section>}
    <footer><span>SITESIGNAL · EARLY PROTOTYPE</span><span>Checks are limited to publicly accessible page signals.</span></footer>
  </main>;
}
