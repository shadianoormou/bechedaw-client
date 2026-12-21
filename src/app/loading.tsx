export default function Loading() {
  return (
    <div className="container page-shell">
      <div
        className="skeleton"
        style={{ width: "50%", height: 65, marginBottom: 30 }}
      />
      <div className="grid-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="listing-skeleton" />
        ))}
      </div>
    </div>
  );
}
