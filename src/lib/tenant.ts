import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function getTenantId(clerkId: string): Promise<number | null> {
  const user = await db.query.users.findFirst({
    where: eq(users.clerkId, clerkId),
    with: { tenant: true },
  });
  return user?.tenantId ?? null;
}

export async function getUserByClerkId(clerkId: string) {
  return db.query.users.findFirst({
    where: eq(users.clerkId, clerkId),
    with: { tenant: true },
  });
}
