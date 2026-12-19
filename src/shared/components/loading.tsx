import "@/styles/globals.css";

export default function Loading() {
  return (
    <div className="peralta-loading" role="status" aria-live="polite" aria-busy="true">
      <div className="peralta-loading-card">
        <div className="peralta-loading-art" aria-hidden="true">
          <span className="peralta-loading-star">✦</span>
          <span className="peralta-loading-spark">✧</span>
          <img src="/images/brand/escola-peralta-logo-refinada.webp" alt="" width={108} height={108} loading="eager" decoding="sync" fetchPriority="high" />
        </div>
        <strong>Escola Peralta</strong>
        <p>Preparando novas descobertas…</p>
        <div className="peralta-loading-dots" aria-hidden="true"><i /><i /><i /></div>
      </div>
    </div>
  );
}
