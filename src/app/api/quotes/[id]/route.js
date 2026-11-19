import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { api_server } from "@/config";

/*
 * The quote PDF for one of the signed-in customer's quote requests:
 *
 *   /api/quotes/42  -> quote document of quote request 42
 *
 * Works like /api/downloads: the session token is in a cookie on this domain,
 * so this route forwards it, gets a 60-second S3 link and redirects to it.
 */

export async function GET(request, { params }) {
  if (!/^\d+$/.test(params.id)) {
    return new NextResponse("Not found", { status: 404 });
  }

  // Not signed in, or the session has expired: send them to the storefront
  const signIn = NextResponse.redirect(new URL("/", request.url));
  const token = cookies().get("token")?.value;
  if (!token) {
    return signIn;
  }

  const response = await fetch(
    `${api_server}/quote-requests/${params.id}/quote-document`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (response.status === 401) {
    return signIn;
  }
  if (!response.ok) {
    return new NextResponse("This quote is not available.", {
      status: response.status === 404 ? 404 : 502,
    });
  }

  const { url } = await response.json();
  if (typeof url !== "string" || !url.startsWith("https://")) {
    return new NextResponse("This quote is not available.", { status: 502 });
  }

  return NextResponse.redirect(url);
}
