import type { Metadata } from "next";
import { Room } from "@/components/Room";
import { Handheld } from "@/components/Handheld";

export const metadata: Metadata = { title: "Game room", description: "Story games Karthi has played." };

// No cover art, logos or screenshots (they belong to the publishers): each game gets a generated card.
export default function GameRoom() {
  return (
    <Room name="Game room" tone="ember">
      <div className="room-grid room-grid-wide">
        <div className="room-copy">
          <p className="mono hud-code">Story games · save slots</p>
          <h1>Stories I&rsquo;ve lived in</h1>
          <p className="hud-lede">
            Six story games I&rsquo;ve played, kept like save slots on a handheld. Use the D-pad or the arrow keys to move
            through them, and A to open a slot. My notes on each are on their way.
          </p>
          <p className="mono hud-small">The cards are drawn here, not box art.</p>
        </div>
        <Handheld />
      </div>
    </Room>
  );
}
