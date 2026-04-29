import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"
import { defaultSiteSettings, normalizeSiteSettings } from "@/lib/site-settings"

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || "",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
    )

    const { data, error } = await supabase.from("site_settings").select("data").eq("id", "main").maybeSingle()
    if (error) {
      return NextResponse.json(defaultSiteSettings)
    }

    return NextResponse.json(normalizeSiteSettings(data?.data))
  } catch {
    return NextResponse.json(defaultSiteSettings)
  }
}
