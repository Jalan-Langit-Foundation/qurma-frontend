import "server-only";
import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { serverEnv } from "@/lib/server/env";

const CLIENT_IP_HEADER = "X-Client-IP";
const PROXY_SECRET_HEADER = "X-Proxy-Secret";

const IP_LIKE = /^[0-9a-fA-F.:]{3,45}$/;

export function pickClientIp(source: Pick<Headers, "get">): string | null {
  const candidates = [
    source.get("x-real-ip"),
    source.get("x-forwarded-for")?.split(",")[0],
  ];
  for (const raw of candidates) {
    const ip = raw?.trim();
    if (ip && IP_LIKE.test(ip)) return ip;
  }
  return null;
}

export function buildProxyHeaders(
  ip: string | null,
  secret: string | null,
): Record<string, string> {
  if (!ip || !secret) return {};
  return { [CLIENT_IP_HEADER]: ip, [PROXY_SECRET_HEADER]: secret };
}

export async function clientIpHeaders(): Promise<Record<string, string>> {
  const secret = serverEnv.backendProxySecret;
  if (!secret) return {};
  try {
    return buildProxyHeaders(pickClientIp(await headers()), secret);
  } catch (error) {
    unstable_rethrow(error);
    return {};
  }
}
