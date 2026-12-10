import type { Metadata } from "next";
import { ReadRedirect } from "@/components/ReadRedirect";

// Read mode used to live here. It is the home page now; old links (with ?lens= or #work) land there.
export const metadata: Metadata = { title: "Read mode", robots: { index: false }, alternates: { canonical: "/" } };

export default function Read() {
  return (
    <main id="main" className="wrap section">
      <meta httpEquiv="refresh" content="2; url=/" />
      <ReadRedirect />
      <p>Read mode is the home page now. <a href="/">Go there</a>.</p>
    </main>
  );
}
