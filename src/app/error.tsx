"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap stack" style={{ paddingTop: "3rem" }}>
      <h1>This page didn&apos;t load</h1>
      <p>Our storage may be briefly unavailable. The report itself is safe.</p>
      <button type="button" className="btn btn-main" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
