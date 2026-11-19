import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { api_server } from "@/config";

/*
 * Signed-in downloads for product documents and certificates.
 *
 *   /api/downloads/documents/45/12     -> technical document 12 of product 45
 *   /api/downloads/certificates/45/3   -> certificate 3 attached to product 45
 *
 * The session token lives in a cookie on this domain, so a plain link to the
 * API can't send it. This route forwards it as a bearer token, receives a
 * short-lived S3 link and redirects the browser to it. Pages can therefore
 * keep using ordinary <a href> links.
 */

const TYPES = new Set(["documents", "certificates"]);
const isId = (value) => /^\d+$/.test(value);

export async function GET(request, { params }) {
  const { type, productId, id } = params;

  if (!TYPES.has(type) || !isId(productId) || !isId(id)) {
    return new NextResponse("Not found", { status: 404 });
  }

  // Not signed in, or the session has expired: send them to the storefront
  const signIn = NextResponse.redirect(new URL("/", request.url));
  const token = cookies().get("token")?.value;
  if (!token) {
    return signIn;
  }

  const response = await fetch(
    `${api_server}/products/${productId}/${type}/${id}/download`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (response.status === 401) {
    return signIn;
  }
  if (!response.ok) {
    return new NextResponse("This file is not available.", {
      status: response.status === 404 ? 404 : 502,
    });
  }

  const { url } = await response.json();
  if (typeof url !== "string" || !url.startsWith("https://")) {
    return new NextResponse("This file is not available.", { status: 502 });
  }

  return NextResponse.redirect(url);
}
