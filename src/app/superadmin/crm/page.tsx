'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search, Filter, Building2, User, Mail, Phone, MapPin,
  DollarSign, Calendar, Tag, MessageSquare, Plus, X,
  ChevronRight, TrendingUp, Users, Clock, Edit3, Save,
  AlertCircle, CheckCircle, PauseCircle, XCircle,
} from 'lucide-react';

interface Plan {
  id: number;
  name: string;
  slug: string;
  priceMonthly: number | null;
}

interface CustomerNote {
  id: number;
  content: string;
  createdBy: string | null;
  createdAt: string;
}

interface Customer {
  id: number;
  name: string;
  slug: string;
  contactEmail: string | null;
  contactPhone: string | null;
  address: string | null;
  crmStatus: string;
  subscriptionStatus: string;
  mrr: number;
  lifetimeValue: number;
  tags: string[];
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  trialEndsAt: string | null;
  nextBillingAt: string | null;
  plan: Plan | null;
  customerNotes: CustomerNote[];
}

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
  cancelled: { label: 'Gekündigt', color: 'text-red-400' },
};

export default function CRMPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Customer>>({});
  const [newNote, setNewNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, [statusFilter, search]);

  async function fetchCustomers() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (search) params.append('search', search);
      const res = await fetch(`/api/superadmin/customers?${params}`);
      const data = await res.json();
      setCustomers(data.customers || []);
    } catch (err) {
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }

  function openCustomer(c: Customer) {
    setSelectedCustomer(c);
    setEditForm(c);
    setEditMode(false);
  }

  async function saveCustomer() {
    if (!selectedCustomer) return;
    try {
      const res = await fetch('/api/superadmin/customers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedCustomer.id, ...editForm }),
      });
      if (res.ok) {
        setEditMode(false);
        fetchCustomers();
        setSelectedCustomer({ ...selectedCustomer, ...editForm } as Customer);
      }
    } catch (err) {
      alert('Speichern fehlgeschlagen');
    }
  }

  async function addNote() {
    if (!selectedCustomer || !newNote.trim()) return;
    try {
      const res = await fetch('/api/superadmin/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId: selectedCustomer.id, content: newNote }),
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedCustomer({
          ...selectedCustomer,
          customerNotes: [data.note, ...selectedCustomer.customerNotes],
        });
        setNewNote('');
        setAddingNote(false);
      }
    } catch (err) {
      alert('Notiz konnte nicht erstellt werden');
    }
  }

  const totalMrr = customers.reduce((sum, c) => sum + (c.mrr || 0), 0);
  const activeCount = customers.filter(c => c.crmStatus === 'active').length;
  const prospectCount = customers.filter(c => c.crmStatus === 'prospect').length;
  const churnedCount = customers.filter(c => c.crmStatus === 'churned').length;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Customer CRM</h1>
          <p className="text-gray-400">Verwalte alle Agentur- und Creator-Kunden an einem Ort.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Gesamt', value: customers.length, icon: Users, color: 'text-blue-400' },
            { label: 'Aktiv', value: activeCount, icon: CheckCircle, color: 'text-green-400' },
            { label: 'Prospects', value: prospectCount, icon: Clock, color: 'text-gray-400' },
            { label: 'MRR', value: `€${(totalMrr / 100).toLocaleString('de-DE')}`, icon: DollarSign, color: 'text-pink-400' },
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

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input
              type="text"
              placeholder="Name, E-Mail oder Slug suchen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-800 bg-gray-900/50 pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-pink-500 focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-800 bg-gray-900/50 px-4 py-2.5 text-sm text-white focus:border-pink-500 focus:outline-none"
          >
            <option value="all">Alle Status</option>
            <option value="prospect">Prospect</option>
            <option value="active">Aktiv</option>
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
                  {['Kunde', 'Kontakt', 'Plan', 'Status', 'MRR', 'Letzte Aktivität', ''].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-gray-400 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-gray-500">Lädt...</td>
                  </tr>
                ) : customers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-gray-500">Keine Kunden gefunden.</td>
                  </tr>
                ) : (
                  customers.map((c) => {
                    const status = statusConfig[c.crmStatus] || statusConfig.prospect;
                    const subStatus = subscriptionConfig[c.subscriptionStatus] || subscriptionConfig.active;
                    const StatusIcon = status.icon;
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
                          €{(c.mrr / 100).toLocaleString('de-DE')}
                        </td>
                        <td className="px-4 py-3 text-gray-500">
                          {new Date(c.updatedAt).toLocaleDateString('de-DE')}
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
        </div>
      </div>

      {/* Detail Drawer */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSelectedCustomer(null)} />
          <div className="relative w-full max-w-lg bg-gray-950 border-l border-gray-800 overflow-y-auto">
            <div className="sticky top-0 bg-gray-950/95 backdrop-blur border-b border-gray-800 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">{selectedCustomer.name}</h2>
              <div className="flex items-center gap-2">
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

            <div className="p-6 space-y-6">
              {/* Status */}
              <div className="flex flex-wrap gap-2">
                {(Object.keys(statusConfig) as string[]).map((s) => {
                  const config = statusConfig[s];
                  const Icon = config.icon;
                  const isActive = selectedCustomer.crmStatus === s;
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
              </div>

              {/* Info Grid */}
              <div className="space-y-4">
                {[
                  { label: 'E-Mail', icon: Mail, key: 'contactEmail', type: 'email' },
                  { label: 'Telefon', icon: Phone, key: 'contactPhone', type: 'tel' },
                  { label: 'Adresse', icon: MapPin, key: 'address', type: 'text' },
                  { label: 'Slug', icon: Tag, key: 'slug', type: 'text' },
                ].map((field) => {
                  const Icon = field.icon;
                  return (
                    <div key={field.key}>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                        <Icon className="h-3.5 w-3.5" />
                        {field.label}
                      </div>
                      {editMode ? (
                        <input
                          type={field.type}
                          value={(editForm as any)[field.key] || ''}
                          onChange={(e) => setEditForm({ ...editForm, [field.key]: e.target.value })}
                          className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:border-pink-500 focus:outline-none"
                        />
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
                  <DollarSign className="h-4 w-4 text-pink-400" />
                  Finanzen
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-gray-500">MRR</div>
                    {editMode ? (
                      <input
                        type="number"
                        value={(editForm.mrr || 0) / 100}
                        onChange={(e) => setEditForm({ ...editForm, mrr: Math.round(parseFloat(e.target.value) * 100) })}
                        className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white"
                      />
                    ) : (
                      <div className="text-lg font-medium">€{(selectedCustomer.mrr / 100).toLocaleString('de-DE')}</div>
                    )}
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Lifetime Value</div>
                    {editMode ? (
                      <input
                        type="number"
                        value={(editForm.lifetimeValue || 0) / 100}
                        onChange={(e) => setEditForm({ ...editForm, lifetimeValue: Math.round(parseFloat(e.target.value) * 100) })}
                        className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white"
                      />
                    ) : (
                      <div className="text-lg font-medium">€{(selectedCustomer.lifetimeValue / 100).toLocaleString('de-DE')}</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Subscription Info */}
              <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-4 space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-blue-400" />
                  Abonnement
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Plan</span>
                    <span>{selectedCustomer.plan?.name || 'Kein Plan'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Status</span>
                    <span className={subscriptionConfig[selectedCustomer.subscriptionStatus]?.color || 'text-gray-400'}>
                      {subscriptionConfig[selectedCustomer.subscriptionStatus]?.label || selectedCustomer.subscriptionStatus}
                    </span>
                  </div>
                  {selectedCustomer.trialEndsAt && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Testphase endet</span>
                      <span>{new Date(selectedCustomer.trialEndsAt).toLocaleDateString('de-DE')}</span>
                    </div>
                  )}
                  {selectedCustomer.nextBillingAt && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Nächste Abrechnung</span>
                      <span>{new Date(selectedCustomer.nextBillingAt).toLocaleDateString('de-DE')}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-violet-400" />
                    Notizen
                  </h3>
                  <button
                    onClick={() => setAddingNote(!addingNote)}
                    className="text-xs text-pink-400 hover:text-pink-300 flex items-center gap-1"
                  >
                    <Plus className="h-3 w-3" />
                    Neue Notiz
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
                      <button onClick={() => setAddingNote(false)} className="text-xs text-gray-400 px-3 py-1.5">Abbrechen</button>
                      <button onClick={addNote} className="text-xs bg-pink-500 text-white rounded-lg px-3 py-1.5">Speichern</button>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {selectedCustomer.customerNotes?.length === 0 && !addingNote && (
                    <p className="text-sm text-gray-500 italic">Keine Notizen vorhanden.</p>
                  )}
                  {selectedCustomer.customerNotes?.map((note) => (
                    <div key={note.id} className="rounded-lg border border-gray-800 bg-gray-900/30 p-3">
                      <p className="text-sm text-gray-300 mb-2">{note.content}</p>
                      <div className="text-xs text-gray-500">
                        {new Date(note.createdAt).toLocaleDateString('de-DE')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
