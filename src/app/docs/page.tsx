'use client';

import Link from 'next/link';
import { PublicHeader } from '@/components/landing/public-header';
import { PublicFooter } from '@/components/landing/public-footer';
import { BookOpen, Server, Shield, Database, Zap, Mail, Users, Rocket, FileText, ArrowRight } from 'lucide-react';

const docSections = [
  {
    icon: Rocket,
    title: 'Getting Started',
    description: 'Onboarding, Installation und erste Schritte mit der OnlyFans-Agentur SaaS.',
    href: '#getting-started',
  },
  {
    icon: Server,
    title: 'Architektur',
    description: 'Systemarchitektur, Tech Stack und Infrastruktur-Übersicht.',
    href: '#architecture',
  },
  {
    icon: Database,
    title: 'Datenbank',
    description: 'PostgreSQL Schema, Tabellen und Beziehungen.',
    href: '#database',
  },
  {
    icon: Zap,
    title: 'API',
    description: 'REST API Endpunkte, Authentifizierung und Rate Limiting.',
    href: '#api',
  },
  {
    icon: Shield,
    title: 'Sicherheit',
    description: 'Auth, 2FA, Audit Logs, Rate Limiting und Security Headers.',
    href: '#security',
  },
  {
    icon: Users,
    title: 'Rollen & Berechtigungen',
    description: 'User Rollen: SaaS Admin, Agency Admin, Manager, Operator.',
    href: '#roles',
  },
  {
    icon: Mail,
    title: 'E-Mail System',
    description: 'E-Mail Templates, Resend Integration und Automation.',
    href: '#email',
  },
  {
    icon: FileText,
    title: 'Deployment',
    description: 'Vercel Deployment, Environment Variables und CI/CD.',
    href: '#deployment',
  },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <PublicHeader />

      {/* Hero */}
      <section className="pt-32 pb-16 lg:pt-40 lg:pb-24">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 text-sm text-pink-400 mb-6">
            <BookOpen className="h-4 w-4" />
            Dokumentation
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-6">
            OnlyFans Agentur <span className="text-pink-500">Docs</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Alles was du wissen musst, um die Plattform optimal zu nutzen — von der ersten Einrichtung bis zur API-Integration.
          </p>
        </div>
      </section>

      {/* Doc Grid */}
      <section className="py-16 border-y border-gray-800/60">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {docSections.map((section) => (
              <div
                key={section.title}
                className="group rounded-xl border border-gray-800 bg-gray-900/50 p-6 hover:border-pink-500/30 transition-colors"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-pink-500/10 text-pink-400 mb-4">
                  <section.icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{section.title}</h3>
                <p className="text-sm text-gray-400 mb-4">{section.description}</p>
                <span className="inline-flex items-center gap-1 text-sm text-pink-400 group-hover:underline">
                  Mehr erfahren <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Getting Started Detail */}
      <section id="getting-started" className="py-16">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-2xl font-bold mb-6">Getting Started</h2>
          <div className="space-y-6 text-gray-300">
            <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-6">
              <h3 className="font-semibold text-white mb-2">1. Account erstellen</h3>
              <p className="text-sm text-gray-400">
                Registriere dich unter <Link href="/sign-up" className="text-pink-400 hover:underline">/sign-up</Link>. 
                Nach der Verifizierung kannst du deine Agentur anlegen.
              </p>
            </div>
            <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-6">
              <h3 className="font-semibold text-white mb-2">2. Agentur einrichten</h3>
              <p className="text-sm text-gray-400">
                Folge dem Onboarding-Wizard: Agenturname, Branding und erste Creator anlegen.
              </p>
            </div>
            <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-6">
              <h3 className="font-semibold text-white mb-2">3. Team einladen</h3>
              <p className="text-sm text-gray-400">
                Lade Manager und Chat-Operatoren per E-Mail ein. Jeder bekommt automatisch die richtigen Berechtigungen.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Detail */}
      <section id="architecture" className="py-16 border-y border-gray-800/60">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-2xl font-bold mb-6">Architektur</h2>
          <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-6 mb-6">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-gray-800">
                <tr><td className="py-2 text-gray-400">Framework</td><td className="py-2 text-right font-medium">Next.js 16 (App Router)</td></tr>
                <tr><td className="py-2 text-gray-400">Datenbank</td><td className="py-2 text-right font-medium">PostgreSQL</td></tr>
                <tr><td className="py-2 text-gray-400">ORM</td><td className="py-2 text-right font-medium">Drizzle</td></tr>
                <tr><td className="py-2 text-gray-400">Auth</td><td className="py-2 text-right font-medium">Clerk</td></tr>
                <tr><td className="py-2 text-gray-400">Payments</td><td className="py-2 text-right font-medium">Revolut Merchant API</td></tr>
                <tr><td className="py-2 text-gray-400">Storage</td><td className="py-2 text-right font-medium">Supabase Storage</td></tr>
                <tr><td className="py-2 text-gray-400">Hosting</td><td className="py-2 text-right font-medium">Vercel</td></tr>
                <tr><td className="py-2 text-gray-400">E-Mail</td><td className="py-2 text-right font-medium">Resend</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Roles Detail */}
      <section id="roles" className="py-16">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-2xl font-bold mb-6">Rollen & Berechtigungen</h2>
          <div className="space-y-4">
            {[
              { role: 'SaaS Admin', desc: 'Vollzugriff auf alle Tenants, Billing und Plattform-Einstellungen.' },
              { role: 'Agency Admin', desc: 'Eigener Tenant, kann Manager und Operatoren einladen, alle Daten sehen.' },
              { role: 'Manager', desc: 'Content freigeben, Creator verwalten, Payouts genehmigen.' },
              { role: 'Operator', desc: 'Chat-Templates nutzen, Content erstellen, Tasks abhaken.' },
            ].map((r) => (
              <div key={r.role} className="rounded-lg border border-gray-800 bg-gray-900/50 p-4 flex items-start gap-4">
                <div className="h-8 w-8 rounded-full bg-pink-500/10 text-pink-400 flex items-center justify-center text-xs font-bold shrink-0">
                  {r.role.charAt(0)}
                </div>
                <div>
                  <div className="font-medium text-white">{r.role}</div>
                  <div className="text-sm text-gray-400">{r.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Detail */}
      <section id="security" className="py-16 border-y border-gray-800/60">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-2xl font-bold mb-6">Sicherheit</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              'Clerk Auth mit MFA/2FA',
              'Rate Limiting (Upstash Redis)',
              'Audit Logs für alle Aktionen',
              'AES-256-GCM Verschlüsselung',
              'Security Headers (CSP, HSTS)',
              'Tenant-Isolation via RLS',
            ].map((item) => (
              <div key={item} className="rounded-lg border border-gray-800 bg-gray-900/50 px-4 py-3 text-sm flex items-center gap-2">
                <Shield className="h-4 w-4 text-green-400 shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* API Detail */}
      <section id="api" className="py-16">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-2xl font-bold mb-6">API</h2>
          <p className="text-gray-400 mb-6">
            Die REST API ist unter <code className="text-pink-400 bg-gray-900 px-1.5 py-0.5 rounded text-sm">/api/</code> erreichbar. 
            Alle Endpunkte außerhalb der Public Routes erfordern Clerk-Authentifizierung.
          </p>
          <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-6">
            <h3 className="font-semibold text-white mb-3">Wichtige Endpunkte</h3>
            <div className="space-y-2 text-sm font-mono">
              <div className="flex justify-between"><span className="text-green-400">GET</span><span className="text-gray-300">/api/dashboard</span></div>
              <div className="flex justify-between"><span className="text-green-400">GET</span><span className="text-gray-300">/api/creators</span></div>
              <div className="flex justify-between"><span className="text-blue-400">POST</span><span className="text-gray-300">/api/creators</span></div>
              <div className="flex justify-between"><span className="text-green-400">GET</span><span className="text-gray-300">/api/tasks</span></div>
              <div className="flex justify-between"><span className="text-blue-400">POST</span><span className="text-gray-300">/api/tasks</span></div>
              <div className="flex justify-between"><span className="text-green-400">GET</span><span className="text-gray-300">/api/calendar</span></div>
              <div className="flex justify-between"><span className="text-green-400">GET</span><span className="text-gray-300">/api/quota</span></div>
              <div className="flex justify-between"><span className="text-green-400">GET</span><span className="text-gray-300">/api/audit-logs</span></div>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Vollständige OpenAPI 3.0 Spec: <code className="text-gray-400">docs/openapi.yaml</code> im Repository.
          </p>
        </div>
      </section>

      {/* Contact */}
      <section className="py-16 border-t border-gray-800/60">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-2xl font-bold mb-4">Hilfe nötig?</h2>
          <p className="text-gray-400 mb-6">
            Bei Fragen oder Problemen melde dich bei unserem Support-Team.
          </p>
          <Link
            href="/demo"
            className="inline-flex items-center gap-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-medium px-6 py-3 transition-colors"
          >
            Demo buchen <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
