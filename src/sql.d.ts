/**
 * Impor file `.sql` sebagai teks (fitur Bun: `with { type: "text" }`).
 * Dipakai `src/db.ts` supaya skema SQLite & D1 berasal dari satu file.
 */
declare module "*.sql" {
  const content: string;
  export default content;
}
