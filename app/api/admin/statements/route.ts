import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY || ""
const ADMIN_SECRET = process.env.ADMIN_SECRET || ""

function getAdminSupabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "", SERVICE_ROLE)
}

function isAuthorized(req: Request) {
  const header = req.headers.get("x-admin-secret") || ""
  return ADMIN_SECRET && header === ADMIN_SECRET
}

export async function POST(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const supabase = getAdminSupabase()

    const { data, error } = await supabase.from("statements").insert(body).select()
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    return NextResponse.json(data)
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  if (!isAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const body = await req.json()
    const { id, ...rest } = body
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

    const supabase = getAdminSupabase()
    const { data, error } = await supabase.from("statements").update(rest).eq("id", id).select()
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    return NextResponse.json(data)
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  if (!isAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

    const supabase = getAdminSupabase()
    const { data, error } = await supabase.from("statements").delete().eq("id", id).select()
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    return NextResponse.json(data)
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }
}
