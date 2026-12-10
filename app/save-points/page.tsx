import type { Metadata } from "next";

// Save points moved into the Game room. Old links still land somewhere useful.
export const metadata: Metadata = { title: "Game room", robots: { index: false }, alternates: { canonical: "/game-room/" } };

export default function SavePoints() {
  return (
    <main id="main" className="room-moved">
      <meta httpEquiv="refresh" content="0; url=/game-room/" />
      <p>Save points live in the <a href="/game-room/">Game room</a> now.</p>
    </main>
  );
}
