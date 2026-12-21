"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="container empty-state page-shell">
      <span>We hit a small bump</span>
      <h1>Let’s give that another try.</h1>
      <p>The page could not load. Please try again in a moment.</p>
      <button className="button" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
