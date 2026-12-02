import { NextRequest, NextResponse } from "next/server";
import { resolveHost, tenantRoute } from "./lib/tenant-host.cjs";

const reject = (status = 404) => new NextResponse("Endereço indisponível", { status, headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });

export function proxy(request: NextRequest) {
  const root = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost";
  const previewHosts = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL].filter(Boolean);
  // Do not activate host enforcement for existing deployments until the root is configured.
  const host = request.headers.get("host") || "";
  const localHost = /(?:^|\.)localhost\.?(:\d+)?$/i.test(host) || /^127\.0\.0\.1(:\d+)?$/.test(host);
  if (!process.env.NEXT_PUBLIC_ROOT_DOMAIN && !localHost) return NextResponse.next();
  const context = resolveHost(host, root, previewHosts);
  if (context.kind === "invalid") return reject();
  if (context.kind === "portal") return NextResponse.next();
  // Host-based tenants are read-only until the API has real workspace isolation.
  if (process.env.NEXT_PUBLIC_APP_MODE === "api") return reject(503);
  const route = tenantRoute(context.slug, request.nextUrl.pathname);
  if (route.kind === "reject") return reject();
  if (route.kind === "pass") return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = route.pathname;
  const response = NextResponse.rewrite(url);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex");
  return response;
}
