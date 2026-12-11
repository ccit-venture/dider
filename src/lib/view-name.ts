/** Normalisasi nama template Eta → key relatif terhadap folder `views/`. */
export function normalizeViewName(template: string): string {
  const clean = template.replace(/^\/+/, "");
  return clean.endsWith(".eta.html") ? clean : `${clean}.eta.html`;
}
