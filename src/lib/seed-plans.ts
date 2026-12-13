import { db } from '@/db';
import { plans } from '@/db/schema';

export async function seedPlans() {
  // Lösche alte Pläne und füge neue ein (für Preisänderungen)
  await db.delete(plans);

  await db.insert(plans).values([
    {
      name: 'Creator',
      slug: 'creator',
      description: 'Für Einzel-Creator, die professionell starten wollen',
      priceMonthly: 1900, // 19€
      priceYearly: 19000, // 190€ (2 Monate geschenkt)
      maxCreators: 1,
      maxUsers: 1,
      maxStorage: 5,
      features: JSON.stringify([
        '1 Creator',
        '1 User',
        '5 GB Speicher',
        'Content-Kalender',
        'Task-Management',
        'Chat Templates',
        'Basis Analytics',
        'E-Mail Support',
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
  ]);

}
