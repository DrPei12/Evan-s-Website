import { NextRequest, NextResponse } from 'next/server';
import { execSync } from 'child_process';
import path from 'path';

export async function POST(request: NextRequest) {
  const { action, message } = await request.json();
  const repoPath = process.cwd();
  
  try {
    if (action === 'status') {
      const status = execSync('git status --porcelain', { cwd: repoPath, encoding: 'utf-8' });
      return NextResponse.json({ status: status || 'Clean' });
    }
    
    if (action === 'add') {
      execSync('git add content/', { cwd: repoPath, encoding: 'utf-8' });
      return NextResponse.json({ success: true });
    }
    
    if (action === 'commit') {
      const commitMessage = message || 'Update content';
      execSync(`git commit -m "${commitMessage}"`, { cwd: repoPath, encoding: 'utf-8' });
      return NextResponse.json({ success: true });
    }
    
    if (action === 'push') {
      execSync('git push', { cwd: repoPath, encoding: 'utf-8' });
      return NextResponse.json({ success: true });
    }
    
    if (action === 'pull') {
      execSync('git pull', { cwd: repoPath, encoding: 'utf-8' });
      return NextResponse.json({ success: true });
    }
    
    if (action === 'log') {
      const log = execSync('git log --oneline -10', { cwd: repoPath, encoding: 'utf-8' });
      return NextResponse.json({ log });
    }
    
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
    
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
