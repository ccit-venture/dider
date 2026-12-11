import { readFileSync } from "fs";
import { join } from "path";
import type { ViewLoader } from "../view";
import { normalizeViewName } from "./view-name";

/**
 * Loader template Eta dari disk — dipakai runtime Bun (dev, Docker, test).
 * Eta memakai `resolvePath` + `readFile`, jadi `layout`/`include` ikut bekerja.
 */
export function fsViewLoader(
  viewsDir: string = join(import.meta.dir, "..", "..", "views")
): ViewLoader {
  return {
    resolvePath: (template) => join(viewsDir, normalizeViewName(template)),
    readFile: (path) => readFileSync(path, "utf8"),
  };
}
