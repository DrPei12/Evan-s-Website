import { execFileSync } from 'child_process'
import { NextRequest, NextResponse } from 'next/server'

import { getAdminAuthStatus } from '@/lib/adminAuth'
import { normalizeCommitMessage, parseGitAction } from '@/lib/gitSecurity'

function runGit(args: string[]) {
  return execFileSync('git', args, {
    cwd: process.cwd(),
    encoding: 'utf-8',
    windowsHide: true,
  })
}

export async function POST(request: NextRequest) {
  const auth = getAdminAuthStatus(request)

  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status })
  }

  const payload = await request.json().catch(() => null)

  if (!payload || typeof payload !== 'object') {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { action, message } = payload as Record<string, unknown>
  const gitAction = parseGitAction(action)

  if (!gitAction) {
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  }

  try {
    if (gitAction === 'status') {
      const status = runGit(['status', '--porcelain'])
      return NextResponse.json({ status: status || 'Clean' })
    }

    if (gitAction === 'add') {
      runGit(['add', 'content/'])
      return NextResponse.json({ success: true })
    }

    if (gitAction === 'commit') {
      const commitMessage = normalizeCommitMessage(message)
      runGit(['commit', '-m', commitMessage])
      return NextResponse.json({ success: true })
    }

    if (gitAction === 'push') {
      runGit(['push'])
      return NextResponse.json({ success: true })
    }

    if (gitAction === 'pull') {
      runGit(['pull', '--ff-only'])
      return NextResponse.json({ success: true })
    }

    const log = runGit(['log', '--oneline', '-10'])
    return NextResponse.json({ log })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Git command failed.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
