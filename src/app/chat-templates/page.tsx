'use client';

import { useState, useEffect, useCallback } from 'react';
import { Modal, useModal } from '@/components/ui/modal';
import { ConfirmDialog, useConfirmDialog } from '@/components/ui/confirm-dialog';
import { toast } from 'sonner';
import {
  Pencil,
  Trash2,
  MessageSquare,
  Copy,
  Check,
  Search,
  Plus,
  FileText,
  Sparkles,
  ChevronDown,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { useAuthRole } from '@/hooks/use-auth-role';
import { useI18n } from '@/lib/i18n/provider';
import { Pagination } from '@/components/ui/pagination';

interface ChatTemplate {
  id: number;
  name: string;
  content: string;
  category: string | null;
  isActive: boolean;
  usageCount: number;
  creator: { displayName: string } | null;
  createdAt: string;
}

interface PaginatedTemplates {
  data: ChatTemplate[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Vordefinierte Standard-Templates
function getDefaultTemplateCategories(t: (key: string) => string) {
  return {
    begruessung: {
      label: t('aiAssistant.categoryGreeting'),
      color: '#10b981',
      templates: [
        {
          name: t('aiAssistant.templateGreetingWarm'),
          content: t('chatMessages.greetingWarm'),
        },
        {
          name: t('aiAssistant.templateGreetingVIP'),
          content: t('chatMessages.greetingVIP'),
        },
        {
          name: t('aiAssistant.templateGreetingWarm'),
          content: t('chatMessages.greetingCute'),
        },
      ],
    },
    smalltalk: {
      label: t('aiAssistant.categorySmalltalk'),
      color: '#8b5cf6',
      templates: [
        {
          name: 'Daily routine',
          content: t('chatMessages.smalltalkDay'),
        },
        {
          name: 'Return compliment',
          content: t('chatMessages.smalltalkCompliment'),
        },
        {
          name: 'Weekend',
          content: t('chatMessages.smalltalkWeekend'),
        },
        {
          name: 'Good morning',
          content: t('chatMessages.smalltalkGoodMorning'),
        },
        {
          name: 'Good night',
          content: t('chatMessages.smalltalkGoodnight'),
        },
      ],
    },
    upsell: {
      label: t('aiAssistant.categoryUpsell'),
      color: '#ec4899',
      templates: [
        {
          name: 'PPV Teaser',
          content: t('chatMessages.upsellPPV'),
        },
        {
          name: t('aiAssistant.templateUpsellExclusive'),
          content: t('chatMessages.upsellExclusive'),
        },
        {
          name: 'Behind the Scenes',
          content: t('chatMessages.upsellBehindScenes'),
        },
        {
          name: 'Voice Message',
          content: t('chatMessages.upsellVoice'),
        },
        {
          name: 'Fan contract',
          content: t('chatMessages.upsellContract'),
        },
      ],
    },
    special: {
      label: t('aiAssistant.categorySpecial'),
      color: '#f59e0b',
      templates: [
        {
          name: 'Birthday',
          content: t('chatMessages.specialBirthday'),
        },
        {
          name: 'Holidays',
          content: t('chatMessages.specialHoliday'),
        },
        {
          name: 'Custom / Wish',
          content: t('chatMessages.specialCustom'),
        },
        {
          name: 'Poll / Vote',
          content: t('chatMessages.specialPoll'),
        },
      ],
    },
    farewell: {
      label: t('aiAssistant.categoryFarewell'),
      color: '#6366f1',
      templates: [
        {
          name: 'Soft farewell',
          content: t('chatMessages.farewellSoft'),
        },
        {
          name: 'Teaser for tomorrow',
          content: t('chatMessages.farewellTeaser'),
        },
      ],
    },
    legal: {
      label: 'Legal',
      color: '#6b7280',
      templates: [
        {
          name: 'Copyright notice',
          content: t('chatMessages.copyrightNotice'),
        },
      ],
    },
  };
}

export default function ChatTemplatesPage() {
  const { t } = useI18n();
  const [templates, setTemplates] = useState<ChatTemplate[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginatedTemplates['pagination'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingTemplate, setEditingTemplate] = useState<ChatTemplate | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(Object.keys(getDefaultTemplateCategories(t)))
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const modal = useModal();
  const confirmDialog = useConfirmDialog();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const { canManage } = useAuthRole();

  const fetchTemplates = useCallback(async (pageNum = 1) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/chat-templates?page=${pageNum}&limit=20`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data: PaginatedTemplates = await res.json();
      setTemplates(data.data || []);
      setPagination(data.pagination);
      setPage(pageNum);
    } catch {
      toast.error(t('errors.loadError'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemplates(1);
  }, [fetchTemplates]);

  const handleCreate = () => {
    setEditingTemplate(null);
    modal.open();
  };

  const handleEdit = (template: ChatTemplate) => {
    setEditingTemplate(template);
    modal.open();
  };

  const handleDelete = (id: number) => {
    setDeletingId(id);
    confirmDialog.open();
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      const res = await fetch(`/api/chat-templates?id=${deletingId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      toast.success(t('chatTemplates.deleted'));
      fetchTemplates(page);
    } catch {
      toast.error(t('errors.deleteError'));
    }
  };

  const handlePageChange = (newPage: number) => {
    fetchTemplates(newPage);
  };

  const handleCopy = (content: string, id?: string) => {
    navigator.clipboard.writeText(content);
    toast.success(t('chatTemplates.copied'));
    if (id) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const toggleCategory = (key: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const filteredTemplates = templates.filter((t) => {
    const matchesSearch =
      !searchQuery ||
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.category && t.category.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = !activeCategory || t.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = {
      name: formData.get('name'),
      content: formData.get('content'),
      category: formData.get('category'),
      isActive: formData.get('isActive') === 'on',
    };

    try {
      const method = editingTemplate ? 'PUT' : 'POST';
      const body = editingTemplate ? { id: editingTemplate.id, ...payload } : payload;

      const res = await fetch('/api/chat-templates', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Failed to save');
      toast.success(editingTemplate ? t('chatTemplates.updated') : t('chatTemplates.created'));
      modal.close();
      fetchTemplates(page);
    } catch {
      toast.error('Fehler beim Speichern');
    }
  };

  const allCategories = Array.from(
    new Set([
      ...Object.keys(getDefaultTemplateCategories(t)),
      ...templates.map((t) => t.category).filter((c): c is string => !!c),
    ])
  );

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('chatTemplates.title')}</h1>
          <p className="text-gray-400 mt-1">Pre-made replies for fast chatting</p>
        </div>
        {canManage && (
          <button
            onClick={handleCreate}
            className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Template erstellen
          </button>
        )}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Templates durchsuchen..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-10 pr-4 py-2.5 text-white focus:border-pink-500 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <select
            value={activeCategory || ''}
            onChange={(e) => setActiveCategory(e.target.value || null)}
            className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-2.5 text-white focus:border-pink-500 focus:outline-none"
          >
            <option value="">{t('chatTemplates.allCategories')}</option>
            {allCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Default Templates Accordion */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-pink-500" />
          Standard-Templates
          <span className="text-sm text-gray-500 font-normal">
            ({Object.values(getDefaultTemplateCategories(t)).reduce((acc, cat) => acc + cat.templates.length, 0)} Templates)
          </span>
        </h2>
        <div className="space-y-3">
          {Object.entries(getDefaultTemplateCategories(t)).map(([key, category]) => (
            <div key={key} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
              <button
                onClick={() => toggleCategory(key)}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-800/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="font-medium">{category.label}</span>
                  <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">
                    {category.templates.length}
                  </span>
                </div>
                {expandedCategories.has(key) ? (
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                )}
              </button>
              {expandedCategories.has(key) && (
                <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {category.templates.map((template, idx) => {
                    const templateId = `default-${key}-${idx}`;
                    return (
                      <div
                        key={idx}
                        className="bg-gray-950 rounded-lg border border-gray-800 p-4 hover:border-gray-700 transition-colors group"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-sm font-medium text-gray-200">
                            {template.name}
                          </h3>
                          <button
                            onClick={() => handleCopy(template.content, templateId)}
                            className="p-1.5 text-gray-500 hover:text-white hover:bg-gray-800 rounded transition-colors"
                            title="Kopieren"
                          >
                            {copiedId === templateId ? (
                              <Check className="w-3.5 h-3.5 text-green-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-gray-400 line-clamp-3 mb-2">
                          {template.content}
                        </p>
                        <div className="flex items-center gap-2">
                          <span
                            className="text-[10px] px-1.5 py-0.5 rounded-full text-white"
                            style={{ backgroundColor: category.color }}
                          >
                            {category.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Custom Templates */}
      <div>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-pink-500" />
          Meine Templates
          <span className="text-sm text-gray-500 font-normal">
            ({pagination?.total ?? 0} Templates)
          </span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.length === 0 ? (
            <div className="col-span-full bg-gray-900 rounded-xl border border-gray-800 p-8 text-center text-gray-400">
              Noch keine eigenen Templates vorhanden.
            </div>
          ) : (
            filteredTemplates.map((template) => (
              <div key={template.id} className="bg-gray-900 rounded-xl border border-gray-800 p-6 group hover:border-gray-700 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold">{template.name}</h3>
                    {template.category && (
                      <p className="text-xs text-gray-500">{template.category}</p>
                    )}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleCopy(template.content, `custom-${template.id}`)}
                      className="p-1.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors"
                      title="Kopieren"
                    >
                      {copiedId === `custom-${template.id}` ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    {canManage && (
                      <>
                        <button
                          onClick={() => handleEdit(template)}
                          className="p-1.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors"
                          title="Bearbeiten"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(template.id)}
                          className="p-1.5 hover:bg-red-500/10 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                          title={t('common.delete')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div className="bg-gray-950 rounded-lg p-4 text-sm text-gray-300 mb-3 line-clamp-4">
                  {template.content}
                </div>
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>{template.usageCount} Nutzungen</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      template.isActive
                        ? 'bg-green-500/10 text-green-500'
                        : 'bg-gray-700 text-gray-400'
                    }`}
                  >
                    {template.isActive ? 'Aktiv' : 'Inaktiv'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {pagination && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={handlePageChange}
          />
        )}
      </div>

      {/* Modal */}
      <Modal
        isOpen={modal.isOpen}
        onClose={modal.close}
        title={editingTemplate ? 'Template bearbeiten' : 'Template erstellen'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">{t('common.nameRequired')}</label>
            <input
              name="name"
              defaultValue={editingTemplate?.name || ''}
              required
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">{t('chatTemplates.category')}</label>
            <select
              name="category"
              defaultValue={editingTemplate?.category || ''}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            >
              <option value="">{t('chatTemplates.noCategory')}</option>
              {Object.entries(getDefaultTemplateCategories(t)).map(([key, cat]) => (
                <option key={key} value={cat.label}>
                  {cat.label}
                </option>
              ))}
              <option value="Sonstiges">Sonstiges</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">{t('chatTemplates.content')} *</label>
            <textarea
              name="content"
              rows={6}
              defaultValue={editingTemplate?.content || ''}
              required
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none resize-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isActive"
              id="isActive"
              defaultChecked={editingTemplate?.isActive ?? true}
              className="w-4 h-4 rounded border-gray-700 bg-gray-950 text-pink-500"
            />
            <label htmlFor="isActive" className="text-sm text-gray-300">{t('common.active')}</label>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={modal.close}
              className="flex-1 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition-colors"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white transition-colors"
            >
              {editingTemplate ? 'Speichern' : 'Erstellen'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={confirmDialog.close}
        onConfirm={confirmDelete}
        title={t('common.delete')}
        message={t('common.deleteConfirm')}
      />
    </div>
  );
}
