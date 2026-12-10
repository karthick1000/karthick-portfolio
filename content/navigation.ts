// Keep it true: no metrics, awards, dates or links that didn't actually happen.
// Edit the data below; the site, the dive and the checks in content/validate.ts all read from it.

// Read mode's top menu (in order). Resume is added after these when public/resume.pdf exists.
export const readNav = [
  { href: "/#work", label: "Work" },
  { href: "/#projects", label: "Projects" },
  { href: "/#log", label: "Experience" },
  { href: "/#recognition", label: "Recognition" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

// Read mode's footer adds "How I work".
export const readFooterNav = [
  { label: "Work", href: "/#work" },
  { label: "Projects", href: "/#projects" },
  { label: "Experience", href: "/#log" },
  { label: "How I work", href: "/#how" },
  { label: "Recognition", href: "/#recognition" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

// The dive's side rooms.
export const rooms = [
  { label: "Darkroom", href: "/darkroom/" },
  { label: "Game room", href: "/game-room/" },
];

export const diveFooterNav = [{ label: "Top of the dive", href: "/dive/" }, ...rooms];
