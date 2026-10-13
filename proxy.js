import { NextResponse } from "next/server";

// Navigating from /diseases to /diseases/<anything> is intercepted by
// app/@detail/(.)diseases/[id] (the detail overlay), including static pages like
// /diseases/add. For those, drop the Next-Url header that triggers interception.
export function proxy(request) {
  const headers = new Headers(request.headers);
  headers.delete("next-url");
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Every /diseases/* path except disease ids (24-hex ObjectIds). Disease ids must not even
  // pass through the proxy: Next 16.1 then applies the interception rewrite twice (500 error).
  matcher: "/diseases/((?![0-9a-fA-F]{24}(?:/|$)).+)",
};
