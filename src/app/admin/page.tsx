'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Save, Trash2, GitCommit, GitPush, Eye, Plus, FolderOpen } from 'lucide-react';

const MDEditor = dynamic(
  () => import('@uiw/react-md-editor'),
  { ssr: false, loading: () => <p>Loading editor...</p> }
);

type ContentItem = {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  category: string;
};

export default function AdminPage() {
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
  const [gitStatus, setGitStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // 加载内容列表
  useEffect(() => {
    fetch(`/api/admin/content?type=${activeTab}`)
      .then(res => res.json())
      .then(data => setItems(data.items || []));
  }, [activeTab]);

  // 加载编辑内容
  useEffect(() => {
    if (editing) {
      const item = items.find(i => i.slug === editing.slug);
      if (item) {
        fetch(`/api/admin/content?type=${editing.type}`)
          .then(res => res.json())
          .then(data => {
            const fullItem = data.items?.find((i: any) => i.slug === editing.slug);
            if (fullItem) {
              setFormData({
                slug: fullItem.slug,
                title: fullItem.title,
                date: fullItem.date,
                tags: (fullItem.tags || []).join(', '),
                category: fullItem.category,
                content: fullItem.content || '',
              });
            }
          });
      }
    }
  }, [editing, items, activeTab]);

  // 检查 Git 状态
  useEffect(() => {
    fetch('/api/admin/git', {
      method: 'POST',
      body: JSON.stringify({ action: 'status' }),
    }).then(res => res.json()).then(data => setGitStatus(data.status));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(Boolean);
    
    try {
      await fetch(`/api/admin/content?type=${activeTab}`, {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          tags: tagsArray,
          action: 'save',
        }),
      });
      
      // 自动 Git add
      await fetch('/api/admin/git', {
        method: 'POST',
        body: JSON.stringify({ action: 'add' }),
      });
      
      // 刷新列表
      const res = await fetch(`/api/admin/content?type=${activeTab}`);
      const data = await res.json();
      setItems(data.items || []);
      setEditing(null);
      setFormData({ slug: '', title: '', date: '', tags: '', category: '', content: '' });
    } finally {
      setSaving(false);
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

  const handleGitCommit = async () => {
    const message = prompt('Commit 消息:');
    if (!message) return;
    
    await fetch('/api/admin/git', {
      method: 'POST',
      body: JSON.stringify({ action: 'commit', message }),
    });
    setGitStatus('Clean');
  };

  const handleGitPush = async () => {
    await fetch('/api/admin/git', { method: 'POST', body: JSON.stringify({ action: 'push' }) });
    alert('已推送！');
  };

  const newItem = () => {
    const slug = formData.title.toLowerCase().replace(/\s+/g, '-') || Date.now().toString();
    setEditing({ slug, type: activeTab });
    setFormData(prev => ({ ...prev, slug }));
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">📝 内容管理后台</h1>
          <div className="flex gap-2">
            <button onClick={handleGitCommit} className="btn-secondary flex items-center gap-2">
              <GitCommit size={18} /> Commit
            </button>
            <button onClick={handleGitPush} className="btn-primary flex items-center gap-2">
              <GitPush size={18} /> Push
            </button>
          </div>
        </div>
        
        {/* Git Status */}
        <div className="bg-white rounded-lg p-3 mb-4 text-sm text-gray-600 flex items-center gap-2">
          <FolderOpen size={16} />
          <span>Git: {gitStatus}</span>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          {(['blog', 'projects'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setEditing(null); }}
              className={`px-6 py-2 rounded-lg font-medium ${
                activeTab === tab 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab === 'blog' ? '📚 博客' : '🚀 项目'}
            </button>
          ))}
        </div>

        {editing ? (
          /* Editor Mode */
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">
                {items.find(i => i.slug === editing.slug) ? '编辑' : '新建'} {activeTab === 'blog' ? '博客' : '项目'}
              </h2>
              <div className="flex gap-2">
                <button onClick={() => setShowPreview(!showPreview)} className="btn-secondary flex items-center gap-2">
                  <Eye size={18} /> {showPreview ? '编辑' : '预览'}
                </button>
                <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
                  <Save size={18} /> {saving ? '保存中...' : '保存'}
                </button>
                <button onClick={() => { setEditing(null); setFormData({ slug: '', title: '', date: '', tags: '', category: '', content: '' }); }} className="btn-secondary">
                  取消
                </button>
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                placeholder="标题"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="input-field"
              />
              <input
                type="text"
                placeholder="Slug (URL标识)"
                value={formData.slug}
                onChange={e => setFormData({ ...formData, slug: e.target.value })}
                className="input-field"
              />
              <input
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                className="input-field"
              />
              <input
                type="text"
                placeholder="分类"
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                className="input-field"
              />
              <input
                type="text"
                placeholder="标签 (逗号分隔)"
                value={formData.tags}
                onChange={e => setFormData({ ...formData, tags: e.target.value })}
                className="input-field col-span-2"
              />
            </div>

            {/* Markdown Editor */}
            <div data-color-mode="light">
              <MDEditor
                value={formData.content}
                onChange={(val) => setFormData({ ...formData, content: val || '' })}
                height={400}
                preview={showPreview ? 'preview' : 'edit'}
              />
            </div>
          </div>
        ) : (
          /* List Mode */
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center">
              <h2 className="text-lg font-semibold">
                所有 {activeTab === 'blog' ? '博客' : '项目'} ({items.length})
              </h2>
              <button onClick={newItem} className="btn-primary flex items-center gap-2">
                <Plus size={18} /> 新建
              </button>
            </div>
            
            <div className="divide-y">
              {items.map(item => (
                <div key={item.slug} className="p-4 flex justify-between items-center hover:bg-gray-50">
                  <div>
                    <h3 className="font-medium text-lg">{item.title}</h3>
                    <p className="text-sm text-gray-500">
                      {item.date} • {item.category} • {item.tags?.join(', ') || '无标签'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditing({ slug: item.slug, type: activeTab })} className="btn-secondary">
                      编辑
                    </button>
                    <button onClick={() => handleDelete(item.slug)} className="text-red-600 hover:text-red-700 p-2">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
              
              {items.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  暂无内容，点击"新建"添加
                </div>
              )}
            </div>
          </div>
        )}

        {/* Styles */}
        <style jsx global>{`
          .btn-primary {
            @apply bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors;
          }
          .btn-secondary {
            @apply bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors;
          }
          .input-field {
            @apply border border-gray-300 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500;
          }
          .w-md-editor {
            border-radius: 0.5rem !important;
          }
        `}</style>
      </div>
    </div>
  );
}
