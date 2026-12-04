function Brand({ compact = false }) {
  return (
    <div className={`brand ${compact ? "brand-compact" : ""}`}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" role="img">
          <path d="M24 4.5c-9 0-16.2 7.2-16.2 16.1 0 11.6 16.2 23 16.2 23s16.2-11.4 16.2-23C40.2 11.7 33 4.5 24 4.5Z" fill="currentColor" />
          <path d="m14.6 22.2 9.4-7.5 9.4 7.5v11.1H14.6V22.2Z" fill="white" />
          <path d="M21 33.3v-7.6h6v7.6" fill="#14B8A6" />
          <path d="m19.8 23.2 3.1 3.1 6.1-6.3" fill="none" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="brand-name">Mon Quartier</span>
    </div>
  );
}

export default Brand;
