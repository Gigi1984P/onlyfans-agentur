'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { useI18n } from '@/lib/i18n/provider';
import {
  Mail, Send, Inbox, FileText, LayoutTemplate, GitBranch, Settings, Plus,
  X, ChevronLeft, ChevronRight, Trash2, Edit3, Eye, Paperclip, RefreshCw,
  Clock, ArrowUpDown, Search, CheckCircle, AlertCircle, Loader2, ExternalLink,
} from 'lucide-react';

// ── Types ──
interface EmailAccount {
  id: number; name: string; fromName: string | null; fromEmail: string;
  smtpHost: string | null; smtpPort: number | null; smtpUser: string | null;
  smtpSecure: boolean | null; isDefault: boolean | null; isActive: boolean | null;
}
interface Attachment {
  url: string; name: string; size: number; contentType: string;
}
interface Email {
  id: number; threadId: string | null; direction: string; status: string;
  fromAddress: string; fromName: string | null; toAddresses: string[];
  subject: string | null; bodyText: string | null; bodyHtml: string | null;
  sentAt: string | null; receivedAt: string | null; readAt: string | null;
  labels: string[]; createdAt: string;
  attachments: { name: string; size: number | null; url: string }[] | null;
  openCount?: number;
  clickCount?: number;
}
interface Template {
  id: number; name: string; subject: string; bodyText: string | null;
  bodyHtml: string | null; category: string | null; variables: string[];
}
interface SequenceStep {
  id: number; stepNumber: number; delayHours: number; subject: string;
  bodyText: string | null; templateId: number | null; condition: string | null;
}
interface Sequence {
  id: number; name: string; description: string | null; trigger: string;
  status: string; steps: SequenceStep[];
}

// ── Default Email Templates (hardcoded, shown immediately) ──

const tabs = [
  { key: 'inbox', label: 'Posteingang', icon: Inbox },
  { key: 'sent', label: 'Gesendet', icon: Send },
  { key: 'drafts', label: 'Entwürfe', icon: FileText },
  { key: 'templates', label: 'Vorlagen', icon: LayoutTemplate },
  { key: 'sequences', label: 'Follow-ups', icon: GitBranch },
  { key: 'accounts', label: 'Konten', icon: Settings },
];

function formatDate(dateStr: string | null) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  if (isToday) return d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
}

