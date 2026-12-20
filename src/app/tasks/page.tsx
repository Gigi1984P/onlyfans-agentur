'use client';

import { useState, useEffect, useCallback } from 'react';
import { Modal, useModal } from '@/components/ui/modal';
import { ConfirmDialog, useConfirmDialog } from '@/components/ui/confirm-dialog';
import { toast } from 'sonner';
import { Pencil, Trash2, CheckSquare, CheckCircle2 } from 'lucide-react';
import { useAuthRole } from '@/hooks/use-auth-role';
import { useI18n } from '@/lib/i18n/provider';

import { Pagination } from '@/components/ui/pagination';

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: 'todo' | 'in_progress' | 'done' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  completedAt: string | null;
  creator: { displayName: string } | null;
  assignedUser: { id: number; name: string | null } | null;
  assignedTo: number | null;  // ID des zugewiesenen Users
  createdAt: string;
}

interface PaginatedTasks {
  data: Task[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export default function TasksPage() {
  const { t } = useI18n();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginatedTasks['pagination'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const modal = useModal();
  const confirmDialog = useConfirmDialog();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const { role, canManage } = useAuthRole();

  const [teamMembers, setTeamMembers] = useState<{ id: number; name: string | null }[]>([]);

  const fetchTasks = useCallback(async (pageNum = 1) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/tasks?page=${pageNum}&limit=20`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data: PaginatedTasks = await res.json();
      setTasks(data.data || []);
      setPagination(data.pagination);
      setPage(pageNum);
    } catch (error) {
      toast.error(t('errors.loadTasks'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTeamMembers = useCallback(async () => {
    try {
      const res = await fetch('/api/users');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setTeamMembers(data.users || []);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    fetchTasks(1);
    fetchTeamMembers();
  }, [fetchTasks, fetchTeamMembers]);

  const handleCreate = () => {
    setEditingTask(null);
    modal.open();
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    modal.open();
  };

  const handleDelete = (id: number) => {
    setDeletingId(id);
    confirmDialog.open();
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      const res = await fetch(`/api/tasks?id=${deletingId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      toast.success(t('tasks.deleted'));
      fetchTasks(page);
    } catch (error) {
      toast.error(t('errors.deleteError'));
    }
  };

  const handlePageChange = (newPage: number) => {
    fetchTasks(newPage);
  };

  const toggleStatus = async (task: Task) => {
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      const res = await fetch('/api/tasks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: task.id, status: newStatus, completedAt: newStatus === 'done' ? new Date() : null }),
      });
      if (!res.ok) throw new Error('Failed to update');
      toast.success(newStatus === 'done' ? t('tasks.completed') : t('tasks.reactivated'));
      fetchTasks(page);
    } catch (error) {
      toast.error(t('errors.updateError'));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    // Operator darf nur Status und assignedTo ändern
    const isOperator = role === 'agency_operator';

    let payload: any;
    if (isOperator && editingTask) {
      payload = {
        id: editingTask.id,
        status: formData.get('status'),
        assignedTo: formData.get('assignedTo') ? Number(formData.get('assignedTo')) : null,
      };
    } else {
      payload = {
        title: formData.get('title'),
        description: formData.get('description'),
        priority: formData.get('priority'),
        dueDate: formData.get('dueDate') ? new Date(formData.get('dueDate') as string).toISOString() : null,
      };
      if (editingTask) {
        payload.id = editingTask.id;
      }
    }

    try {
      const method = editingTask ? 'PUT' : 'POST';
      const body = editingTask ? { ...payload } : payload;

      const res = await fetch('/api/tasks', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Failed to save');
      toast.success(editingTask ? t('tasks.updated') : t('tasks.created'));
      modal.close();
      fetchTasks(page);
    } catch (error) {
      toast.error(t('errors.saveError'));
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500/10 text-red-500';
      case 'medium': return 'bg-yellow-500/10 text-yellow-500';
      case 'low': return 'bg-green-500/10 text-green-500';
      default: return 'bg-gray-700 text-gray-400';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">{t('common.loading')}</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
        <h1 className="text-2xl md:text-3xl font-bold">{t('tasks.title')}</h1>
        {canManage && (
          <button
            onClick={handleCreate}
            className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            <CheckSquare className="w-4 h-4" />
            {t('tasks.add')}
          </button>
        )}
      </div>

      <div className="space-y-3">
        {tasks.length === 0 ? (
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-8 text-center text-gray-400">
            {t('tasks.noTasks')}
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className={`bg-gray-900 rounded-xl border border-gray-800 p-5 transition-all ${task.status === 'done' ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start gap-4">
                <button
                  onClick={() => toggleStatus(task)}
                  className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    task.status === 'done'
                      ? 'bg-green-500 border-green-500'
                      : 'border-gray-600 hover:border-pink-500'
                  }`}
                >
                  {task.status === 'done' && <CheckCircle2 className="w-3 h-3 text-white" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <p className={`font-medium ${task.status === 'done' ? 'line-through text-gray-500' : ''}`}>
                      {task.title}
                    </p>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${getPriorityColor(task.priority)}`}>
                      {task.priority === 'high' ? t('tasks.high') : task.priority === 'medium' ? t('tasks.medium') : t('tasks.low')}
                    </span>
                  </div>
                  {task.description && (
                    <p className="text-sm text-gray-400 mb-1">{task.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    {task.creator && <span>Creator: {task.creator.displayName}</span>}
                    {task.dueDate && (
                      <span className={new Date(task.dueDate) < new Date() && task.status !== 'done' ? 'text-red-400' : ''}>
                        Due: {new Date(task.dueDate).toLocaleDateString('en-US')}
                      </span>
                    )}
                    {task.assignedUser?.name && <span>Zugewiesen: {task.assignedUser.name}</span>}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleEdit(task)}
                    className="p-2 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors"
                    title="Bearbeiten"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  {canManage && (
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="p-2 hover:bg-red-500/10 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                      title={t('common.delete')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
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
        title={
          editingTask
            ? role === 'agency_operator'
              ? t('common.changeStatus')
              : t('tasks.edit')
            : t('tasks.add')
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">{t('tasks.titleField')} *</label>
            <input
              name="title"
              defaultValue={editingTask?.title || ''}
              required={canManage}
              disabled={!canManage}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">{t('tasks.description')}</label>
            <textarea
              name="description"
              rows={3}
              defaultValue={editingTask?.description || ''}
              disabled={!canManage}
              className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">{t('tasks.priority')}</label>
              <select
                name="priority"
                defaultValue={editingTask?.priority || 'medium'}
                disabled={!canManage}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="low">{t('tasks.low')}</option>
                <option value="medium">{t('tasks.medium')}</option>
                <option value="high">{t('tasks.high')}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">{t('tasks.dueDate')}</label>
              <input
                name="dueDate"
                type="date"
                defaultValue={editingTask?.dueDate ? new Date(editingTask.dueDate).toISOString().split('T')[0] : ''}
                disabled={!canManage}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">{t('common.status')}</label>
              <select
                name="status"
                defaultValue={editingTask?.status || 'todo'}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none"
              >
                <option value="todo">{t('tasks.todo')}</option>
                <option value="in_progress">{t('tasks.inProgress')}</option>
                <option value="done">{t('tasks.done')}</option>
                <option value="cancelled">{t('common.cancelled')}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">{t('tasks.assignedTo')}</label>
              <select
                name="assignedTo"
                defaultValue={editingTask?.assignedTo || ''}
                disabled={!canManage && role !== 'agency_operator'}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-pink-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">{t('common.notAssigned')}</option>
                {teamMembers.map((member) => (
                  <option key={member.id} value={member.id}>{member.name || 'Unbekannt'}</option>
                ))}
              </select>
            </div>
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
              {editingTask ? 'Speichern' : 'Erstellen'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={confirmDialog.close}
        onConfirm={confirmDelete}
        title={t('common.deleteTask')}
        message={t('common.deleteTaskConfirm')}
      />
    </div>
  );
}
