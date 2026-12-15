import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap stack" style={{ paddingTop: "3rem" }}>
      <h1>We can&apos;t find that page</h1>
      <p>If you followed a link to a report, check that the whole address was copied.</p>
      <p>
        <Link className="btn btn-main" href="/">
          Check an LLM bill
        </Link>
      </p>
    </div>
  );
}
