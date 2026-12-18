'use client';

import { useState, useEffect, useCallback } from 'react';
import { Modal, useModal } from '@/components/ui/modal';
import { ConfirmDialog, useConfirmDialog } from '@/components/ui/confirm-dialog';
import { toast } from 'sonner';
import { Pencil, Trash2, Users, Mail, ExternalLink, Clock, FileSpreadsheet } from 'lucide-react';
import { useAuthRole } from '@/hooks/use-auth-role';

import { Pagination } from '@/components/ui/pagination';
import BulkImportModal from '@/components/import/bulk-import-modal';

interface Creator {
  id: number;
  displayName: string;
  onlyfansUsername: string | null;
  email: string | null;
  notes: string | null;
  revenueShare: number;
  isActive: boolean;
  createdAt: string;
}

interface PaginatedCreators {
  data: Creator[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export default function CreatorsPage() {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginatedCreators['pagination'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingCreator, setEditingCreator] = useState<Creator | null>(null);
  const modal = useModal();
  const confirmDialog = useConfirmDialog();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const { canManage } = useAuthRole();
  const [importModalOpen, setImportModalOpen] = useState(false);

  const fetchCreators = useCallback(async (pageNum = 1) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/creators?page=${pageNum}&limit=20`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data: PaginatedCreators = await res.json();
      setCreators(data.data || []);
      setPagination(data.pagination);
      setPage(pageNum);
    } catch (error) {
      toast.error('Fehler beim Laden der Creator');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCreators(1);
  }, [fetchCreators]);

  const handleCreate = () => {
    setEditingCreator(null);
    modal.open();
  };

  const handleEdit = (creator: Creator) => {
    setEditingCreator(creator);
    modal.open();
  };

  const handleDelete = (id: number) => {
    setDeletingId(id);
    confirmDialog.open();
  };

  const generatePortalLink = async (creatorId: number) => {
    try {
      const res = await fetch('/api/creator-portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creatorId }),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      const fullUrl = `${window.location.origin}${data.url}`;
      await navigator.clipboard.writeText(fullUrl);
      toast.success('Portal-Link kopiert!');
    } catch {
      toast.error('Fehler beim Generieren');
    }
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      const res = await fetch(`/api/creators?id=${deletingId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      toast.success('Creator gelöscht');
      fetchCreators(page);
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  const handlePageChange = (newPage: number) => {
    fetchCreators(newPage);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = {
      displayName: formData.get('displayName'),
      onlyfansUsername: formData.get('onlyfansUsername'),
      email: formData.get('email'),
      notes: formData.get('notes'),
      revenueShare: Number(formData.get('revenueShare')) || 50,
      isActive: formData.get('isActive') === 'on',
    };

    try {
      const url = '/api/creators';
      const method = editingCreator ? 'PUT' : 'POST';
      const body = editingCreator ? { id: editingCreator.id, ...payload } : payload;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Failed to save');
      toast.success(editingCreator ? 'Creator aktualisiert' : 'Creator erstellt');
      modal.close();
      fetchCreators(page);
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
        <h1 className="text-2xl md:text-3xl font-bold">Creator</h1>
        {canManage && (
          <div className="flex gap-2">
            <button
              onClick={() => setImportModalOpen(true)}
              className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg transition-colors flex items-center gap-2 text-sm"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Importieren
            </button>
            <button
              onClick={handleCreate}
              className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
            >
              <Users className="w-4 h-4" />
              Creator hinzufügen
            </button>
          </div>
        )}
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
          <thead className="bg-gray-800">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Name</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Influencer</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">E-Mail</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Revenue Share</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Status</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-400">Aktionen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {creators.length === 0 ? (
              <tr>
                <td className="px-6 py-4 text-gray-400" colSpan={6}>
                  Noch keine Creator vorhanden.
                </td>
              </tr>
            ) : (
              creators.map((creator) => (
                <tr key={creator.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4 font-medium">{creator.displayName}</td>
                  <td className="px-6 py-4 text-gray-400">{creator.onlyfansUsername || '-'}</td>
                  <td className="px-6 py-4 text-gray-400">{creator.email || '-'}</td>
                  <td className="px-6 py-4 text-gray-400">{creator.revenueShare}%</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${creator.isActive ? 'bg-green-500/10 text-green-500' : 'bg-gray-700 text-gray-400'}`}>
                      {creator.isActive ? 'Aktiv' : 'Inaktiv'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {creator.email && (
                        <a
                          href={`/email?to=${encodeURIComponent(creator.email)}&subject=Betreff&template=support`}
                          className="p-2 hover:bg-blue-500/10 rounded-lg text-gray-400 hover:text-blue-400 transition-colors"
                          title="E-Mail senden"
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                      )}
                      {canManage && (
                        <>
                          <a
                            href={`/creators/${creator.id}/timeline`}
                            className="p-2 hover:bg-pink-500/10 rounded-lg text-gray-400 hover:text-pink-400 transition-colors"
                            title="Timeline"
                          >
                            <Clock className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => handleEdit(creator)}
                            className="p-2 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors"
                            title="Bearbeiten"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => generatePortalLink(creator.id)}
                            className="p-2 hover:bg-blue-500/10 rounded-lg text-gray-400 hover:text-blue-400 transition-colors"
                            title="Portal-Link generieren"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(creator.id)}
                            className="p-2 hover:bg-red-500/10 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                            title="Löschen"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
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
        title={editingCreator ? 'Creator bearbeiten' : 'Creator hinzufügen'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Anzeigename *</label>
            <input
              name="displayName"
              defaultValue={editingCreator?.displayName || ''}
              required
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">E-Mail</label>
            <input
              name="email"
              type="email"
              defaultValue={editingCreator?.email || ''}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Influencer Username</label>
            <input
              name="onlyfansUsername"
              defaultValue={editingCreator?.onlyfansUsername || ''}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Revenue Share (%)</label>
            <input
              name="revenueShare"
              type="number"
              min={0}
              max={100}
              defaultValue={editingCreator?.revenueShare || 50}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Notizen</label>
            <textarea
              name="notes"
              rows={3}
              defaultValue={editingCreator?.notes || ''}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isActive"
              id="isActive"
              defaultChecked={editingCreator?.isActive ?? true}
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
              {editingCreator ? 'Speichern' : 'Erstellen'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={confirmDialog.close}
        onConfirm={confirmDelete}
        title="Creator löschen"
        message="Bist du sicher, dass du diesen Creator löschen möchtest? Dies kann nicht rückgängig gemacht werden."
      />

      <BulkImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="Creator importieren"
        columns={[
          { key: 'displayName', label: 'Name', required: true },
          { key: 'onlyfansUsername', label: 'OnlyFans Username' },
          { key: 'email', label: 'E-Mail' },
          { key: 'revenueShare', label: 'Revenue Share (%)', defaultValue: 50 },
        ]}
        apiEndpoint="/api/creators/bulk"
        onSuccess={() => fetchCreators(page)}
      />
    </div>
  );
}
