import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"
import { normalizeSiteSettings } from "@/lib/site-settings"

const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY || ""
const ADMIN_SECRET = process.env.ADMIN_SECRET || ""

function getAdminSupabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "", SERVICE_ROLE)
}

function isAuthorized(req: Request) {
  const header = req.headers.get("x-admin-secret") || ""
  return ADMIN_SECRET && header === ADMIN_SECRET
}

export async function PUT(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const data = normalizeSiteSettings(body)
    const supabase = getAdminSupabase()

    const { error } = await supabase
      .from("site_settings")
      .upsert({ id: "main", data }, { onConflict: "id" })

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }
}
