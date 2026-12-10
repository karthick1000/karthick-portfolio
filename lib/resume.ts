import fs from "node:fs";
import path from "node:path";

// Build-time check: resume links only render once public/resume.pdf exists.
export const resumeHref = fs.existsSync(path.join(process.cwd(), "public", "resume.pdf")) ? "/resume.pdf" : null;
