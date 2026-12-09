import { db } from '@/db';
import { chatSessions } from '@/db/schema';
import { sql } from 'drizzle-orm';

async function seedOperatorStats() {
  console.log('Seeding chat session data for operator performance...');

  // Lösche bestehende Demo-Sessions
  await db.execute(sql`DELETE FROM chat_sessions WHERE fan_identifier LIKE 'demo_%'`);

  const operators = [1, 2, 3]; // Annahme: IDs 1,2,3 existieren
  const creators = [1, 2, 3, 4]; // Annahme: IDs 1-4 existieren

  const sessions = [];

  for (let i = 0; i < 100; i++) {
    const operatorId = operators[Math.floor(Math.random() * operators.length)];
    const creatorId = creators[Math.floor(Math.random() * creators.length)];
    const daysAgo = Math.floor(Math.random() * 30);
    const hoursAgo = Math.floor(Math.random() * 24);
    const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000 - hoursAgo * 60 * 60 * 1000);
    const messagesCount = Math.floor(Math.random() * 50) + 5;
    const revenueGenerated = Math.random() > 0.7 ? Math.floor(Math.random() * 5000) + 500 : 0; // 30% Conversion
    const status = revenueGenerated > 0 ? 'converted' : Math.random() > 0.5 ? 'closed' : 'active';
    const avgResponseTime = Math.floor(Math.random() * 300) + 30; // 30s - 5min

    sessions.push({
      tenantId: 1, // Annahme: Tenant 1 existiert
      creatorId,
      operatorId,
      fanIdentifier: `demo_fan_${i + 1}`,
      status,
      messagesCount,
      revenueGenerated,
      avgResponseTime,
      createdAt,
      startedAt: createdAt,
    });
  }

  if (sessions.length > 0) {
    await db.insert(chatSessions).values(sessions);
    console.log(`Created ${sessions.length} demo chat sessions.`);
  }

  console.log('Done!');
  process.exit(0);
}

seedOperatorStats().catch((err) => {
  console.error(err);
  process.exit(1);
});
