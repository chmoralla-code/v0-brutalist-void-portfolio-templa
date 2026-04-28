import { NextRequest, NextResponse } from 'next/server'

const GITHUB_OWNER = process.env.GITHUB_OWNER
const GITHUB_REPO = process.env.GITHUB_REPO
const GITHUB_TOKEN = process.env.GITHUB_TOKEN
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || 'main'
const CONTENT_PATH = 'content.json'

function githubApi(path: string, init?: RequestInit) {
  const url = `https://api.github.com${path}`
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  }
  if (GITHUB_TOKEN) headers.Authorization = `Bearer ${GITHUB_TOKEN}`
  init = init || {}
  init.headers = { ...(init.headers || {}), ...headers }
  return fetch(url, init)
}

export async function GET() {
  if (!GITHUB_OWNER || !GITHUB_REPO) {
    return NextResponse.json({ error: 'GITHUB_OWNER and GITHUB_REPO must be set' }, { status: 500 })
  }

  try {
    const res = await githubApi(`/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${CONTENT_PATH}?ref=${GITHUB_BRANCH}`)
    if (res.status === 404) {
      // No content yet
      return NextResponse.json({})
    }
    if (!res.ok) {
      const text = await res.text()
      return NextResponse.json({ error: 'GitHub error', details: text }, { status: 500 })
    }

    const payload = await res.json()
    const content = JSON.parse(Buffer.from(payload.content, 'base64').toString('utf-8'))
    return NextResponse.json({ ...content, _meta: { sha: payload.sha } })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to read content', details: error instanceof Error ? error.message : String(error) }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  if (!GITHUB_OWNER || !GITHUB_REPO || !GITHUB_TOKEN) {
    return NextResponse.json({ error: 'GITHUB_OWNER, GITHUB_REPO and GITHUB_TOKEN must be set' }, { status: 500 })
  }

  try {
    const body = await request.json()
    const { content, message } = body as { content: any; message?: string }

    if (!content || typeof content !== 'object') {
      return NextResponse.json({ error: 'Invalid content format' }, { status: 400 })
    }

    // Fetch existing file to get sha (if exists)
    const getRes = await githubApi(`/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${CONTENT_PATH}?ref=${GITHUB_BRANCH}`)
    let sha: string | undefined = undefined
    if (getRes.ok) {
      const payload = await getRes.json()
      sha = payload.sha
    }

    const base64 = Buffer.from(JSON.stringify(content, null, 2)).toString('base64')
    const putRes = await githubApi(`/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${CONTENT_PATH}`, {
      method: 'PUT',
      body: JSON.stringify({
        message: message || 'Update content via admin',
        content: base64,
        branch: GITHUB_BRANCH,
        sha,
      }),
    })

    if (!putRes.ok) {
      const text = await putRes.text()
      return NextResponse.json({ error: 'Failed to write content', details: text }, { status: 500 })
    }

    const result = await putRes.json()
    return NextResponse.json({ success: true, commit: result.commit })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update content', details: error instanceof Error ? error.message : String(error) }, { status: 500 })
  }
}
