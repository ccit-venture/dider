import type { ViewLoader } from "../view";
import { normalizeViewName } from "./view-name";

/**
 * Loader template Eta dari objek in-memory — dipakai Cloudflare Workers (yang
 * tidak punya filesystem). Peta template dihasilkan `bun run build:views`
 * (`src/generated/views.ts`), key-nya relatif terhadap `views/`
 * (mis. `"layouts/studio.eta.html"`).
 */
export function memoryViewLoader(templates: Record<string, string>): ViewLoader {
  return {
    resolvePath: (template) => normalizeViewName(template),
    readFile: (path) => {
      const tpl = templates[path];
      if (!tpl) throw new Error(`Template tidak ditemukan: ${path}`);
      return tpl;
    },
  };
}
