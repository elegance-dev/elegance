/** An `id` for a new entry. `crypto.randomUUID` is missing on pages that are not served over https or from localhost. */
export function newId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID() as string;
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
