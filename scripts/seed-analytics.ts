import 'dotenv/config';
import { db } from '../src/db';
import { analytics, tenants, creators } from '../src/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Seed-Skript für Creator Analytics Demo-Daten
 * 
 * Usage:
 *   npx tsx scripts/seed-analytics.ts
 * 
 * Erstellt für jeden existierenden Creator die letzten 90 Tage
 * Demo-Analytics-Daten (Subscribers, Earnings, Messages, NewFans).
 */

async function seedAnalytics() {
  console.log('🔍 Suche nach existierenden Tenants/Creators...');

  const allTenants = await db.select().from(tenants).limit(10);
  if (allTenants.length === 0) {
    console.log('⚠️  Keine Tenants gefunden. Bitte erstelle zuerst einen Tenant.');
    process.exit(1);
  }

  const allCreators = await db.select().from(creators).limit(50);
  if (allCreators.length === 0) {
    console.log('⚠️  Keine Creator gefunden. Bitte erstelle zuerst einen Creator.');
    process.exit(1);
  }

  console.log(`✅ Gefunden: ${allTenants.length} Tenant(s), ${allCreators.length} Creator(s)`);

  const days = 90;
  const today = new Date();

  let totalInserted = 0;

  for (const creator of allCreators) {
    // Prüfe ob der Creator zum Tenant gehört
    const tenant = allTenants.find((t) => t.id === creator.tenantId);
    if (!tenant) {
      console.log(`  ⚠️  Creator ${creator.displayName} (ID: ${creator.id}) hat keinen gültigen Tenant — überspringe.`);
      continue;
    }

    console.log(`  🎬 Generiere Daten für Creator "${creator.displayName}" (ID: ${creator.id})...`);

    // Basiswerte für diesen Creator (pseudo-zufällig aber deterministisch)
    const baseSubscribers = 500 + ((creator.id * 137) % 5000);
    const baseEarnings = 2000 + ((creator.id * 53) % 15000); // Cent
    const baseMessages = 50 + ((creator.id * 89) % 300);
    const baseNewFans = 5 + ((creator.id * 17) % 50);

    for (let i = days; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      // Simulation: Wochentage = höhere Werte, Wochenende = niedrigere Werte
      const dayOfWeek = date.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const weekendFactor = isWeekend ? 0.7 : 1.0;

      // Leichte zufällige Schwankungen
      const fluctuation = () => 0.85 + Math.random() * 0.3;

      const subscribers = Math.round(baseSubscribers * weekendFactor * fluctuation());
      const earnings = Math.round(baseEarnings * weekendFactor * fluctuation());
      const messagesSent = Math.round(baseMessages * weekendFactor * fluctuation());
      const newFans = Math.round(baseNewFans * weekendFactor * fluctuation());

      await db.insert(analytics).values({
        tenantId: creator.tenantId,
        creatorId: creator.id,
        date,
        subscribers,
        earnings,
        messagesSent,
        newFans,
      });

      totalInserted++;
    }

    console.log(`    ✅ ${days + 1} Datensätze eingefügt.`);
  }

  console.log(`\n🎉 Fertig! Insgesamt ${totalInserted} Analytics-Datensätze erstellt.`);
  process.exit(0);
}

seedAnalytics().catch((err) => {
  console.error('❌ Fehler beim Seeding:', err);
  process.exit(1);
});
