import type { Metadata } from "next";
import { Room } from "@/components/Room";
import { Camera } from "@/components/Camera";

export const metadata: Metadata = { title: "Darkroom", description: "Photographs and films by Karthi." };

// Only my own photographs go here (content/darkroom.ts). Until they are chosen, the camera shows marked placeholders.
export default function Darkroom() {
  return (
    <Room name="Darkroom" tone="safelight">
      <div className="room-grid">
        <div className="room-copy">
          <p className="mono hud-code">Photography · film</p>
          <h1>Through my lens</h1>
          <p className="hud-lede">
            Outside work I think in light and framing. I shoot photographs, cut short films in DaVinci Resolve, and sketch
            in pencil.
          </p>
          <p className="hud-lede">
            The first prints are still in the tray, so the camera is showing placeholders for now. My own frames, with
            the settings for each, go here next, and then my films.
          </p>
        </div>
        <Camera />
      </div>
    </Room>
  );
}
