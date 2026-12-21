import Link from "next/link";

export default function Home() {
  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">Shared trips, simpler math</p>
          <h1>Split the cost.<br /><span>Keep the good part.</span></h1>
          <p className="hero-lede">NetSettle keeps group expenses clear, calculates who owes what, and makes settling up feel considerably less awkward.</p>
          <div className="hero-actions">
            <Link href="/signup" className="button">Create an account</Link>
            <Link href="/login" className="text-link">I already have an account →</Link>
          </div>
        </div>
        <div className="hero-ledger" aria-label="Example trip balance">
          <div className="ledger-top"><div><span>Weekend in Goa</span><strong>₹18,460</strong></div><span className="status-pill">Active trip</span></div>
          <div className="ledger-people">
            <div><span className="avatar coral">A</span><div><strong>Anika</strong><small>Paid ₹7,840</small></div><b className="positive">+₹2,690</b></div>
            <div><span className="avatar blue">R</span><div><strong>Rohan</strong><small>Paid ₹6,120</small></div><b className="negative">−₹1,420</b></div>
            <div><span className="avatar gold">M</span><div><strong>Mira</strong><small>Paid ₹4,500</small></div><b className="negative">−₹1,270</b></div>
          </div>
          <div className="ledger-footer"><span>Next settlement</span><strong>Rohan → Anika · ₹1,420</strong></div>
        </div>
      </section>

      <section className="feature-section">
        <div className="section-heading"><p className="eyebrow">How it works</p><h2>Three steps, no spreadsheet</h2></div>
        <div className="feature-grid">
          <article><span>01</span><h3>Make the trip</h3><p>Create a shared trip and invite friends with a short trip code.</p></article>
          <article><span>02</span><h3>Add what happened</h3><p>Record who paid, what it was for, and keep a clear expense trail.</p></article>
          <article><span>03</span><h3>Settle the balance</h3><p>NetSettle reduces the payments down to the shortest practical list.</p></article>
        </div>
      </section>
    </div>
  );
}
