import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { createAdminClient, hasAdminKey } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createPublicClient();
  const admin = createAdminClient();
  let database: "ok" | "not_configured" | "unreachable" = "not_configured";
  let publishedEvent = false;
  let serviceKeyValid: boolean | null = null;

  if (supabase) {
    const { data, error } = await supabase
      .from("event_info")
      .select("id")
      .eq("singleton_key", "main")
      .eq("is_published", true)
      .maybeSingle<{ id: string }>();
    if (error) {
      database = "unreachable";
    } else {
      database = "ok";
      publishedEvent = Boolean(data?.id);
    }
  }

  if (admin) {
    const { error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1 });
    serviceKeyValid = !error;
  }

  return NextResponse.json(
    {
      ok: database === "ok" && serviceKeyValid !== false,
      database,
      publishedEvent,
      serviceKeyConfigured: hasAdminKey(),
      serviceKeyValid,
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? null,
      eventIdConfigured: Boolean(
        process.env.EVENT_ID ?? process.env.NEXT_PUBLIC_EVENT_ID,
      ),
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
