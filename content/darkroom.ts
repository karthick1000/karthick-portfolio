// Frames shown on the Darkroom camera. Only my own photographs go here.
// To add one: put the file in public/darkroom/ and set src (e.g. "/darkroom/marina.jpg").
// Settings are optional; leave them out rather than guess them.
export type Frame = {
  src: string | null; // null = placeholder until a real photo is chosen
  title: string;
  where?: string;
  settings?: { f?: string; shutter?: string; iso?: string; mm?: string };
};

export const frames: Frame[] = [
  { src: null, title: "Frame 01" },
  { src: null, title: "Frame 02" },
  { src: null, title: "Frame 03" },
  { src: null, title: "Frame 04" },
  { src: null, title: "Frame 05" },
  { src: null, title: "Frame 06" },
];
