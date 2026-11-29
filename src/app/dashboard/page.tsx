'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Users, CheckSquare, CalendarDays, MessageSquare, AlertCircle } from 'lucide-react';

interface DashboardStats {
  activeCreators: number;
  openTasks: number;
  postsThisWeek: number;
  totalTemplates: number;
}

interface UpcomingPost {
  id: number;
  title: string;
  scheduledFor: string;
  creator: { displayName: string } | null;
}

interface PriorityTask {
  id: number;
  title: string;
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  creator: { displayName: string } | null;
}

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [upcomingPosts, setUpcomingPosts] = useState<UpcomingPost[]>([]);
  const [priorityTasks, setPriorityTasks] = useState<PriorityTask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // First check if user has a tenant
        const tenantRes = await fetch('/api/tenant');
        if (tenantRes.status === 404) {
          router.push('/onboarding');
          return;
        }

        // Parallel fetch all data
        const [creatorsRes, tasksRes, calendarRes, templatesRes] = await Promise.all([
          fetch('/api/creators'),
          fetch('/api/tasks?status=todo'),
          fetch('/api/calendar'),
          fetch('/api/chat-templates'),
        ]);

        const creatorsData = creatorsRes.ok ? await creatorsRes.json() : { creators: [] };
        const tasksData = tasksRes.ok ? await tasksRes.json() : { tasks: [] };
        const calendarData = calendarRes.ok ? await calendarRes.json() : { events: [] };
        const templatesData = templatesRes.ok ? await templatesRes.json() : { templates: [] };

        const activeCreators = creatorsData.creators?.filter((c: any) => c.isActive).length || 0;
        const openTasks = tasksData.tasks?.length || 0;

        const now = new Date();
        const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() + 1);
        const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);
        const postsThisWeek = calendarData.events?.filter((e: any) => {
          const date = new Date(e.scheduledFor);
          return date >= weekStart && date < weekEnd;
        }).length || 0;

        const totalTemplates = templatesData.templates?.length || 0;

        setStats({ activeCreators, openTasks, postsThisWeek, totalTemplates });

        // Upcoming posts (next 7 days)
        const upcoming = calendarData.events
          ?.filter((e: any) => new Date(e.scheduledFor) >= now && new Date(e.scheduledFor) <= new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000))
          ?.sort((a: any, b: any) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime())
          ?.slice(0, 5) || [];
        setUpcomingPosts(upcoming);

        // Priority tasks (high priority, not done)
        const highPriority = tasksData.tasks
          ?.filter((t: any) => t.priority === 'high' && t.status !== 'done')
          ?.sort((a: any, b: any) => new Date(a.dueDate || 0).getTime() - new Date(b.dueDate || 0).getTime())
          ?.slice(0, 5) || [];
        setPriorityTasks(highPriority);
      } catch (error) {
        toast.error('Fehler beim Laden des Dashboards');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Laden...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Aktive Creator" value={stats?.activeCreators ?? 0} icon="users" />
        <StatCard title="Offene Aufgaben" value={stats?.openTasks ?? 0} icon="tasks" />
        <StatCard title="Posts diese Woche" value={stats?.postsThisWeek ?? 0} icon="calendar" />
        <StatCard title="Chat Templates" value={stats?.totalTemplates ?? 0} icon="messages" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-pink-500" />
            Anstehende Posts
          </h2>
          {upcomingPosts.length === 0 ? (
            <p className="text-gray-400">Keine anstehenden Posts für die nächsten 7 Tage.</p>
          ) : (
            <div className="space-y-3">
              {upcomingPosts.map((post) => (
                <div key={post.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{post.title}</p>
                    {post.creator && <p className="text-xs text-gray-400">{post.creator.displayName}</p>}
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(post.scheduledFor).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            Prioritäre Aufgaben
          </h2>
          {priorityTasks.length === 0 ? (
            <p className="text-gray-400">Keine priorisierten Aufgaben.</p>
          ) : (
            <div className="space-y-3">
              {priorityTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{task.title}</p>
                    {task.creator && <p className="text-xs text-gray-400">{task.creator.displayName}</p>}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    task.dueDate && new Date(task.dueDate) < new Date() ? 'bg-red-500/10 text-red-400' : 'bg-gray-700 text-gray-400'
                  }`}>
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString('de-DE') : 'Kein Datum'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string; value: number; icon: string }) {
  const icons: Record<string, React.ReactNode> = {
    users: <Users className="w-5 h-5 text-pink-500" />,
    tasks: <CheckSquare className="w-5 h-5 text-yellow-500" />,
    calendar: <CalendarDays className="w-5 h-5 text-green-500" />,
    messages: <MessageSquare className="w-5 h-5 text-blue-500" />,
  };

  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
      <div className="flex items-center gap-3 mb-2">
        {icons[icon]}
        <p className="text-sm text-gray-400">{title}</p>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
