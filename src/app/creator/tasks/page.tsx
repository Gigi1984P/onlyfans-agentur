'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n/provider';
import { CheckSquare, CalendarDays, AlertCircle } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  creatorName: string | null;
  assignedName: string | null;
}

export default function CreatorTasksPage() {
  const { t } = useI18n();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchTasks(); }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks?assignedToMe=true');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setTasks(data.data || []);
    } catch { toast.error(t('errors.loadTasks')); }
    finally { setLoading(false); }
  };

  const toggleTask = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'done' ? 'todo' : 'done';
    try {
      await fetch('/api/tasks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      fetchTasks();
    } catch { toast.error(t('errors.updateError')); }
  };

  const priorityColors: Record<string, string> = {
    high: 'text-red-500',
    medium: 'text-yellow-500',
    low: 'text-gray-400',
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <CheckSquare className="w-6 h-6 text-pink-500" /> Meine Aufgaben
        </h1>
        <p className="text-sm text-gray-400 mt-1">Vom Manager zugewiesene Aufgaben.</p>
      </div>

      <div className="space-y-3">
        {tasks.length === 0 ? (
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-8 text-center text-gray-400">
            Keine Aufgaben zugewiesen.
          </div>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className={`bg-gray-900 rounded-xl border ${task.status === 'done' ? 'border-gray-800 opacity-60' : 'border-gray-700'} p-4`}>
              <div className="flex items-start gap-3">
                <button
                  onClick={() => toggleTask(task.id, task.status)}
                  className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center transition-colors ${task.status === 'done' ? 'bg-green-500 border-green-500' : 'border-gray-500 hover:border-pink-500'}`}
                >
                  {task.status === 'done' && <CheckSquare className="w-3.5 h-3.5 text-white" />}
                </button>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`font-medium ${task.status === 'done' ? 'line-through text-gray-500' : ''}`}>{task.title}</span>
                    <span className={`text-xs ${priorityColors[task.priority]}`}>{task.priority}</span>
                  </div>
                  {task.description && (
                    <p className="text-sm text-gray-400 mt-1">{task.description}</p>
                  )}
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                    {task.creatorName && <span>📷 {task.creatorName}</span>}
                    {task.dueDate && <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3" />{new Date(task.dueDate).toLocaleDateString('de-DE')}</span>}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
