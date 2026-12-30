// Shows Next.js and OpenNext where the repository begins. They look for a lockfile, and Rush has it in common/config/rush.
// This file is only a mark: it is empty for them, and not committed.
import { writeFileSync } from "node:fs";
import path from "node:path";

writeFileSync(path.resolve(import.meta.dirname, "../../pnpm-lock.yaml"), "# Only a mark, made by common/scripts/next-root.mjs. The lockfile is common/config/rush/pnpm-lock.yaml\nlockfileVersion: '9.0'\n");
