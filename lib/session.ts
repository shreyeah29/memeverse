export function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("memesense_session");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("memesense_session", id);
  }
  return id;
}
