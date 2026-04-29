import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY || ""
const ADMIN_SECRET = process.env.ADMIN_SECRET || ""
const IMAGE_BUCKET = process.env.SUPABASE_IMAGE_BUCKET || "project-images"
const MAX_UPLOAD_SIZE = 8 * 1024 * 1024

function getAdminSupabase() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "", SERVICE_ROLE)
}

function isAuthorized(req: Request) {
  const header = req.headers.get("x-admin-secret") || ""
  return ADMIN_SECRET && header === ADMIN_SECRET
}

function normalizeFilename(name: string) {
  return name
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9._-]/g, "")
}

export async function POST(req: Request) {
  if (!isAuthorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const formData = await req.formData()
    const maybeFile = formData.get("file")
    if (!(maybeFile instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 })
    }

    if (!maybeFile.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only image uploads are allowed" }, { status: 400 })
    }

    if (maybeFile.size > MAX_UPLOAD_SIZE) {
      return NextResponse.json({ error: "Image is too large (max 8MB)" }, { status: 400 })
    }

    const supabase = getAdminSupabase()
    await supabase.storage.createBucket(IMAGE_BUCKET, { public: true })

    const safeName = normalizeFilename(maybeFile.name || "upload-image")
    const path = `${Date.now()}-${safeName}`
    const arrayBuffer = await maybeFile.arrayBuffer()
    const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, arrayBuffer, {
      contentType: maybeFile.type,
      upsert: false,
    })

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path)
    return NextResponse.json({ path, url: data.publicUrl })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }
}
