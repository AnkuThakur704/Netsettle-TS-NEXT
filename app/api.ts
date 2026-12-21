export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<{ data: T; response: Response }> {
  let response: Response;
  try {
    response = await fetch(`${API}${path}`, init);
  } catch {
    throw new Error("Unable to reach the server. Check your connection and try again.");
  }

  const text = await response.text();
  let data: T;
  if (!text) {
    data = {} as T;
  } else {
    try {
      data = JSON.parse(text) as T;
    } catch {
      throw new Error("The server returned an invalid response.");
    }
  }
  if (!response.ok) {
    const message = typeof data === "object" && data !== null && "message" in data
      ? String((data as { message?: unknown }).message)
      : `Request failed (${response.status}).`;
    throw new Error(message || `Request failed (${response.status}).`);
  }
  return { data, response };
}
