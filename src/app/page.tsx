import { db } from '@/db';
import { systemSettings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { currentUser } from '@clerk/nextjs/server';
import LandingClient from './_landing-client';
import MaintenancePage from './maintenance/page';

export default async function HomePage() {
  // Maintenance-Status aus DB laden
  const row = await db.query.systemSettings.findFirst({
    where: eq(systemSettings.key, 'maintenance_mode'),
  });

  const maintenanceMode = row?.value === 'true';

  // Wenn Wartungsmodus aktiv, prüfen ob User Superadmin ist
  if (maintenanceMode) {
    const user = await currentUser();
    const isSuperAdmin = user?.publicMetadata?.role === 'saas_admin';

    // Nur Superadmin sieht die normale Landingpage
    if (!isSuperAdmin) {
      return <MaintenancePage />;
    }
  }

  // Normale Landingpage oder Superadmin im Wartungsmodus
  return <LandingClient />;
}
