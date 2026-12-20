import { NextResponse } from "next/server";
import { isAdminRequest } from "@/app/libs/auth";

const ADMIN_PAGE = "/diseases/add";

export function proxy(request) {
  const { pathname } = request.nextUrl;

  if (pathname === ADMIN_PAGE && !isAdminRequest(request)) {
    return new NextResponse("Authentification requise", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="eOrdonnances", charset="UTF-8"' },
    });
  }

  // Navigating from /diseases to /diseases/<anything> is intercepted by
  // app/@detail/(.)diseases/[id] (the detail overlay), including static pages like
  // /diseases/add. For those, drop the Next-Url header that triggers interception.
  const headers = new Headers(request.headers);
  headers.delete("next-url");
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Every /diseases/* path except disease ids (24-hex ObjectIds). Disease ids must not even
  // pass through the proxy: Next 16.1 then applies the interception rewrite twice (500 error).
  matcher: "/diseases/((?![0-9a-fA-F]{24}(?:/|$)).+)",
};
