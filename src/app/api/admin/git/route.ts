import { execFileSync } from 'child_process'
import { NextRequest, NextResponse } from 'next/server'

import { getAdminAuthStatus } from '@/lib/adminAuth'
import {
  PRODUCTION_BRANCH,
  isProductionBranch,
  normalizeCommitMessage,
  parseGitAction,
} from '@/lib/gitSecurity'

function runGit(args: string[]) {
  return execFileSync('git', args, {
    cwd: process.cwd(),
    encoding: 'utf-8',
    windowsHide: true,
  })
}

function getCurrentBranch() {
  return runGit(['branch', '--show-current']).trim()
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
      runGit(['add', 'content/', 'public/images/blog/'])
      return NextResponse.json({ success: true })
    }

    if (gitAction === 'commit') {
      const commitMessage = normalizeCommitMessage(message)
      runGit(['commit', '-m', commitMessage])
      return NextResponse.json({ success: true })
    }

    if (gitAction === 'push') {
      const currentBranch = getCurrentBranch()
      runGit(['push', 'origin', `HEAD:${PRODUCTION_BRANCH}`])
      return NextResponse.json({
        success: true,
        branch: currentBranch,
        pushedTo: PRODUCTION_BRANCH,
      })
    }

    if (gitAction === 'pull') {
      const currentBranch = getCurrentBranch()

      if (!isProductionBranch(currentBranch)) {
        return NextResponse.json(
          {
            error: `Pull is only allowed on ${PRODUCTION_BRANCH}. Current branch is ${currentBranch || 'detached HEAD'}.`,
          },
          { status: 409 }
        )
      }

      runGit(['pull', '--ff-only', 'origin', PRODUCTION_BRANCH])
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