export default function EmailPage() {
  const { t } = useI18n();
  const DEFAULT_EMAIL_TEMPLATES: Template[] = [
    {
      id: -1,
      name: t('aiAssistant.templateOnboardingName'),
      subject: t('aiAssistant.templateOnboardingSubject'),
      bodyText: `Hallo {{creatorName}},\n\nwillkommen in unserer Agency! 🎉\n\nWir freuen uns, dich an Bord zu haben. Hier ist dein Onboarding-Paket:\n\n📋 Nächste Schritte:\n1. Vertrag unterschreiben\n2. Profil-Setup vervollständigen\n3. Erste Content-Ideen besprechen\n\n📅 Erstes Meeting: {{meetingDate}}\n👤 Dein Account Manager: {{managerName}}\n\nBei Fragen erreichst du uns jederzeit.\n\nLiebe Grüße,\nDein Zylerio Team`,
      bodyHtml: null,
      category: 'onboarding',
      variables: ['creatorName', 'meetingDate', 'managerName'],
    },
    {
      id: -2,
      name: t('aiAssistant.templateContentReviewName'),
      subject: t('aiAssistant.templateContentReviewSubject'),
      bodyText: `Hallo Team,\n\nder neue Content von {{creatorName}} steht zur Freigabe bereit.\n\n📝 Details:\n- Plattform: {{platform}}\n- Typ: {{contentType}}\n- Geplant für: {{scheduledDate}}\n\nBitte bis {{deadline}} reviewen und freigeben oder mit Kommentar ablehnen.\n\nLink zum Review-Portal: {{reviewLink}}\n\nDanke!`,
      bodyHtml: null,
      category: 'workflow',
      variables: ['creatorName', 'platform', 'contentType', 'scheduledDate', 'deadline', 'reviewLink'],
    },
    {
      id: -3,
      name: t('aiAssistant.templatePayoutName'),
      subject: t('aiAssistant.templatePayoutSubject'),
      bodyText: `Hallo {{creatorName}},\n\ndeine monatliche Auszahlung wurde verarbeitet!\n\n💰 Betrag: €{{amount}}\n📅 Zeitraum: {{period}}\n🏦 Auszahlungsart: {{payoutMethod}}\n\nDie Überweisung erfolgt in 3-5 Werktagen.\n\nBei Fragen melde dich bei {{managerName}}.\n\nLiebe Grüße,\nDein Zylerio Team`,
      bodyHtml: null,
      category: 'finance',
      variables: ['creatorName', 'amount', 'period', 'payoutMethod', 'managerName'],
    },
    {
      id: -4,
      name: t('aiAssistant.templateWeeklyStatsName'),
      subject: t('aiAssistant.templateWeeklyStatsSubject'),
      bodyText: `Hey {{creatorName}},\n\nhier sind deine Zahlen der Woche:\n\n📊 Performance:\n- Neue Fans: {{newFans}}\n- Messages gesendet: {{messagesSent}}\n- Einnahmen: €{{revenue}}\n- Conversion Rate: {{conversionRate}}%\n\n🚀 Tipp: {{weeklyTip}}\n\nWeiter so! 🙌\n\nDein Zylerio Team`,
      bodyHtml: null,
      category: 'analytics',
      variables: ['creatorName', 'newFans', 'messagesSent', 'revenue', 'conversionRate', 'weeklyTip'],
    },
    {
      id: -5,
      name: t('aiAssistant.templateReminderName'),
      subject: t('aiAssistant.templateReminderSubject'),
      bodyText: `Hallo {{creatorName}},\n\nnur als freundliche Erinnerung: Morgen ist Content-Upload fällig!\n\n📅 Fällig: {{dueDate}}\n📝 Geplant: {{contentTitle}}\n📱 Plattform: {{platform}}\n\nBitte stelle sicher, dass der Content bis spätestens 22:00 Uhr im System ist.\n\nBei Fragen melde dich bei {{managerName}}.\n\nLiebe Grüße,\nDein Zylerio Team`,
      bodyHtml: null,
      category: 'reminder',
      variables: ['creatorName', 'dueDate', 'contentTitle', 'platform', 'managerName'],
    },
    {
      id: -6,
      name: t('aiAssistant.templatePartnershipName'),
      subject: t('aiAssistant.templatePartnershipSubject'),
      bodyText: `Hallo {{creatorName}},\n\nwir haben eine spannende Kooperationsanfrage für dich erhalten!\n\n🏢 Brand: {{brandName}}\n💰 Angebot: €{{offerAmount}}\n📅 Laufzeit: {{duration}}\n📝 Brief: {{campaignBrief}}\n\nInteressiert? Antworte uns einfach auf diese Mail.\n\nLiebe Grüße,\nDein Zylerio Team`,
      bodyHtml: null,
      category: 'partnership',
      variables: ['creatorName', 'brandName', 'offerAmount', 'duration', 'campaignBrief'],
    },
  ];

  function combineTemplates(dbTemplates: Template[]): Template[] {
    const dbNames = new Set(dbTemplates.map((t) => t.name));
    const filteredDefaults = DEFAULT_EMAIL_TEMPLATES.filter((t) => !dbNames.has(t.name));
    return [...filteredDefaults, ...dbTemplates];
  }

  function fillTemplate(template: Template, vars: Record<string, string>): { subject: string; body: string } {
    let subject = template.subject;
    let body = template.bodyText || '';
    for (const [key, value] of Object.entries(vars)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      subject = subject.replace(regex, value);
      body = body.replace(regex, value);
    }
    return { subject, body };
  }

  const searchParams = useSearchParams();
  const urlTo = searchParams.get('to') || '';
  const urlSubject = searchParams.get('subject') || '';
  const urlTemplate = searchParams.get('template') || '';

  const [activeTab, setActiveTab] = useState('inbox');
  const [loading, setLoading] = useState(true);
  const [emails, setEmails] = useState<Email[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [accounts, setAccounts] = useState<EmailAccount[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [sequences, setSequences] = useState<Sequence[]>([]);

  const [showComposer, setShowComposer] = useState(urlTo ? true : false);
  const [composerData, setComposerData] = useState({ to: urlTo, cc: '', bcc: '', subject: urlSubject, body: '', accountId: '', attachments: [] as Attachment[] });
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [showAccountForm, setShowAccountForm] = useState(false);
  const [accountForm, setAccountForm] = useState({ name: '', fromName: '', fromEmail: '', smtpHost: '', smtpPort: '587', smtpUser: '', smtpPassword: '', smtpSecure: false });

  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [templateForm, setTemplateForm] = useState({ name: '', subject: '', bodyText: '', category: 'general' });

  const [showSequenceForm, setShowSequenceForm] = useState(false);
  const [sequenceForm, setSequenceForm] = useState({ name: '', description: '', trigger: 'manual' });
  const [selectedSequence, setSelectedSequence] = useState<Sequence | null>(null);
  const [stepForm, setStepForm] = useState({ stepNumber: 1, delayHours: 24, subject: '', bodyText: '', condition: 'always' });

  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchEmails = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/email/inbox?label=${activeTab}&page=${page}`);
      const data = await res.json();
      setEmails(data.emails || []);
      setTotalPages(data.totalPages || 1);
    } catch { setEmails([]); }
    setLoading(false);
  }, [activeTab, page]);

  async function fetchAccounts() {
    try { const res = await fetch('/api/email/accounts'); const data = await res.json(); setAccounts(data.accounts || []); } catch { }
  }
  async function fetchTemplates() {
    try { const res = await fetch('/api/email/templates'); const data = await res.json(); setTemplates(data.templates || []); } catch { }
  }
  async function fetchSequences() {
    try { const res = await fetch('/api/email/sequences'); const data = await res.json(); setSequences(data.sequences || []); } catch { }
  }

  useEffect(() => {
    if (activeTab === 'inbox' || activeTab === 'sent' || activeTab === 'drafts') fetchEmails();
    if (activeTab === 'accounts') fetchAccounts();
    if (activeTab === 'templates') fetchTemplates();
    if (activeTab === 'sequences') fetchSequences();
  }, [activeTab, page, fetchEmails]);

  async function sendEmail() {
    if (!composerData.to || !composerData.subject) return;
    setSending(true);
    try {
      const res = await fetch('/api/email/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: composerData.to.split(',').map(s => s.trim()),
          cc: composerData.cc ? composerData.cc.split(',').map(s => s.trim()) : [],
          bcc: composerData.bcc ? composerData.bcc.split(',').map(s => s.trim()) : [],
          subject: composerData.subject,
          bodyText: composerData.body,
          accountId: composerData.accountId ? Number(composerData.accountId) : undefined,
          attachments: composerData.attachments.map(a => ({ url: a.url, name: a.name, size: a.size, contentType: a.contentType })),
        }),
      });
      if (res.ok) {
        setShowComposer(false);
        setComposerData({ to: '', cc: '', bcc: '', subject: '', body: '', accountId: '', attachments: [] });
        if (activeTab === 'sent') fetchEmails();
      }
    } catch { }
    setSending(false);
  }

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploaded: Attachment[] = [];
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch('/api/email/upload', {
          method: 'POST',
          body: formData,
        });
        if (res.ok) {
          const data = await res.json();
          uploaded.push(data);
        }
      }
      if (uploaded.length > 0) {
        setComposerData(prev => ({ ...prev, attachments: [...prev.attachments, ...uploaded] }));
      }
    } catch { }
    setUploading(false);
  }

  function removeAttachment(index: number) {
    setComposerData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  }

  async function saveAccount() {
    try {
      const res = await fetch('/api/email/accounts', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...accountForm, smtpPort: parseInt(accountForm.smtpPort) }),
      });
      if (res.ok) { setShowAccountForm(false); setAccountForm({ name: '', fromName: '', fromEmail: '', smtpHost: '', smtpPort: '587', smtpUser: '', smtpPassword: '', smtpSecure: false }); fetchAccounts(); }
    } catch { }
  }

  async function saveTemplate() {
    try {
      const res = await fetch('/api/email/templates', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(templateForm),
      });
      if (res.ok) { setShowTemplateForm(false); setTemplateForm({ name: '', subject: '', bodyText: '', category: 'general' }); fetchTemplates(); }
    } catch { }
  }

  async function saveSequence() {
    try {
      const res = await fetch('/api/email/sequences', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sequenceForm),
      });
      if (res.ok) { setShowSequenceForm(false); setSequenceForm({ name: '', description: '', trigger: 'manual' }); fetchSequences(); }
    } catch { }
  }

  async function addStep() {
    if (!selectedSequence) return;
    try {
      const res = await fetch('/api/email/sequences/steps', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sequenceId: selectedSequence.id, ...stepForm }),
      });
      if (res.ok) {
        setStepForm({ stepNumber: (selectedSequence.steps?.length || 0) + 1, delayHours: 24, subject: '', bodyText: '', condition: 'always' });
        fetchSequences();
        const updated = sequences.find(s => s.id === selectedSequence.id);
        if (updated) setSelectedSequence({ ...updated, steps: [...(updated.steps || []), { id: Date.now(), ...stepForm } as SequenceStep] });
      }
    } catch { }
  }

  async function deleteTemplate(id: number) {
    if (!confirm(t('common.deleteTemplateConfirm'))) return;
    try { await fetch(`/api/email/templates?id=${id}`, { method: 'DELETE' }); fetchTemplates(); } catch { }
  }

  async function deleteSequence(id: number) {
    if (!confirm(t('common.deleteSequenceConfirm'))) return;
    try { await fetch(`/api/email/sequences?id=${id}`, { method: 'DELETE' }); fetchSequences(); setSelectedSequence(null); } catch { }
  }

  async function deleteAccount(id: number) {
    if (!confirm(t('common.deleteAccountConfirm'))) return;
    try { await fetch(`/api/email/accounts?id=${id}`, { method: 'DELETE' }); fetchAccounts(); } catch { }
  }

  const filteredEmails = emails.filter(e =>
    (e.subject?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
    (e.fromAddress?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-950 text-white flex">
      {/* Sidebar */}
      <div className="w-64 border-r border-gray-800 bg-gray-900/50 flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <button
            onClick={() => setShowComposer(true)}
            className="w-full flex items-center justify-center gap-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg px-4 py-2.5 text-sm font-medium transition-colors"
          >
            <Plus className="h-4 w-4" /> Neue E-Mail
          </button>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => { setActiveTab(tab.key); setPage(1); setSelectedEmail(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  activeTab === tab.key ? 'bg-pink-500/10 text-pink-400' : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">{tabs.find(t => t.key === activeTab)?.label}</h1>
          {(activeTab === 'inbox' || activeTab === 'sent' || activeTab === 'drafts') && (
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Suchen..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="rounded-lg border border-gray-700 bg-gray-900 pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:border-pink-500 focus:outline-none"
                />
              </div>
              <button onClick={fetchEmails} className="p-2 rounded-lg border border-gray-700 text-gray-400 hover:bg-gray-800">
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          )}
          {activeTab === 'accounts' && (
            <button onClick={() => setShowAccountForm(true)} className="text-sm text-pink-400 hover:text-pink-300 flex items-center gap-1">
              <Plus className="h-4 w-4" /> Konto hinzufügen
            </button>
          )}
          {activeTab === 'templates' && (
            <button onClick={() => setShowTemplateForm(true)} className="text-sm text-pink-400 hover:text-pink-300 flex items-center gap-1">
              <Plus className="h-4 w-4" /> Vorlage erstellen
            </button>
          )}
          {activeTab === 'sequences' && (
            <button onClick={() => setShowSequenceForm(true)} className="text-sm text-pink-400 hover:text-pink-300 flex items-center gap-1">
              <Plus className="h-4 w-4" /> Sequenz erstellen
            </button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 p-6">
          {/* Email List */}
          {(activeTab === 'inbox' || activeTab === 'sent' || activeTab === 'drafts') && !selectedEmail && (
            <div className="rounded-xl border border-gray-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-800 bg-gray-900/80">
                      <th className="text-left px-4 py-3 text-gray-400 font-medium">Von/An</th>
                      <th className="text-left px-4 py-3 text-gray-400 font-medium">Betreff</th>
                      <th className="text-left px-4 py-3 text-gray-400 font-medium">Datum</th>
                      <th className="text-left px-4 py-3 text-gray-400 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [...Array(5)].map((_, i) => (
                        <tr key={i} className="border-b border-gray-800/60">
                          <td className="px-4 py-3"><div className="h-4 w-32 bg-gray-800 rounded animate-pulse" /></td>
                          <td className="px-4 py-3"><div className="h-4 w-48 bg-gray-800 rounded animate-pulse" /></td>
                          <td className="px-4 py-3"><div className="h-4 w-20 bg-gray-800 rounded animate-pulse" /></td>
                          <td className="px-4 py-3"><div className="h-4 w-16 bg-gray-800 rounded animate-pulse" /></td>
                        </tr>
                      ))
                    ) : filteredEmails.length === 0 ? (
                      <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">Keine E-Mails.</td></tr>
                    ) : (
                      filteredEmails.map((email) => (
                        <tr
                          key={email.id}
                          className={`border-b border-gray-800/60 hover:bg-gray-900/50 cursor-pointer transition-colors ${
                            email.direction === 'inbound' && !email.readAt ? 'bg-gray-900/30' : ''
                          }`}
                          onClick={() => setSelectedEmail(email)}
                        >
                          <td className="px-4 py-3">
                            <div className="font-medium">{email.fromName || email.fromAddress}</div>
                            <div className="text-xs text-gray-500">{email.toAddresses?.join(', ')}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className={`${email.direction === 'inbound' && !email.readAt ? 'font-semibold' : ''}`}>{email.subject || '(Kein Betreff)'}</div>
                            <div className="text-xs text-gray-500 truncate max-w-[300px]">{email.bodyText?.slice(0, 80) || ''}...</div>
                          </td>
                          <td className="px-4 py-3 text-gray-500">{formatDate(email.sentAt || email.receivedAt)}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {email.direction === 'outbound' && (
                                <span
                                  className={`h-2 w-2 rounded-full ${email.openCount ? 'bg-green-500' : 'bg-gray-600'}`}
                                  title={email.openCount ? 'Geöffnet' : 'Nicht geöffnet'}
                                />
                              )}
                              <span className={`text-xs rounded-full px-2 py-0.5 ${
                                email.status === 'sent' ? 'bg-green-500/10 text-green-400' :
                                email.status === 'draft' ? 'bg-gray-700 text-gray-400' :
                                email.status === 'failed' ? 'bg-red-500/10 text-red-400' :
                                'bg-blue-500/10 text-blue-400'
                              }`}>
                                {email.status === 'sent' ? t('common.sent') : email.status === 'draft' ? t('common.draft') : email.status === 'failed' ? t('common.failed') : t('common.received')}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {/* Pagination */}
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
                <div className="text-sm text-gray-500">Seite {page} von {totalPages}</div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="p-2 rounded-lg border border-gray-700 text-gray-400 hover:bg-gray-800 disabled:opacity-30">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-2 rounded-lg border border-gray-700 text-gray-400 hover:bg-gray-800 disabled:opacity-30">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Email Detail */}
          {selectedEmail && (
            <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-6 space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <button onClick={() => setSelectedEmail(null)} className="p-2 rounded-lg hover:bg-gray-800 text-gray-400">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <h2 className="text-lg font-bold">{selectedEmail.subject || '(Kein Betreff)'}</h2>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-gray-400 border-b border-gray-800 pb-4">
                <div><span className="text-gray-600">Von:</span> {selectedEmail.fromName || selectedEmail.fromAddress}</div>
                <div><span className="text-gray-600">An:</span> {selectedEmail.toAddresses?.join(', ')}</div>
                <div><span className="text-gray-600">Datum:</span> {new Date(selectedEmail.sentAt || selectedEmail.createdAt).toLocaleString('de-DE')}</div>
              </div>
              {selectedEmail.direction === 'outbound' && (
                <div className="flex flex-wrap items-center gap-4 text-sm border-b border-gray-800 pb-4">
                  <div className="flex items-center gap-2 text-gray-300">
                    <Eye className="h-4 w-4 text-gray-400" />
                    <span>{selectedEmail.openCount || 0} Öffnungen</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-300">
                    <ExternalLink className="h-4 w-4 text-gray-400" />
                    <span>{selectedEmail.clickCount || 0} Klicks</span>
                  </div>
                  {(selectedEmail.openCount || 0) > 0 && (
                    <span className="flex items-center gap-1 text-xs text-green-400">
                      <span className="h-2 w-2 rounded-full bg-green-500" /> Geöffnet
                    </span>
                  )}
                </div>
              )}
              {selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
                <div className="border-b border-gray-800 pb-4">
                  <div className="text-sm text-gray-400 mb-2">Anhänge:</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedEmail.attachments.map((att, idx) => (
                      <a
                        key={idx}
                        href={att.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-pink-400 hover:bg-gray-800"
                      >
                        <Paperclip className="h-4 w-4" />
                        {att.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}
              <div className="prose prose-invert max-w-none text-sm leading-relaxed whitespace-pre-wrap">
                {selectedEmail.bodyText || selectedEmail.bodyHtml || 'Kein Inhalt.'}
              </div>
              <div className="pt-4 flex gap-2">
                <button
                  onClick={() => {
                    setComposerData({
                      to: selectedEmail.fromAddress,
                      cc: '', bcc: '',
                      subject: `Re: ${selectedEmail.subject || ''}`,
                      body: '',
                      accountId: '',
                      attachments: [],
                    });
                    setShowComposer(true);
                  }}
                  className="flex items-center gap-2 rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800"
                >
                  <Mail className="h-4 w-4" /> Antworten
                </button>
              </div>
            </div>
          )}

          {/* Accounts */}
          {activeTab === 'accounts' && (
            <div className="space-y-4">
              {accounts.length === 0 && <p className="text-gray-500">Keine E-Mail-Konten eingerichtet.</p>}
              {accounts.map((acc) => (
                <div key={acc.id} className="rounded-xl border border-gray-800 bg-gray-900/30 p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-pink-500/10 flex items-center justify-center text-pink-400">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-medium">{acc.name}</div>
                      <div className="text-sm text-gray-500">{acc.fromEmail} {acc.isDefault && <span className="text-pink-400 ml-2">Standard</span>}</div>
                      <div className="text-xs text-gray-600">{acc.smtpHost}:{acc.smtpPort}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => deleteAccount(acc.id)} className="p-2 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Templates */}
          {activeTab === 'templates' && (
            <div className="space-y-6">
              {combineTemplates(templates).length === 0 && (
                <p className="text-gray-500">Keine Vorlagen.</p>
              )}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {combineTemplates(templates).map((tmpl) => (
                  <div key={tmpl.id} className={`rounded-xl border border-gray-800 bg-gray-900/30 p-4 space-y-3 ${tmpl.id < 0 ? 'border-pink-500/20' : ''}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{tmpl.name}</span>
                        {tmpl.id < 0 && (
                          <span className="text-[10px] bg-pink-500/10 text-pink-400 px-1.5 py-0.5 rounded-full">Standard</span>
                        )}
                      </div>
                      {tmpl.id > 0 && (
                        <button onClick={() => deleteTemplate(tmpl.id)} className="text-gray-500 hover:text-red-400">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <div className="text-sm text-gray-500">{tmpl.subject}</div>
                    <div className="text-xs text-gray-600 line-clamp-3">{tmpl.bodyText || tmpl.bodyHtml || 'Kein Inhalt'}</div>
                    {tmpl.variables && tmpl.variables.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {tmpl.variables.map((v) => (
                          <span key={v} className="text-[10px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">{`{{${v}}}`}</span>
                        ))}
                      </div>
                    )}
                    <button
                      onClick={() => {
                        if (tmpl.id < 0 && tmpl.variables?.length) {
                          // Für Standard-Templates: Dialog mit Variablen-Eingabe
                          const vars: Record<string, string> = {};
                          for (const v of tmpl.variables) {
                            const val = prompt(`Wert für {{${v}}}:`);
                            if (val === null) return;
                            vars[v] = val;
                          }
                          const filled = fillTemplate(tmpl, vars);
                          setComposerData({ to: '', cc: '', bcc: '', subject: filled.subject, body: filled.body, accountId: '', attachments: [] });
                        } else {
                          setComposerData({ to: '', cc: '', bcc: '', subject: tmpl.subject, body: tmpl.bodyText || '', accountId: '', attachments: [] });
                        }
                        setShowComposer(true);
                      }}
                      className="text-xs text-pink-400 hover:text-pink-300 flex items-center gap-1"
                    >
                      <Send className="h-3 w-3" /> Mit Vorlage senden
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sequences */}
          {activeTab === 'sequences' && !selectedSequence && (
            <div className="space-y-4">
              {sequences.length === 0 && <p className="text-gray-500">Keine Follow-up-Sequenzen.</p>}
              {sequences.map((seq) => (
                <div key={seq.id} className="rounded-xl border border-gray-800 bg-gray-900/30 p-4 flex items-center justify-between cursor-pointer hover:border-gray-700"
                  onClick={() => setSelectedSequence(seq)}
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                      <GitBranch className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-medium">{seq.name}</div>
                      <div className="text-sm text-gray-500">{seq.description || 'Keine Beschreibung'} · {seq.steps?.length || 0} Steps · {seq.status}</div>
                      <div className="text-xs text-gray-600">Trigger: {seq.trigger}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={(e) => { e.stopPropagation(); deleteSequence(seq.id); }} className="p-2 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400">
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <ChevronRight className="h-4 w-4 text-gray-600" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Sequence Detail */}
          {activeTab === 'sequences' && selectedSequence && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <button onClick={() => setSelectedSequence(null)} className="p-2 rounded-lg hover:bg-gray-800 text-gray-400">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div>
                  <h2 className="text-lg font-bold">{selectedSequence.name}</h2>
                  <p className="text-sm text-gray-500">{selectedSequence.description}</p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300">Steps</h3>
                {selectedSequence.steps?.map((step) => (
                  <div key={step.id} className="rounded-lg border border-gray-800 bg-gray-900/30 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Step {step.stepNumber}</span>
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock className="h-3 w-3" /> +{step.delayHours}h
                      </span>
                    </div>
                    <div className="text-sm text-gray-300 mb-1">{step.subject}</div>
                    <div className="text-xs text-gray-500 line-clamp-2">{step.bodyText || 'Kein Text'}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-gray-700 bg-gray-900/30 p-4 space-y-3">
                <h4 className="text-sm font-medium">Step hinzufügen</h4>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="number"
                    placeholder="Step #"
                    value={stepForm.stepNumber}
                    onChange={(e) => setStepForm({ ...stepForm, stepNumber: parseInt(e.target.value) || 1 })}
                    className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="number"
                    placeholder="Delay (h)"
                    value={stepForm.delayHours}
                    onChange={(e) => setStepForm({ ...stepForm, delayHours: parseInt(e.target.value) || 24 })}
                    className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white"
                  />
                  <select
                    value={stepForm.condition}
                    onChange={(e) => setStepForm({ ...stepForm, condition: e.target.value })}
                    className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white"
                  >
                    <option value="always">Immer</option>
                    <option value="if_no_reply">Wenn keine Antwort</option>
                    <option value="if_not_opened">Wenn nicht geöffnet</option>
                  </select>
                </div>
                <input
                  type="text"
                  placeholder="Betreff"
                  value={stepForm.subject}
                  onChange={(e) => setStepForm({ ...stepForm, subject: e.target.value })}
                  className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white"
                />
                <textarea
                  placeholder="Text..."
                  value={stepForm.bodyText}
                  onChange={(e) => setStepForm({ ...stepForm, bodyText: e.target.value })}
                  className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white min-h-[80px]"
                />
                <button onClick={addStep} className="bg-pink-500 hover:bg-pink-600 text-white rounded-lg px-4 py-2 text-sm">
                  Step speichern
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Composer Modal */}
      {showComposer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl bg-gray-950 border border-gray-700 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <h3 className="text-lg font-bold">Neue E-Mail</h3>
              <button onClick={() => setShowComposer(false)} className="p-2 rounded-lg hover:bg-gray-800 text-gray-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-3">
                <div>
                  <select
                    value={composerData.accountId}
                    onChange={(e) => setComposerData({ ...composerData, accountId: e.target.value })}
                    className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white"
                  >
                    <option value="">Standard-Konto</option>
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>{acc.name} ({acc.fromEmail})</option>
                    ))}
                  </select>
                </div>
                {/* Template Picker */}
                <div>
                  <select
                    value=""
                    onChange={(e) => {
                      const tmpl = combineTemplates(templates).find((t) => t.id === Number(e.target.value));
                      if (!tmpl) return;
                      if (tmpl.id < 0 && tmpl.variables?.length) {
                        const vars: Record<string, string> = {};
                        for (const v of tmpl.variables) {
                          const val = prompt(`Wert für {{${v}}}:`);
                          if (val === null) { e.target.value = ''; return; }
                          vars[v] = val;
                        }
                        const filled = fillTemplate(tmpl, vars);
                        setComposerData({ ...composerData, subject: filled.subject, body: filled.body });
                      } else {
                        setComposerData({ ...composerData, subject: tmpl.subject, body: tmpl.bodyText || '' });
                      }
                      e.target.value = '';
                    }}
                    className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white"
                  >
                    <option value="">📄 Vorlage wählen...</option>
                    {combineTemplates(templates).map((tmpl) => (
                      <option key={tmpl.id} value={tmpl.id}>{tmpl.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 w-8">An:</span>
                  <input
                    type="text"
                    value={composerData.to}
                    onChange={(e) => setComposerData({ ...composerData, to: e.target.value })}
                    placeholder="email@example.com"
                    className="flex-1 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 w-8">Cc:</span>
                  <input
                    type="text"
                    value={composerData.cc}
                    onChange={(e) => setComposerData({ ...composerData, cc: e.target.value })}
                    className="flex-1 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 w-8">Betreff:</span>
                  <input
                    type="text"
                    value={composerData.subject}
                    onChange={(e) => setComposerData({ ...composerData, subject: e.target.value })}
                    className="flex-1 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-500"
                  />
                </div>
                <textarea
                  value={composerData.body}
                  onChange={(e) => setComposerData({ ...composerData, body: e.target.value })}
                  placeholder="Nachricht..."
                  className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-3 text-sm text-white placeholder-gray-500 min-h-[200px]"
                />
                {/* File Upload Area */}
                <div className="space-y-2">
                  <label
                    className="flex items-center justify-center gap-2 w-full rounded-lg border border-dashed border-gray-700 bg-gray-900/50 px-4 py-3 text-sm text-gray-400 hover:border-pink-500 hover:text-pink-400 cursor-pointer transition-colors"
                    onDragOver={(e) => { e.preventDefault(); }}
                    onDrop={(e) => { e.preventDefault(); handleFileUpload(e.dataTransfer.files); }}
                  >
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files)}
                      multiple
                    />
                    <Paperclip className="h-4 w-4" />
                    {uploading ? t('common.uploading') : t('common.dropFiles')}
                  </label>
                  {composerData.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {composerData.attachments.map((att, idx) => (
                        <div key={idx} className="flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-900 px-3 py-1.5 text-sm text-gray-300">
                          <Paperclip className="h-3.5 w-3.5 text-gray-500" />
                          <span className="max-w-[200px] truncate">{att.name}</span>
                          <button
                            onClick={() => removeAttachment(idx)}
                            className="ml-1 p-0.5 rounded hover:bg-red-500/10 text-gray-500 hover:text-red-400"
                            title="Entfernen"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowComposer(false)} className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 text-sm hover:bg-gray-800">
                  Abbrechen
                </button>
                <button
                  onClick={sendEmail}
                  disabled={sending || !composerData.to || !composerData.subject || uploading}
                  className="px-4 py-2 rounded-lg bg-pink-500 text-white text-sm hover:bg-pink-600 disabled:opacity-50 flex items-center gap-2"
                >
                  {sending && <Loader2 className="h-4 w-4 animate-spin" />}
                  <Send className="h-4 w-4" /> Senden
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Account Form Modal */}
      {showAccountForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg bg-gray-950 border border-gray-700 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <h3 className="text-lg font-bold">E-Mail-Konto hinzufügen</h3>
              <button onClick={() => setShowAccountForm(false)} className="p-2 rounded-lg hover:bg-gray-800 text-gray-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input placeholder="Name (z.B. Support)" value={accountForm.name} onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })} className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white" />
                <input placeholder="Absender-Name" value={accountForm.fromName} onChange={(e) => setAccountForm({ ...accountForm, fromName: e.target.value })} className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white" />
              </div>
              <input placeholder="E-Mail-Adresse" value={accountForm.fromEmail} onChange={(e) => setAccountForm({ ...accountForm, fromEmail: e.target.value })} className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white" />
              <div className="grid grid-cols-2 gap-4">
                <input placeholder="SMTP-Host" value={accountForm.smtpHost} onChange={(e) => setAccountForm({ ...accountForm, smtpHost: e.target.value })} className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white" />
                <input placeholder="Port" value={accountForm.smtpPort} onChange={(e) => setAccountForm({ ...accountForm, smtpPort: e.target.value })} className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white" />
              </div>
              <input placeholder="SMTP-Benutzer" value={accountForm.smtpUser} onChange={(e) => setAccountForm({ ...accountForm, smtpUser: e.target.value })} className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white" />
              <input type="password" placeholder="SMTP-Passwort" value={accountForm.smtpPassword} onChange={(e) => setAccountForm({ ...accountForm, smtpPassword: e.target.value })} className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white" />
              <label className="flex items-center gap-2 text-sm text-gray-400">
                <input type="checkbox" checked={accountForm.smtpSecure} onChange={(e) => setAccountForm({ ...accountForm, smtpSecure: e.target.checked })} className="rounded border-gray-700" />
                SSL/TLS (Port 465)
              </label>
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowAccountForm(false)} className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 text-sm hover:bg-gray-800">Abbrechen</button>
                <button onClick={saveAccount} className="px-4 py-2 rounded-lg bg-pink-500 text-white text-sm hover:bg-pink-600">Speichern</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Template Form Modal */}
      {showTemplateForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg bg-gray-950 border border-gray-700 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <h3 className="text-lg font-bold">Vorlage erstellen</h3>
              <button onClick={() => setShowTemplateForm(false)} className="p-2 rounded-lg hover:bg-gray-800 text-gray-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <input placeholder="Name" value={templateForm.name} onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })} className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white" />
              <input placeholder="Betreff" value={templateForm.subject} onChange={(e) => setTemplateForm({ ...templateForm, subject: e.target.value })} className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white" />
              <textarea placeholder="Text..." value={templateForm.bodyText} onChange={(e) => setTemplateForm({ ...templateForm, bodyText: e.target.value })} className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white min-h-[150px]" />
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowTemplateForm(false)} className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 text-sm hover:bg-gray-800">Abbrechen</button>
                <button onClick={saveTemplate} className="px-4 py-2 rounded-lg bg-pink-500 text-white text-sm hover:bg-pink-600">Speichern</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sequence Form Modal */}
      {showSequenceForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg bg-gray-950 border border-gray-700 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <h3 className="text-lg font-bold">Sequenz erstellen</h3>
              <button onClick={() => setShowSequenceForm(false)} className="p-2 rounded-lg hover:bg-gray-800 text-gray-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <input placeholder="Name" value={sequenceForm.name} onChange={(e) => setSequenceForm({ ...sequenceForm, name: e.target.value })} className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white" />
              <textarea placeholder="Beschreibung" value={sequenceForm.description} onChange={(e) => setSequenceForm({ ...sequenceForm, description: e.target.value })} className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white" />
              <select value={sequenceForm.trigger} onChange={(e) => setSequenceForm({ ...sequenceForm, trigger: e.target.value })} className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white">
                <option value="manual">Manuell</option>
                <option value="onboarding">Onboarding</option>
                <option value="trial_ending">Testphase endet</option>
                <option value="no_reply">Keine Antwort</option>
              </select>
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowSequenceForm(false)} className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 text-sm hover:bg-gray-800">Abbrechen</button>
                <button onClick={saveSequence} className="px-4 py-2 rounded-lg bg-pink-500 text-white text-sm hover:bg-pink-600">Speichern</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
