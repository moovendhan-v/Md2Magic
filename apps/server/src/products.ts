import type { Config, Product } from "./config.js";
import { type Session, cookiesFor } from "./session.js";

/** Whether a product answers, and whether it accepts the hub's login. It doesn't if its SESSION_SECRET is another one. */
export async function check(product: Product, session: Session | null, config: Config): Promise<{ online: boolean; accepts: boolean | null }> {
  try {
    const signal = AbortSignal.timeout(3000);
    if (!session) {
      const res = await product.service.fetch(product.origin, { method: "HEAD", signal, redirect: "manual" });
      return { online: res.status < 500, accepts: null };
    }
    const res = await product.service.fetch(`${product.origin}/api/auth/me`, { signal, headers: { cookie: cookiesFor(product, "", session, config) } });
    // It fails when the product has no settings for signing in at all.
    if (!res.ok) return { online: true, accepts: false };
    return { online: true, accepts: Boolean(((await res.json()) as { user?: unknown }).user) };
  } catch {
    return { online: false, accepts: null };
  }
}
