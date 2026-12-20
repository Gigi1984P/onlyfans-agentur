'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Search, Filter, Building2, Mail, Phone, MapPin, DollarSign,
  Calendar, Tag, MessageSquare, Plus, X, ChevronRight, TrendingUp,
  Users, Clock, Edit3, Save, AlertCircle, CheckCircle, PauseCircle,
  XCircle, ArrowUpDown, Download, ExternalLink, Send, Activity,
  Trash2, ChevronLeft, BarChart3, Hash, Flag, Loader2,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/provider';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';

// ── Types ──
interface Plan { id: number; name: string; slug: string; priceMonthly: number | null; }
interface CustomerNote {
  id: number; content: string; createdBy: string | null; createdAt: string;
}
interface CustomerActivity {
  id: number; type: string; description: string; metadata: any; createdAt: string;
}
interface CustomerTask {
  id: number; title: string; description: string | null;
  dueDate: string | null; status: string; priority: string; createdAt: string;
}
interface Customer {
  id: number; name: string; slug: string;
  contactEmail: string | null; contactPhone: string | null;
  address: string | null; crmStatus: string; subscriptionStatus: string;
  mrr: number; lifetimeValue: number; tags: string[];
  notes: string | null; createdAt: string; updatedAt: string;
  trialEndsAt: string | null; nextBillingAt: string | null;
  plan: Plan | null; customerNotes: CustomerNote[];
  activities?: CustomerActivity[]; tasks?: CustomerTask[];
}
interface Toast { id: number; message: string; type: 'success' | 'error'; }

