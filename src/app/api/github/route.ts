import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_API = 'https://api.github.com';

async function githubFetch(endpoint: string, options: RequestInit = {}) {
  const res = await fetch(`${GITHUB_API}${endpoint}`, {
    ...options,
    headers: {
      'Authorization': `token ${GITHUB_TOKEN}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || 'GitHub API error');
  }
  
  return res.json();
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  
  if (!GITHUB_TOKEN) {
    return NextResponse.json({ error: 'GITHUB_TOKEN not configured' }, { status: 500 });
  }
  
  try {
    // 获取用户信息
    if (action === 'user') {
      const user = await githubFetch('/user');
      return NextResponse.json({ user });
    }
    
    // 获取仓库列表
    if (action === 'repos') {
      const repos = await githubFetch('/user/repos?per_page=100&sort=updated');
      return NextResponse.json({ repos: repos.map((r: any) => ({
        name: r.name,
        full_name: r.full_name,
        private: r.private,
        description: r.description,
        html_url: r.html_url,
      })) });
    }
    
    // 获取仓库内容
    if (action === 'contents') {
      const owner = searchParams.get('owner');
      const repo = searchParams.get('repo');
      const path_ = searchParams.get('path') || '';
      
      if (!owner || !repo) {
        return NextResponse.json({ error: 'owner and repo required' }, { status: 400 });
      }
      
      const contents = await githubFetch(`/repos/${owner}/${repo}/contents/${path_}`);
      return NextResponse.json({ contents });
    }
    
    // 获取文件内容
    if (action === 'file') {
      const owner = searchParams.get('owner');
      const repo = searchParams.get('repo');
      const path_ = searchParams.get('path');
      
      if (!owner || !repo || !path_) {
        return NextResponse.json({ error: 'owner, repo, and path required' }, { status: 400 });
      }
      
      const file = await githubFetch(`/repos/${owner}/${repo}/contents/${path_}`);
      const content = Buffer.from(file.content, 'base64').toString('utf-8');
      return NextResponse.json({ file, content });
    }
    
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
    
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!GITHUB_TOKEN) {
    return NextResponse.json({ error: 'GITHUB_TOKEN not configured' }, { status: 500 });
  }
  
  try {
    const { action, owner, repo, path: path_, content, message, branch } = await request.json();
    
    if (action === 'create') {
      // 创建/更新文件
      const encoded = Buffer.from(content).toString('base64');
      const body: any = {
        message: message || 'Update via CMS',
        content: encoded,
      };
      
      if (branch) body.branch = branch;
      
      const result = await githubFetch(`/repos/${owner}/${repo}/contents/${path_}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      });
      
      return NextResponse.json({ success: true, commit: result.commit });
    }
    
    if (action === 'delete') {
      // 删除文件
      const file = await githubFetch(`/repos/${owner}/${repo}/contents/${path_}`);
      
      const result = await githubFetch(`/repos/${owner}/${repo}/contents/${path_}`, {
        method: 'DELETE',
        body: JSON.stringify({
          message: 'Delete via CMS',
          sha: file.sha,
        }),
      });
      
      return NextResponse.json({ success: true });
    }
    
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
    
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
