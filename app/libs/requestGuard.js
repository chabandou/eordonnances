// Browsers attach cached Basic credentials to requests that other sites trigger, so writes
// also have to prove where they came from. Pure, so it can be unit tested.
export function isSameOrigin(headers) {
  const site = headers.get("sec-fetch-site");
  if (site) return site === "same-origin" || site === "none";

  // Older browsers and plain-HTTP origins send only Origin; scripts and curl send neither.
  const origin = headers.get("origin");
  if (!origin) return true;

  try {
    return new URL(origin).host === (headers.get("x-forwarded-host") ?? headers.get("host"));
  } catch {
    return false;
  }
}

// A cross-site <form> can't send this content type.
export function isJsonRequest(headers) {
  return (headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase() === "application/json";
}
