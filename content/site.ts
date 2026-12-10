// All of the site's editable content, in one place to import from. Each topic has its own file:
//   profile.ts     who I am, current job, links, hero words, About section, games shelf
//   stack.ts       the "my stack" card
//   experience.ts  the timeline and awards
//   projects.ts    case studies (work and projects)
//   lenses.ts      the "Viewing as" lenses and which projects lead in each
//   dive.ts        the dive's five layers
//   navigation.ts  menus and footers
//   darkroom.ts    photos
// content/validate.ts checks all of it at build time; README.md has a "How to update content" guide.
export * from "./profile";
export * from "./lenses";
export * from "./dive";
export * from "./stack";
export * from "./experience";
export * from "./navigation";
