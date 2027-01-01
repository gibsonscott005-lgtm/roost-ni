/** Public business identity and contact route. One place, so footers and legal pages agree. */
export const CONTACT_EMAIL = "hello@roostni.co.uk";
export const BUSINESS_IDENTITY = "RoostNI, Northern Ireland";
/** Sign-up route that keeps the "already-tenanted home" journey after the account is created. */
export const TENANTED_NEXT = "/dashboard?add=tenanted";

/** Accept old tenanted links, but always send them to the existing private-home form. */
export function resolveAuthJourney(rawNext: unknown, intent: unknown) {
  const safeNext = typeof rawNext === "string" && rawNext.startsWith("/") &&
    !rawNext.startsWith("//") && !rawNext.includes("\\") ? rawNext : undefined;
  const tenanted = intent === "tenanted" || safeNext === TENANTED_NEXT ||
    (safeNext?.split("?")[0] === "/add-home" &&
      new URLSearchParams(safeNext.split("?")[1]).get("tenanted") === "1");
  return { tenanted, next: tenanted ? TENANTED_NEXT : safeNext };
}
