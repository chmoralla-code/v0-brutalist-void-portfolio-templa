import { NextResponse } from 'next/server'

const GITHUB_OWNER = process.env.GITHUB_OWNER
const GITHUB_REPO = process.env.GITHUB_REPO
const GITHUB_TOKEN = process.env.GITHUB_TOKEN
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || 'main'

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
    const commitRes = await githubApi(`/repos/${GITHUB_OWNER}/${GITHUB_REPO}/commits?sha=${GITHUB_BRANCH}&per_page=1`)
    if (!commitRes.ok) {
      const text = await commitRes.text()
      return NextResponse.json({ error: 'GitHub error', details: text }, { status: 500 })
    }
    const commits = await commitRes.json()
    const lastCommit = Array.isArray(commits) && commits.length > 0 ? commits[0].commit.message : null

    return NextResponse.json({ branch: GITHUB_BRANCH, hasChanges: false, changeCount: 0, lastCommit })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get git status', details: error instanceof Error ? error.message : String(error) }, { status: 500 })
  }
}
