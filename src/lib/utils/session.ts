/** Ends the session on the server and in this browser. Its own file, the app ends its session another way. */
export async function endSession() {
  const response = await fetch("/auth/logout", { method: "POST" });
  if (!response.ok) throw new Error(response.statusText);
}
