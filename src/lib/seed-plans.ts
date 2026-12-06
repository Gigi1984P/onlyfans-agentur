import { db } from '@/db';
import { plans } from '@/db/schema';

export async function seedPlans() {
  // Lösche alte Pläne und füge neue ein (für Preisänderungen)
  await db.delete(plans);

  await db.insert(plans).values([
    {
      name: 'Solo',
      slug: 'solo',
      description: 'Für Einzel-Creator, die gerade anfangen',
      priceMonthly: 0,
      priceYearly: 0,
      maxCreators: 1,
      maxUsers: 1,
      maxStorage: 5,
      features: JSON.stringify([
        '1 Creator',
        '1 User',
        '5 GB Speicher',
        'Content-Kalender',
        'Task-Management',
        'Basis Analytics',
      ]),
      sortOrder: 1,
    },
    {
      name: 'Growth',
      slug: 'growth',
      description: 'Für kleine Agenturen mit mehreren Creator',
      priceMonthly: 4900, // 49€
      priceYearly: 49000, // 490€ (2 Monate geschenkt)
      maxCreators: 5,
      maxUsers: 3,
      maxStorage: 25,
      features: JSON.stringify([
        '5 Creator',
        '3 Team-Mitglieder',
        '25 GB Speicher',
        'Content-Kalender',
        'Task-Management',
        'Chat Templates',
        'Daten-Export',
        'E-Mail Support',
      ]),
      sortOrder: 2,
    },
    {
      name: 'Agency',
      slug: 'agency',
      description: 'Für wachsende Agenturen mit bis zu 15 Creator',
      priceMonthly: 9900, // 99€
      priceYearly: 99000, // 990€ (2 Monate geschenkt)
      maxCreators: 15,
      maxUsers: 10,
      maxStorage: 100,
      features: JSON.stringify([
        '15 Creator',
        '10 Team-Mitglieder',
        '100 GB Speicher',
        'Content-Kalender',
        'Task-Management',
        'Chat Templates',
        'Analytics Dashboard',
        'API-Zugang',
        'Priority Support',
      ]),
      sortOrder: 3,
    },
    {
      name: 'Enterprise',
      slug: 'enterprise',
      description: 'Für große Agenturen ohne Limits',
      priceMonthly: 29900, // 299€
      priceYearly: 299000, // 2990€ (2 Monate geschenkt)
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
        'White-Label Option',
        'Dedicated Account Manager',
        'SSO / SAML',
      ]),
      sortOrder: 4,
    },
  ]);

  console.log('Plans re-seeded with new pricing structure');
}
