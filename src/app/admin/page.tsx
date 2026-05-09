'use client';

import { useState, useEffect } from 'react';

type ContentItem = {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  category: string;
};

type Repo = {
  name: string;
  full_name: string;
  private: boolean;
  description: string;
};

type GitHubUser = {
  login: string;
  avatar_url: string;
};

export default function AdminPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'blog' | 'projects'>('blog');
  const [items, setItems] = useState<ContentItem[]>([]);
  const [editing, setEditing] = useState<{ slug: string; type: 'blog' | 'projects' } | null>(null);
  const [formData, setFormData] = useState({
    slug: '',
    title: '',
    date: new Date().toISOString().split('T')[0],
    tags: '',
    category: '',
    content: '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminToken, setAdminToken] = useState('');
  const [authError, setAuthError] = useState('');
  
  // GitHub 状态
  const [repos, setRepos] = useState<Repo[]>([]);
  const [selectedRepo, setSelectedRepo] = useState('');
  const [showRepoSelect, setShowRepoSelect] = useState(false);
  const [githubUser, setGithubUser] = useState<GitHubUser | null>(null);
  const [syncStatus, setSyncStatus] = useState('');

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;

    fetch('/api/admin/session')
      .then(res => setAuthenticated(res.ok))
      .catch(() => setAuthenticated(false))
      .finally(() => setAuthChecked(true));
  }, [mounted]);

  // 加载 GitHub 信息
  useEffect(() => {
    if (!mounted || !authenticated) return;
    fetch('/api/github?action=user')
      .then(res => res.json())
      .then(data => {
        if (data.user) setGithubUser(data.user);
      })
      .catch(() => {});
    
    fetch('/api/github?action=repos')
      .then(res => res.json())
      .then(data => {
        if (data.repos) setRepos(data.repos);
      })
      .catch(() => {});
  }, [authenticated, mounted]);

  useEffect(() => {
    if (!mounted || !authenticated) return;
    fetch(`/api/admin/content?type=${activeTab}`)
      .then(res => res.json())
      .then(data => setItems(data.items || []));
  }, [activeTab, authenticated, mounted]);

  useEffect(() => {
    if (!mounted || !authenticated || !editing) return;
    fetch(`/api/admin/content?type=${editing.type}&slug=${editing.slug}`)
      .then(res => res.json())
      .then(data => {
        if (data.item) {
          const fullContent = data.item.content || '';
          const contentBody = fullContent.replace(/^---\n[\s\S]*?\n---/, '').trim();
          setFormData({
            slug: data.item.slug,
            title: data.item.title,
            date: data.item.date,
            tags: (data.item.tags || []).join(', '),
            category: data.item.category,
            content: contentBody || `# ${data.item.title}\n\n在此输入内容...`,
          });
        }
      });
  }, [authenticated, editing, mounted]);

  const handleAdminLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError('');

    const res = await fetch('/api/admin/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: adminToken }),
    });

    if (!res.ok) {
      const result = await res.json().catch(() => null);
      setAuthError(result?.error || 'Admin authentication failed.');
      setAuthenticated(false);
      return;
    }

    setAuthenticated(true);
    setAdminToken('');
  };

  // 本地保存
  const handleSave = async () => {
    if (!formData.slug || !formData.title) {
      setMessage('请填写标题和 Slug');
      return;
    }
    setSaving(true);
    setMessage('');
    const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(Boolean);
    
    const res = await fetch(`/api/admin/content?type=${activeTab}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: formData.slug,
        title: formData.title,
        date: formData.date,
        tags: tagsArray,
        category: formData.category,
        content: formData.content,
        action: 'save',
      }),
    });
    
    if (res.ok) {
      await fetch('/api/admin/git', {
        method: 'POST',
        body: JSON.stringify({ action: 'add' }),
      });
      const listRes = await fetch(`/api/admin/content?type=${activeTab}`);
      const data = await listRes.json();
      setItems(data.items || []);
      setMessage('本地保存成功！');
    }
    setSaving(false);
  };

  // 同步到 GitHub
  const handleSyncToGithub = async () => {
    if (!selectedRepo) {
      setMessage('请先选择 GitHub 仓库');
      return;
    }
    if (!formData.slug || !formData.title) {
      setMessage('请填写标题和 Slug');
      return;
    }
    
    setSyncStatus('同步中...');
    const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(Boolean);
    const fullContent = `---
title: "${formData.title}"
date: "${formData.date}"
tags: [${tagsArray.map(t => `"${t}"`).join(', ')}]
category: "${formData.category}"
---

${formData.content}`;
    
    const path = activeTab === 'blog' 
      ? `content/blog/${formData.slug}.md`
      : `content/projects/${formData.slug}.md`;
    
    try {
      const res = await fetch('/api/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          owner: 'DrPei12',
          repo: selectedRepo,
          path,
          content: fullContent,
          message: `Update ${activeTab}: ${formData.title}`,
        }),
      });
      
      if (res.ok) {
        setSyncStatus('✅ 已同步到 GitHub！');
        setTimeout(() => setSyncStatus(''), 3000);
      } else {
        const err = await res.json();
        setSyncStatus('❌ 同步失败: ' + err.error);
      }
    } catch (error: unknown) {
      setSyncStatus(
        '❌ 同步失败: ' +
          (error instanceof Error ? error.message : 'Unknown error')
      );
    }
  };

  // 从 GitHub 拉取
  const handlePullFromGithub = async () => {
    if (!selectedRepo) {
      setMessage('请先选择 GitHub 仓库');
      return;
    }
    
    setSyncStatus('拉取中...');
    const path = activeTab === 'blog' 
      ? 'content/blog'
      : 'content/projects';
    
    try {
      const res = await fetch(`/api/github?action=contents&owner=DrPei12&repo=${selectedRepo}&path=${path}`);
      
      if (res.ok) {
        setSyncStatus('✅ 拉取成功！请刷新页面');
        // 重新加载本地内容
        const listRes = await fetch(`/api/admin/content?type=${activeTab}`);
        const data = await listRes.json();
        setItems(data.items || []);
        setTimeout(() => setSyncStatus(''), 3000);
      } else {
        setSyncStatus('❌ 拉取失败或仓库为空');
      }
    } catch (error: unknown) {
      setSyncStatus(
        '❌ 拉取失败: ' +
          (error instanceof Error ? error.message : 'Unknown error')
      );
    }
  };

  const handleDelete = async (slug: string) => {
    if (!confirm('确定删除？')) return;
    await fetch(`/api/admin/content?type=${activeTab}`, {
      method: 'POST',
      body: JSON.stringify({ slug, action: 'delete' }),
    });
    const res = await fetch(`/api/admin/content?type=${activeTab}`);
    const data = await res.json();
    setItems(data.items || []);
  };

  const handleGit = async (action: string, msg?: string) => {
    await fetch('/api/admin/git', {
      method: 'POST',
      body: JSON.stringify({ action, message: msg }),
    });
    setMessage(action === 'commit' ? 'Commit 成功！' : '操作完成');
  };

  if (!mounted || !authChecked) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>加载中...</div>;
  }

  if (!authenticated) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', backgroundColor: '#f3f4f6', padding: '32px' }}>
        <form onSubmit={handleAdminLogin} style={{ width: '100%', maxWidth: '420px', background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>Admin Login</h1>
          <p style={{ color: '#6b7280', marginBottom: '20px' }}>Enter the private admin token to manage content.</p>
          <label htmlFor="admin-token" style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>Admin token</label>
          <input
            id="admin-token"
            type="password"
            value={adminToken}
            onChange={event => setAdminToken(event.target.value)}
            autoComplete="current-password"
            style={{ width: '100%', padding: '12px', border: '1px solid #d1d5db', borderRadius: '8px', marginBottom: '16px' }}
          />
          <button type="submit" style={{ width: '100%', padding: '12px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>
            Sign in
          </button>
          {authError && <p role="alert" style={{ color: '#dc2626', marginTop: '12px' }}>{authError}</p>}
        </form>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', padding: '32px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        
        {/* GitHub Connected Badge */}
        {githubUser && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '28px', marginBottom: '8px', padding: '10px 14px', background: '#dcfce7', borderRadius: '8px' }}>
            <img src={githubUser.avatar_url} alt="" style={{ width: '28px', height: '28px', borderRadius: '50%' }} />
            <span style={{ fontWeight: '500', color: '#166534', fontSize: '15px' }}>✅ @{githubUser.login}</span>
            <button 
              onClick={() => setShowRepoSelect(!showRepoSelect)}
              style={{ marginLeft: 'auto', padding: '6px 12px', background: 'white', border: '1px solid #b45309', borderRadius: '6px', cursor: 'pointer', color: '#92400e', fontSize: '14px' }}
            >
              {selectedRepo ? `📦 ${selectedRepo}` : '选择仓库'}
            </button>
          </div>
        )}
        
        {/* Repo Selection Modal */}
        {showRepoSelect && (
          <div style={{ background: 'white', borderRadius: '12px', padding: '16px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <h3 style={{ fontWeight: '600', marginBottom: '12px' }}>选择目标仓库：</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '8px' }}>
              {repos.map(repo => (
                <button
                  key={repo.name}
                  onClick={() => { setSelectedRepo(repo.name); setShowRepoSelect(false); }}
                  style={{ 
                    padding: '12px', 
                    background: selectedRepo === repo.name ? '#dbeafe' : '#f9fafb', 
                    border: selectedRepo === repo.name ? '2px solid #2563eb' : '1px solid #e5e7eb',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ fontWeight: '500' }}>{repo.name}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>{repo.private ? '🔒 Private' : '🌐 Public'}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '64px', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>📝 内容管理后台</h1>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => handleGit('commit', prompt('Commit 消息:') ?? undefined)} style={{ padding: '8px 16px', backgroundColor: '#374151', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>Commit</button>
            <button onClick={() => handleGit('push')} style={{ padding: '8px 16px', backgroundColor: '#16a34a', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>Push</button>
          </div>
        </div>

        {/* Sync Status */}
        {syncStatus && (
          <div style={{ padding: '12px', backgroundColor: syncStatus.includes('✅') ? '#dcfce7' : '#fee2e2', borderRadius: '8px', marginBottom: '16px' }}>{syncStatus}</div>
        )}

        {/* Message */}
        {message && <div style={{ padding: '12px', backgroundColor: message.includes('失败') ? '#fee2e2' : '#dcfce7', borderRadius: '8px', marginBottom: '16px' }}>{message}</div>}

        {/* GitHub Sync Buttons */}
        {selectedRepo && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <button 
              onClick={handleSyncToGithub}
              style={{ padding: '8px 16px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
            >
              ☁️ 同步到 {selectedRepo}
            </button>
            <button 
              onClick={handlePullFromGithub}
              style={{ padding: '8px 16px', background: '#7c3aed', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
            >
              📥 从 {selectedRepo} 拉取
            </button>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
          <button onClick={() => { setActiveTab('blog'); setEditing(null); }} style={{ padding: '12px 24px', borderRadius: '8px', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'blog' ? '#2563eb' : 'white', color: activeTab === 'blog' ? 'white' : '#374151' }}>博客</button>
          <button onClick={() => { setActiveTab('projects'); setEditing(null); }} style={{ padding: '12px 24px', borderRadius: '8px', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'projects' ? '#2563eb' : 'white', color: activeTab === 'projects' ? 'white' : '#374151' }}>项目</button>
        </div>

        {editing ? (
          /* Editor */
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: '600' }}>{items.find(i => i.slug === editing.slug) ? '编辑' : '新建'}</h2>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={handleSave} disabled={saving} style={{ padding: '8px 16px', backgroundColor: '#2563eb', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer', opacity: saving ? 0.5 : 1 }}>{saving ? '保存中...' : '💾 本地保存'}</button>
                <button onClick={() => setEditing(null)} style={{ padding: '8px 16px', backgroundColor: '#e5e7eb', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>取消</button>
              </div>
            </div>

            {/* Form */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <input type="text" placeholder="标题" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} style={{ padding: '12px', border: '1px solid #d1d5db', borderRadius: '8px', width: '100%' }} />
              <input type="text" placeholder="Slug" value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} style={{ padding: '12px', border: '1px solid #d1d5db', borderRadius: '8px', width: '100%' }} />
              <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} style={{ padding: '12px', border: '1px solid #d1d5db', borderRadius: '8px' }} />
              <input type="text" placeholder="分类" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} style={{ padding: '12px', border: '1px solid #d1d5db', borderRadius: '8px', width: '100%' }} />
              <input type="text" placeholder="标签 (逗号分隔)" value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} style={{ gridColumn: 'span 2', padding: '12px', border: '1px solid #d1d5db', borderRadius: '8px', width: '100%' }} />
            </div>

            {/* Editor */}
            <textarea value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} placeholder="在此输入 Markdown 内容..." style={{ width: '100%', height: '400px', padding: '16px', border: '1px solid #d1d5db', borderRadius: '8px', fontFamily: 'monospace', fontSize: '14px', resize: 'vertical' }} />
          </div>
        ) : (
          /* List */
          <div style={{ backgroundColor: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: '600' }}>所有 {activeTab === 'blog' ? '博客' : '项目'} ({items.length})</span>
              <button onClick={() => setEditing({ slug: Date.now().toString(), type: activeTab })} style={{ padding: '8px 16px', backgroundColor: '#2563eb', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>新建</button>
            </div>
            <div>
              {items.map(item => (
                <div key={item.slug} style={{ padding: '16px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: '500', fontSize: '16px' }}>{item.title}</div>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>{item.date} | {item.category} | {(item.tags || []).join(', ')}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => setEditing({ slug: item.slug, type: activeTab })} style={{ padding: '8px 12px', backgroundColor: '#f3f4f6', borderRadius: '6px', border: 'none', cursor: 'pointer' }}>编辑</button>
                    <button onClick={() => handleDelete(item.slug)} style={{ padding: '8px 12px', backgroundColor: '#fee2e2', color: '#dc2626', borderRadius: '6px', border: 'none', cursor: 'pointer' }}>删除</button>
                  </div>
                </div>
              ))}
              {items.length === 0 && <div style={{ padding: '32px', textAlign: 'center', color: '#6b7280' }}>暂无内容，点击新建添加</div>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
