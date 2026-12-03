'use client';

import { useState, useEffect, useCallback } from 'react';
import { Modal, useModal } from '@/components/ui/modal';
import { ConfirmDialog, useConfirmDialog } from '@/components/ui/confirm-dialog';
import { toast } from 'sonner';
import { Pencil, Trash2, MessageSquare, Copy } from 'lucide-react';
import { useAuthRole } from '@/hooks/use-auth-role';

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

export default function ChatTemplatesPage() {
  const [templates, setTemplates] = useState<ChatTemplate[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginatedTemplates['pagination'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingTemplate, setEditingTemplate] = useState<ChatTemplate | null>(null);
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
    } catch (error) {
      toast.error('Fehler beim Laden der Templates');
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
      toast.success('Template gelöscht');
      fetchTemplates(page);
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  const handlePageChange = (newPage: number) => {
    fetchTemplates(newPage);
  };

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success('In Zwischenablage kopiert');
  };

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
      toast.success(editingTemplate ? 'Template aktualisiert' : 'Template erstellt');
      modal.close();
      fetchTemplates(page);
    } catch (error) {
      toast.error('Fehler beim Speichern');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Laden...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
        <h1 className="text-2xl md:text-3xl font-bold">Chat Templates</h1>
        {canManage && (
          <button
            onClick={handleCreate}
            className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            <MessageSquare className="w-4 h-4" />
            Template erstellen
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.length === 0 ? (
          <div className="col-span-full bg-gray-900 rounded-xl border border-gray-800 p-8 text-center text-gray-400">
            Noch keine Templates vorhanden.
          </div>
        ) : (
          templates.map((template) => (
            <div key={template.id} className="bg-gray-900 rounded-xl border border-gray-800 p-6 group">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold">{template.name}</h3>
                  {template.category && <p className="text-xs text-gray-500">{template.category}</p>}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleCopy(template.content)}
                    className="p-1.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors"
                    title="Kopieren"
                  >
                    <Copy className="w-4 h-4" />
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
                        title="Löschen"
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
                <span className={`px-2 py-0.5 rounded-full text-xs ${template.isActive ? 'bg-green-500/10 text-green-500' : 'bg-gray-700 text-gray-400'}`}>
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

      <Modal
        isOpen={modal.isOpen}
        onClose={modal.close}
        title={editingTemplate ? 'Template bearbeiten' : 'Template erstellen'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Name *</label>
            <input
              name="name"
              defaultValue={editingTemplate?.name || ''}
              required
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Kategorie</label>
            <input
              name="category"
              defaultValue={editingTemplate?.category || ''}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Inhalt *</label>
            <textarea
              name="content"
              rows={6}
              defaultValue={editingTemplate?.content || ''}
              required
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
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
            <label htmlFor="isActive" className="text-sm text-gray-300">Aktiv</label>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={modal.close}
              className="flex-1 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition-colors"
            >
              Abbrechen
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
        title="Template löschen"
        message="Bist du sicher, dass du dieses Template löschen möchtest?"
      />
    </div>
  );
}