// ── Config ──
const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  prospect: { label: 'Prospect', color: 'text-gray-400 bg-gray-500/10 border-gray-500/20', icon: Clock },
  active: { label: 'Aktiv', color: 'text-green-400 bg-green-500/10 border-green-500/20', icon: CheckCircle },
  paused: { label: 'Pausiert', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', icon: PauseCircle },
  churned: { label: 'Churned', color: 'text-red-400 bg-red-500/10 border-red-500/20', icon: XCircle },
};
const subscriptionConfig: Record<string, { label: string; color: string }> = {
  active: { label: 'Aktiv', color: 'text-green-400' },
  trial: { label: 'Testphase', color: 'text-blue-400' },
  past_due: { label: 'Zahlung offen', color: 'text-amber-400' },
  cancelled: { label: 'Cancelled', color: 'text-red-400' },
};
const activityIcons: Record<string, any> = {
  status_change: Flag, note_added: MessageSquare, mrr_updated: DollarSign,
  plan_changed: Tag, task_completed: CheckCircle, email_sent: Mail, call_made: Phone,
};
const activityColors: Record<string, string> = {
  status_change: 'text-amber-400', note_added: 'text-violet-400', mrr_updated: 'text-pink-400',
  plan_changed: 'text-blue-400', task_completed: 'text-green-400', email_sent: 'text-gray-400', call_made: 'text-emerald-400',
};
const pieColors = ['#10b981', '#f59e0b', '#ef4444', '#6b7280'];
const darkTooltipStyle = { backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px', color: '#e5e7eb' };

// ── Helpers ──
function calculateChurnRisk(c: Customer): number {
  let score = 0;
  if (c.subscriptionStatus === 'cancelled') score += 100;
  else if (c.subscriptionStatus === 'past_due') score += 60;
  else if (c.subscriptionStatus === 'trial') score += 20;
  if (c.crmStatus === 'churned') score += 100;
  else if (c.crmStatus === 'paused') score += 40;
  else if (c.crmStatus === 'prospect') score += 30;
  if (c.trialEndsAt) {
    const days = Math.ceil((new Date(c.trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (days <= 7 && days >= 0) score += 30;
    else if (days < 0) score += 50;
  }
  if (c.nextBillingAt) {
    const days = Math.ceil((new Date(c.nextBillingAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (days <= 3 && days >= 0) score += 10;
  }
  return Math.min(score, 100);
}

function ChurnRiskBadge({ score }: { score: number }) {
  let color = 'text-green-400 bg-green-500/10 border-green-500/20';
  let label = 'Niedrig';
  if (score >= 76) { color = 'text-red-400 bg-red-500/10 border-red-500/20'; label = 'Kritisch'; }
  else if (score >= 51) { color = 'text-orange-400 bg-orange-500/10 border-orange-500/20'; label = 'Hoch'; }
  else if (score >= 26) { color = 'text-amber-400 bg-amber-500/10 border-amber-500/20'; label = 'Mittel'; }
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${color}`}>
      <AlertCircle className="h-3 w-3" /> {label} ({score}%)
    </span>
  );
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-800 ${className}`} />;
}

function ToastContainer({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div className="fixed bottom-4 right-4 z-[60] space-y-2">
      {toasts.map((t) => (
        <div key={t.id}
          className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm shadow-lg border ${
            t.type === 'success' ? 'bg-green-900/90 border-green-700 text-green-100' : 'bg-red-900/90 border-red-700 text-red-100'
          }`}
        >
          {t.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
          {t.message}
          <button onClick={() => onDismiss(t.id)} className="ml-2 opacity-70 hover:opacity-100">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

// ── Main Page ──
export default function CRMPage() {
  const { t } = useI18n();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Customer>>({});
  const [detailLoading, setDetailLoading] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [newNote, setNewNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', dueDate: '', priority: 'medium' });
  const [addingTask, setAddingTask] = useState(false);
  const [newTag, setNewTag] = useState('');

  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastIdRef = useRef(0);

  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const addToast = useCallback((message: string, type: 'success' | 'error') => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', String(page));
      params.append('limit', String(limit));
      params.append('sortBy', sortBy);
      params.append('sortOrder', sortOrder);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (debouncedSearch) params.append('search', debouncedSearch);
      const res = await fetch(`/api/superadmin/customers?${params}`);
      const data = await res.json();
      setCustomers(data.customers || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotal(data.pagination?.total || 0);
    } catch {
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, sortBy, sortOrder, statusFilter, debouncedSearch]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  async function openCustomer(c: Customer) {
    setSelectedCustomer(c);
    setEditForm(c);
    setEditMode(false);
    setFormErrors({});
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/superadmin/customers?id=${c.id}`);
      const data = await res.json();
      if (data.customer) {
        setSelectedCustomer(data.customer);
        setEditForm(data.customer);
      }
    } catch { /* ignore */ }
    setDetailLoading(false);
  }

  function validateForm(): boolean {
    const errors: Record<string, string> = {};
    if (editForm.contactEmail && !validateEmail(editForm.contactEmail)) {
      errors.contactEmail = t('errors.invalidEmail');
    }
    if (editForm.mrr != null && editForm.mrr < 0) {
      errors.mrr = t('errors.negativeValue');
    }
    if (editForm.lifetimeValue != null && editForm.lifetimeValue < 0) {
      errors.lifetimeValue = t('errors.negativeValue');
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function saveCustomer() {
    if (!selectedCustomer || !validateForm()) return;
    try {
      const payload: any = { id: selectedCustomer.id };
      if (editForm.contactEmail !== selectedCustomer.contactEmail) payload.contactEmail = editForm.contactEmail;
      if (editForm.contactPhone !== selectedCustomer.contactPhone) payload.contactPhone = editForm.contactPhone;
      if (editForm.address !== selectedCustomer.address) payload.address = editForm.address;
      if (editForm.crmStatus !== selectedCustomer.crmStatus) payload.crmStatus = editForm.crmStatus;
      if (editForm.mrr !== selectedCustomer.mrr) payload.mrr = editForm.mrr;
      if (editForm.lifetimeValue !== selectedCustomer.lifetimeValue) payload.lifetimeValue = editForm.lifetimeValue;
      if (JSON.stringify(editForm.tags) !== JSON.stringify(selectedCustomer.tags)) payload.tags = editForm.tags;

      const res = await fetch('/api/superadmin/customers', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setEditMode(false);
        fetchCustomers();
        const updated = { ...selectedCustomer, ...editForm } as Customer;
        if (selectedCustomer.activities) updated.activities = selectedCustomer.activities;
        if (selectedCustomer.tasks) updated.tasks = selectedCustomer.tasks;
        setSelectedCustomer(updated);
        addToast(t('common.saved'), 'success');
      } else {
        addToast(t('errors.saveError'), 'error');
      }
    } catch {
      addToast(t('errors.saveError'), 'error');
    }
  }

  async function addNote() {
    if (!selectedCustomer || !newNote.trim()) return;
    try {
      const res = await fetch('/api/superadmin/customers', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'note', tenantId: selectedCustomer.id, content: newNote }),
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedCustomer({
          ...selectedCustomer,
          customerNotes: [data.note, ...(selectedCustomer.customerNotes || [])],
          activities: [
            { id: Date.now(), type: 'note_added', description: t('common.noteAdded'), metadata: {}, createdAt: new Date().toISOString() },
            ...(selectedCustomer.activities || []),
          ],
        });
        setNewNote(''); setAddingNote(false);
        addToast(t('common.saved'), 'success');
      }
    } catch {
      addToast(t('errors.saveError'), 'error');
    }
  }

  async function addTask() {
    if (!selectedCustomer || !newTask.title.trim()) return;
    try {
      const res = await fetch('/api/superadmin/customers', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'task', tenantId: selectedCustomer.id, ...newTask }),
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedCustomer({
          ...selectedCustomer,
          tasks: [data.task, ...(selectedCustomer.tasks || [])],
        });
        setNewTask({ title: '', description: '', dueDate: '', priority: 'medium' });
        setAddingTask(false);
        addToast(t('common.saved'), 'success');
      }
    } catch {
      addToast(t('errors.saveError'), 'error');
    }
  }

  async function completeTask(taskId: number) {
    try {
      const res = await fetch('/api/superadmin/customers', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'complete_task', taskId }),
      });
      if (res.ok) {
        setSelectedCustomer(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            tasks: prev.tasks?.map(t => t.id === taskId ? { ...t, status: 'completed' } : t) || [],
            activities: [
              { id: Date.now(), type: 'task_completed', description: 'Aufgabe erledigt', metadata: { taskId }, createdAt: new Date().toISOString() },
              ...(prev.activities || []),
            ],
          };
        });
        addToast(t('common.saved'), 'success');
      }
    } catch {
      addToast(t('errors.updateError'), 'error');
    }
  }

  async function deleteTask(taskId: number) {
    try {
      const res = await fetch(`/api/superadmin/customers?taskId=${taskId}`, { method: 'DELETE' });
      if (res.ok) {
        setSelectedCustomer(prev => {
          if (!prev) return prev;
          return { ...prev, tasks: prev.tasks?.filter(t => t.id !== taskId) || [] };
        });
        addToast(t('common.deleted'), 'success');
      }
    } catch {
      addToast(t('errors.deleteError'), 'error');
    }
  }

  function handleSort(column: string) {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    setPage(1);
  }

  function exportCSV() {
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.append('status', statusFilter);
    if (debouncedSearch) params.append('search', debouncedSearch);
    window.open(`/api/superadmin/customers/export?${params}`, '_blank');
  }

  function addTag() {
    if (!selectedCustomer || !newTag.trim()) return;
    const currentTags = Array.isArray(editForm.tags) ? editForm.tags : [];
    if (currentTags.includes(newTag.trim())) return;
    setEditForm({ ...editForm, tags: [...currentTags, newTag.trim()] });
    setNewTag('');
  }

  function removeTag(tag: string) {
    if (!selectedCustomer) return;
    const currentTags = Array.isArray(editForm.tags) ? editForm.tags : [];
    setEditForm({ ...editForm, tags: currentTags.filter(t => t !== tag) });
  }

  const totalMrr = useMemo(() => customers.reduce((sum, c) => sum + (c.mrr || 0), 0), [customers]);
  const activeCount = customers.filter(c => c.crmStatus === 'active').length;
  const prospectCount = customers.filter(c => c.crmStatus === 'prospect').length;

  const statusDistribution = useMemo(() => {
    const dist: Record<string, number> = {};
    customers.forEach(c => { dist[c.crmStatus] = (dist[c.crmStatus] || 0) + 1; });
    return Object.entries(dist).map(([name, value]) => ({ name: statusConfig[name]?.label || name, value }));
  }, [customers]);

  const mrrHistory = useMemo(() => {
    if (!selectedCustomer) return [];
    const updates = (selectedCustomer.activities || [])
      .filter(a => a.type === 'mrr_updated')
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .map(a => ({
        date: new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        mrr: (a.metadata?.to || selectedCustomer.mrr) / 100,
      }));
    if (updates.length === 0) {
      return [
        { date: 'Start', mrr: 0 },
        { date: 'Aktuell', mrr: selectedCustomer.mrr / 100 },
      ];
    }
    return updates;
  }, [selectedCustomer]);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Customer CRM</h1>
            <p className="text-gray-400">Verwalte alle Agentur- und Creator-Kunden an einem Ort.</p>
          </div>
          <button onClick={exportCSV} className="flex items-center gap-2 rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 transition-colors self-start">
            <Download className="h-4 w-4" /> CSV Export
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Gesamt', value: total, icon: Users, color: 'text-blue-400' },
            { label: 'Aktiv', value: activeCount, icon: CheckCircle, color: 'text-green-400' },
            { label: 'Prospects', value: prospectCount, icon: Clock, color: 'text-gray-400' },
            { label: 'MRR', value: `€${(totalMrr / 100).toLocaleString('en-US')}`, icon: DollarSign, color: 'text-pink-400' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
              <div className="flex items-center gap-2 mb-2">
                <s.icon className={`h-4 w-4 ${s.color}`} />
                <span className="text-sm text-gray-400">{s.label}</span>
              </div>
              <div className="text-2xl font-bold">{s.value}</div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-2 rounded-xl border border-gray-800 bg-gray-900/50 p-6">
            <h3 className="text-sm font-semibold text-gray-300 mb-4">Kunden-Status-Verteilung</h3>
            <div className="h-48 flex items-center justify-center">
              {statusDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {statusDistribution.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={darkTooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-500">Keine Daten</p>
              )}
            </div>
          </div>
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
            <h3 className="text-sm font-semibold text-gray-300 mb-4">{t('common.overview')}</h3>
            <div className="space-y-3">
              {statusDistribution.map((s, i) => (
                <div key={s.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: pieColors[i % pieColors.length] }} />
                    <span className="text-sm text-gray-400">{s.name}</span>
                  </div>
                  <span className="text-sm font-medium">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input
              type="text"
              placeholder="Name, E-Mail oder Slug suchen..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full rounded-lg border border-gray-800 bg-gray-900/50 pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-pink-500 focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="rounded-lg border border-gray-800 bg-gray-900/50 px-4 py-2.5 text-sm text-white focus:border-pink-500 focus:outline-none"
          >
            <option value="all">{t('common.allStatus')}</option>
            <option value="prospect">Prospect</option>
            <option value="active">{t('common.active')}</option>
            <option value="paused">Pausiert</option>
            <option value="churned">Churned</option>
          </select>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-900/80">
                  {[
                    { key: 'name', label: 'Kunde' },
                    { key: 'contactEmail', label: 'Kontakt' },
                    { key: 'planId', label: 'Plan' },
                    { key: 'crmStatus', label: 'Status' },
                    { key: 'mrr', label: 'MRR' },
                    { key: 'churnRisk', label: 'Churn-Risiko' },
                    { key: 'updatedAt', label: t('common.lastActivity') },
                  ].map((col) => (
                    <th
                      key={col.key}
                      className="text-left px-4 py-3 text-gray-400 font-medium cursor-pointer hover:text-white select-none"
                      onClick={() => col.key !== 'churnRisk' && handleSort(col.key)}
                    >
                      <div className="flex items-center gap-1">
                        {col.label}
                        {col.key !== 'churnRisk' && (
                          <ArrowUpDown className={`h-3 w-3 ${sortBy === col.key ? 'text-pink-400' : 'opacity-50'}`} />
                        )}
                      </div>
                    </th>
                  ))}
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="border-b border-gray-800/60">
                      <td className="px-4 py-3"><div className="flex items-center gap-3"><Skeleton className="h-8 w-8 rounded-lg" /><div className="space-y-1"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-20" /></div></div></td>
                      <td className="px-4 py-3"><Skeleton className="h-4 w-28" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-5 w-16 rounded-full" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-4 w-16" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-5 w-20 rounded-full" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>
                      <td className="px-4 py-3"><Skeleton className="h-4 w-4" /></td>
                    </tr>
                  ))
                ) : customers.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">Keine Kunden gefunden.</td></tr>
                ) : (
                  customers.map((c) => {
                    const status = statusConfig[c.crmStatus] || statusConfig.prospect;
                    const subStatus = subscriptionConfig[c.subscriptionStatus] || subscriptionConfig.active;
                    const StatusIcon = status.icon;
                    const risk = calculateChurnRisk(c);
                    return (
                      <tr
                        key={c.id}
                        className="border-b border-gray-800/60 hover:bg-gray-900/50 cursor-pointer transition-colors"
                        onClick={() => openCustomer(c)}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-pink-500/10 text-pink-400">
                              <Building2 className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="font-medium">{c.name}</div>
                              <div className="text-xs text-gray-500">{c.slug}</div>
                              {c.tags?.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {c.tags.slice(0, 3).map((tag) => (
                                    <span key={tag} className="text-[10px] bg-gray-800 text-gray-400 rounded px-1.5 py-0.5">{tag}</span>
                                  ))}
                                  {c.tags.length > 3 && <span className="text-[10px] text-gray-500">+{c.tags.length - 3}</span>}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-gray-400">{c.contactEmail || '-'}</div>
                          {c.contactPhone && <div className="text-xs text-gray-500">{c.contactPhone}</div>}
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-gray-300">{c.plan?.name || 'Kein Plan'}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${status.color}`}>
                              <StatusIcon className="h-3 w-3" />
                              {status.label}
                            </span>
                            <span className={`text-xs ${subStatus.color}`}>{subStatus.label}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-medium">
                          €{(c.mrr / 100).toLocaleString('en-US')}
                        </td>
                        <td className="px-4 py-3">
                          <ChurnRiskBadge score={risk} />
                        </td>
                        <td className="px-4 py-3 text-gray-500">
                          {new Date(c.updatedAt).toLocaleDateString('en-US')}
                        </td>
                        <td className="px-4 py-3">
                          <ChevronRight className="h-4 w-4 text-gray-600" />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
            <div className="text-sm text-gray-500">
              Seite {page} von {totalPages} ({total} Kunden)
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-2 rounded-lg border border-gray-700 text-gray-400 hover:bg-gray-800 disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-2 rounded-lg border border-gray-700 text-gray-400 hover:bg-gray-800 disabled:opacity-30"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Drawer */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSelectedCustomer(null)} />
          <div className="relative w-full sm:max-w-2xl bg-gray-950 border-l border-gray-800 overflow-y-auto max-h-screen">
            {/* Mobile swipe handle */}
            <div className="sm:hidden w-full flex justify-center pt-2 pb-1">
              <div className="w-12 h-1 rounded-full bg-gray-700" />
            </div>

            <div className="sticky top-0 bg-gray-950/95 backdrop-blur border-b border-gray-800 px-6 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-3 min-w-0">
                <h2 className="text-xl font-bold truncate">{selectedCustomer.name}</h2>
                {selectedCustomer.contactEmail && (
                  <>
                    <a href={`mailto:${selectedCustomer.contactEmail}`} className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 shrink-0" title="E-Mail senden">
                      <Mail className="h-4 w-4" />
                    </a>
                    <Link
                      href={`/superadmin?tenant=${selectedCustomer.id}`}
                      className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 shrink-0"
                      title={t('common.openInAdmin')}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!editMode ? (
                  <button onClick={() => setEditMode(true)} className="p-2 rounded-lg hover:bg-gray-800 text-gray-400">
                    <Edit3 className="h-4 w-4" />
                  </button>
                ) : (
                  <button onClick={saveCustomer} className="p-2 rounded-lg hover:bg-green-500/10 text-green-400">
                    <Save className="h-4 w-4" />
                  </button>
                )}
                <button onClick={() => setSelectedCustomer(null)} className="p-2 rounded-lg hover:bg-gray-800 text-gray-400">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {detailLoading && (
              <div className="p-6 space-y-4">
                <Skeleton className="h-6 w-48" />
                <div className="grid grid-cols-2 gap-4">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-8 w-full" />
                    </div>
                  ))}
                </div>
                <Skeleton className="h-40 w-full" />
              </div>
            )}

            {!detailLoading && (
              <div className="p-6 space-y-6">
                {/* Status & Churn Risk */}
                <div className="flex flex-wrap items-center gap-3">
                  {(Object.keys(statusConfig) as string[]).map((s) => {
                    const config = statusConfig[s];
                    const Icon = config.icon;
                    const isActive = (editMode ? editForm.crmStatus : selectedCustomer.crmStatus) === s;
                    return (
                      <button
                        key={s}
                        disabled={!editMode}
                        onClick={() => editMode && setEditForm({ ...editForm, crmStatus: s })}
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition-all ${
                          isActive ? config.color : 'text-gray-500 border-gray-700'
                        } ${editMode ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
                      >
                        <Icon className="h-3 w-3" />
                        {config.label}
                      </button>
                    );
                  })}
                  <ChurnRiskBadge score={calculateChurnRisk(selectedCustomer)} />
                </div>

                {/* Tags */}
                <div>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                    <Hash className="h-3.5 w-3.5" /> Tags
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(editMode ? (editForm.tags || []) : (selectedCustomer.tags || [])).map((tag: string) => (
                      <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-gray-800 px-3 py-1 text-xs text-gray-300">
                        {tag}
                        {editMode && (
                          <button onClick={() => removeTag(tag)} className="hover:text-red-400">
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </span>
                    ))}
                    {editMode && (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                          placeholder="+ Tag"
                          className="w-24 rounded-lg border border-gray-700 bg-gray-900 px-2 py-1 text-xs text-white placeholder-gray-500 focus:border-pink-500 focus:outline-none"
                        />
                        <button onClick={addTag} className="text-pink-400 hover:text-pink-300">
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Info Grid with validation */}
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'E-Mail', icon: Mail, key: 'contactEmail', type: 'email' },
                    { label: 'Telefon', icon: Phone, key: 'contactPhone', type: 'tel' },
                    { label: 'Adresse', icon: MapPin, key: 'address', type: 'text' },
                    { label: 'Slug', icon: Tag, key: 'slug', type: 'text' },
                  ].map((field) => {
                    const Icon = field.icon;
                    const error = formErrors[field.key];
                    return (
                      <div key={field.key}>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                          <Icon className="h-3.5 w-3.5" />
                          {field.label}
                        </div>
                        {editMode ? (
                          <>
                            <input
                              type={field.type}
                              value={(editForm as any)[field.key] || ''}
                              onChange={(e) => {
                                setEditForm({ ...editForm, [field.key]: e.target.value });
                                if (error) setFormErrors(prev => { const n = { ...prev }; delete n[field.key]; return n; });
                              }}
                              className={`w-full rounded-lg border px-3 py-2 text-sm text-white focus:outline-none ${
                                error ? 'border-red-500 bg-red-900/10' : 'border-gray-700 bg-gray-900 focus:border-pink-500'
                              }`}
                            />
                            {error && <span className="text-xs text-red-400 mt-1">{error}</span>}
                          </>
                        ) : (
                          <div className="text-sm text-gray-300">{(selectedCustomer as any)[field.key] || '-'}</div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Financials */}
                <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-pink-400" /> Finanzen
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-gray-500">MRR</div>
                      {editMode ? (
                        <>
                          <input
                            type="number"
                            step="0.01"
                            value={((editForm.mrr || 0) / 100).toFixed(2)}
                            onChange={(e) => {
                              setEditForm({ ...editForm, mrr: Math.round(parseFloat(e.target.value || '0') * 100) });
                              if (formErrors.mrr) setFormErrors(prev => { const n = { ...prev }; delete n.mrr; return n; });
                            }}
                            className={`w-full rounded-lg border px-3 py-2 text-sm text-white ${
                              formErrors.mrr ? 'border-red-500 bg-red-900/10' : 'border-gray-700 bg-gray-900'
                            }`}
                          />
                          {formErrors.mrr && <span className="text-xs text-red-400">{formErrors.mrr}</span>}
                        </>
                      ) : (
                        <div className="text-lg font-medium">€{(selectedCustomer.mrr / 100).toLocaleString('en-US')}</div>
                      )}
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Lifetime Value</div>
                      {editMode ? (
                        <>
                          <input
                            type="number"
                            step="0.01"
                            value={((editForm.lifetimeValue || 0) / 100).toFixed(2)}
                            onChange={(e) => {
                              setEditForm({ ...editForm, lifetimeValue: Math.round(parseFloat(e.target.value || '0') * 100) });
                              if (formErrors.lifetimeValue) setFormErrors(prev => { const n = { ...prev }; delete n.lifetimeValue; return n; });
                            }}
                            className={`w-full rounded-lg border px-3 py-2 text-sm text-white ${
                              formErrors.lifetimeValue ? 'border-red-500 bg-red-900/10' : 'border-gray-700 bg-gray-900'
                            }`}
                          />
                          {formErrors.lifetimeValue && <span className="text-xs text-red-400">{formErrors.lifetimeValue}</span>}
                        </>
                      ) : (
                        <div className="text-lg font-medium">€{(selectedCustomer.lifetimeValue / 100).toLocaleString('en-US')}</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* MRR History Chart */}
                {mrrHistory.length > 0 && (
                  <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-4">
                    <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-pink-400" /> MRR-Verlauf
                    </h3>
                    <div className="h-40">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={mrrHistory}>
                          <defs>
                            <linearGradient id="colorMrr" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                          <XAxis dataKey="date" stroke="#6b7280" fontSize={10} />
                          <YAxis stroke="#6b7280" fontSize={10} />
                          <Tooltip contentStyle={darkTooltipStyle} />
                          <Area type="monotone" dataKey="mrr" stroke="#ec4899" fillOpacity={1} fill="url(#colorMrr)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Subscription Info */}
                <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-blue-400" /> Abonnement
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Plan</span>
                      <span>{selectedCustomer.plan?.name || 'Kein Plan'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">{t('common.status')}</span>
                      <span className={subscriptionConfig[selectedCustomer.subscriptionStatus]?.color || 'text-gray-400'}>
                        {subscriptionConfig[selectedCustomer.subscriptionStatus]?.label || selectedCustomer.subscriptionStatus}
                      </span>
                    </div>
                    {selectedCustomer.trialEndsAt && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Testphase endet</span>
                        <span>{new Date(selectedCustomer.trialEndsAt).toLocaleDateString('en-US')}</span>
                      </div>
                    )}
                    {selectedCustomer.nextBillingAt && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">{t('common.nextBilling')}</span>
                        <span>{new Date(selectedCustomer.nextBillingAt).toLocaleDateString('en-US')}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tasks */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-400" /> Aufgaben & Erinnerungen
                    </h3>
                    <button onClick={() => setAddingTask(!addingTask)} className="text-xs text-pink-400 hover:text-pink-300 flex items-center gap-1">
                      <Plus className="h-3 w-3" /> Neue Aufgabe
                    </button>
                  </div>

                  {addingTask && (
                    <div className="space-y-2 rounded-lg border border-gray-700 bg-gray-900/30 p-3">
                      <input
                        type="text"
                        value={newTask.title}
                        onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                        placeholder="Titel..."
                        className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500"
                      />
                      <textarea
                        value={newTask.description}
                        onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                        placeholder="Beschreibung..."
                        className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500 min-h-[60px]"
                      />
                      <div className="flex gap-2">
                        <input
                          type="date"
                          value={newTask.dueDate}
                          onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                          className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white"
                        />
                        <select
                          value={newTask.priority}
                          onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                          className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white"
                        >
                          <option value="low">Niedrig</option>
                          <option value="medium">Mittel</option>
                          <option value="high">Hoch</option>
                        </select>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setAddingTask(false)} className="text-xs text-gray-400 px-3 py-1.5">{t('common.cancel')}</button>
                        <button onClick={addTask} className="text-xs bg-pink-500 text-white rounded-lg px-3 py-1.5">{t('common.save')}</button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    {(!selectedCustomer.tasks || selectedCustomer.tasks.length === 0) && !addingTask && (
                      <p className="text-sm text-gray-500 italic">Keine Aufgaben vorhanden.</p>
                    )}
                    {selectedCustomer.tasks?.map((task) => (
                      <div key={task.id} className={`rounded-lg border p-3 ${task.status === 'completed' ? 'border-green-800/50 bg-green-900/10' : 'border-gray-800 bg-gray-900/30'}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              {task.status !== 'completed' ? (
                                <button onClick={() => completeTask(task.id)} className="mt-0.5 text-gray-500 hover:text-green-400">
                                  <div className="h-4 w-4 rounded border border-gray-600 hover:border-green-400" />
                                </button>
                              ) : (
                                <CheckCircle className="h-4 w-4 text-green-400 mt-0.5" />
                              )}
                              <span className={`text-sm font-medium ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-white'}`}>
                                {task.title}
                              </span>
                            </div>
                            {task.description && <p className="text-xs text-gray-500 mt-1 ml-6">{task.description}</p>}
                            <div className="flex items-center gap-3 mt-1 ml-6">
                              {task.dueDate && (
                                <span className={`text-xs flex items-center gap-1 ${new Date(task.dueDate) < new Date() && task.status !== 'completed' ? 'text-red-400' : 'text-gray-500'}`}>
                                  <Calendar className="h-3 w-3" />
                                  {new Date(task.dueDate).toLocaleDateString('en-US')}
                                </span>
                              )}
                              <span className={`text-xs rounded px-1.5 py-0.5 ${
                                task.priority === 'high' ? 'bg-red-500/10 text-red-400' :
                                task.priority === 'medium' ? 'bg-amber-500/10 text-amber-400' :
                                'bg-gray-700 text-gray-400'
                              }`}>
                                {task.priority === 'high' ? 'Hoch' : task.priority === 'medium' ? 'Mittel' : 'Niedrig'}
                              </span>
                            </div>
                          </div>
                          <button onClick={() => deleteTask(task.id)} className="text-gray-600 hover:text-red-400 p-1">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Timeline */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                    <Activity className="h-4 w-4 text-blue-400" /> Timeline
                  </h3>
                  <div className="space-y-3">
                    {(!selectedCustomer.activities || selectedCustomer.activities.length === 0) ? (
                      <p className="text-sm text-gray-500 italic">{t('common.noActivitiesYet')}</p>
                    ) : (
                      selectedCustomer.activities.map((act) => {
                        const Icon = activityIcons[act.type] || Activity;
                        const color = activityColors[act.type] || 'text-gray-400';
                        return (
                          <div key={act.id} className="flex gap-3">
                            <div className="flex flex-col items-center">
                              <div className={`flex h-8 w-8 items-center justify-center rounded-full bg-gray-800 ${color}`}>
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="w-px flex-1 bg-gray-800 my-1" />
                            </div>
                            <div className="pb-4">
                              <p className="text-sm text-gray-300">{act.description}</p>
                              <span className="text-xs text-gray-500">
                                {new Date(act.createdAt).toLocaleDateString('en-US')} {new Date(act.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-violet-400" /> Notizen
                    </h3>
                    <button onClick={() => setAddingNote(!addingNote)} className="text-xs text-pink-400 hover:text-pink-300 flex items-center gap-1">
                      <Plus className="h-3 w-3" /> Neue Notiz
                    </button>
                  </div>

                  {addingNote && (
                    <div className="space-y-2">
                      <textarea
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder="Notiz eingeben..."
                        className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500 focus:border-pink-500 focus:outline-none min-h-[80px]"
                      />
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setAddingNote(false)} className="text-xs text-gray-400 px-3 py-1.5">{t('common.cancel')}</button>
                        <button onClick={addNote} className="text-xs bg-pink-500 text-white rounded-lg px-3 py-1.5">{t('common.save')}</button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    {(!selectedCustomer.customerNotes || selectedCustomer.customerNotes.length === 0) && !addingNote && (
                      <p className="text-sm text-gray-500 italic">Keine Notizen vorhanden.</p>
                    )}
                    {selectedCustomer.customerNotes?.map((note) => (
                      <div key={note.id} className="rounded-lg border border-gray-800 bg-gray-900/30 p-3">
                        <p className="text-sm text-gray-300 mb-2">{note.content}</p>
                        <div className="text-xs text-gray-500">{new Date(note.createdAt).toLocaleDateString('en-US')}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />
    </div>
  );
}
