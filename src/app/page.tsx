import Link from 'next/link';
import { ArrowRight, Calendar, Users, MessageSquare, Shield } from 'lucide-react';
import { PricingSection } from '@/components/pricing-section';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-950">
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="text-xl font-bold text-pink-500">OnlyFans Agentur SaaS</div>
        <div className="flex gap-4">
          <Link href="/sign-in" className="text-gray-400 hover:text-white px-4 py-2">
            Anmelden
          </Link>
          <Link href="/sign-up" className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg">
            Kostenlos testen
          </Link>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl font-bold mb-6">
          Verwalte deine OnlyFans-Agency
          <br />
          <span className="text-pink-500">effizient &amp; skalierbar</span>
        </h1>
        
        <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
          Die komplette SaaS-Lösung für OnlyFans-Agenturen. Content-Planung, Chat-Management &amp; Team-Koordination in einer Plattform.
        </p>

        <div className="flex gap-4 justify-center mb-20">
          <Link 
            href="/sign-up" 
            className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-4 rounded-lg text-lg font-medium flex items-center gap-2"
          >
            14 Tage kostenlos testen
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard 
            icon={Calendar} 
            title="Content Kalender" 
            description="Plane Posts für alle Creator im Überblick"
          />
          <FeatureCard 
            icon={Users} 
            title="Team-Management" 
            description="Weise Aufgaben an Chat-Operator zu"
          />
          <FeatureCard 
            icon={MessageSquare} 
            title="Chat Templates" 
            description="Wiederverwendbare Nachrichten-Vorlagen"
          />
          <FeatureCard 
            icon={Shield} 
            title="Multitenancy" 
            description="Jede Agentur sieht nur ihre Daten"
          />
        </div>
      </div>

      <PricingSection />

      <footer className="border-t border-gray-800 py-8 text-center text-gray-500 text-sm">
        <p>© 2026 OnlyFans Agentur SaaS. Alle Rechte vorbehalten.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 text-left">
      <Icon className="w-10 h-10 text-pink-500 mb-4" />
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}
