import { db } from '@/db';
import { plans } from '@/db/schema';

export async function seedPlans() {
  const existing = await db.query.plans.findMany();
  if (existing.length > 0) {
    console.log('Plans already seeded');
    return;
  }

  await db.insert(plans).values([
    {
      name: 'Starter',
      slug: 'starter',
      description: 'Für kleine Agenturen, die gerade anfangen',
      priceMonthly: 2900, // 29€
      priceYearly: 29000, // 290€ (2 Monate geschenkt)
      maxCreators: 3,
      maxUsers: 2,
      maxStorage: 10,
      features: JSON.stringify([
        'Bis zu 3 Creator',
        '2 Team-Mitglieder',
        '10 GB Speicher',
        'Content-Kalender',
        'Task-Management',
        'Chat Templates',
        'E-Mail Support',
      ]),
      sortOrder: 1,
    },
    {
      name: 'Professional',
      slug: 'professional',
      description: 'Für wachsende Agenturen mit mehreren Creator',
      priceMonthly: 7900, // 79€
      priceYearly: 79000, // 790€ (2 Monate geschenkt)
      maxCreators: 10,
      maxUsers: 5,
      maxStorage: 50,
      features: JSON.stringify([
        'Bis zu 10 Creator',
        '5 Team-Mitglieder',
        '50 GB Speicher',
        'Content-Kalender',
        'Task-Management',
        'Chat Templates',
        'Analytics Dashboard',
        'Priority Support',
      ]),
      sortOrder: 2,
    },
    {
      name: 'Enterprise',
      slug: 'enterprise',
      description: 'Für große Agenturen ohne Limits',
      priceMonthly: 19900, // 199€
      priceYearly: 199000, // 1990€ (2 Monate geschenkt)
      maxCreators: 999,
      maxUsers: 999,
      maxStorage: 500,
      features: JSON.stringify([
        'Unbegrenzte Creator',
        'Unbegrenzte Team-Mitglieder',
        '500 GB Speicher',
        'Content-Kalender',
        'Task-Management',
        'Chat Templates',
        'Analytics Dashboard',
        'API-Zugang',
        'Dedicated Account Manager',
        'SSO / SAML',
      ]),
      sortOrder: 3,
    },
  ]);

  console.log('Plans seeded successfully');
}
