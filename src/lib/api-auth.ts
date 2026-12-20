import { NextRequest } from 'next/server';
import { db } from '@/db';
import { apiKeys } from '@/db/schema';
import { eq } from 'drizzle-orm';

export interface ApiAuthResult {
  valid: boolean;
  tenantId?: number;
  permissions?: string[];
  error?: string;
}

/**
 * Validiert einen Bearer Token aus dem Authorization Header.
 * Format: Authorization: Bearer <api-key>
 */
export async function validateApiKey(req: NextRequest): Promise<ApiAuthResult> {
  const auth = req.headers.get('authorization');
  if (!auth || !auth.startsWith('Bearer ')) {
    return { valid: false, error: 'Missing or invalid Authorization header. Use: Bearer <token>' };
  }

  const token = auth.slice(7).trim();
  if (!token) {
    return { valid: false, error: 'Empty token' };
  }

  const [keyRecord] = await db.select().from(apiKeys).where(eq(apiKeys.key, token)).limit(1);

  if (!keyRecord) {
    return { valid: false, error: 'Invalid API key' };
  }

  if (!keyRecord.isActive) {
    return { valid: false, error: 'API key is deactivated' };
  }

  if (keyRecord.expiresAt && new Date(keyRecord.expiresAt) < new Date()) {
    return { valid: false, error: 'API key expired' };
  }

  // Update lastUsedAt
  await db.update(apiKeys)
    .set({ lastUsedAt: new Date() })
    .where(eq(apiKeys.id, keyRecord.id));

  return {
    valid: true,
    tenantId: keyRecord.tenantId,
    permissions: (keyRecord.permissions as string[]) || [],
  };
}

/**
 * Prüft ob eine Permission in der Liste enthalten ist.
 * Supports Wildcards: 'full:read' erlaubt alles mit ':read'
 */
export function hasPermission(permissions: string[], required: string): boolean {
  if (permissions.includes('full:read')) return true;
  if (permissions.includes('full:write')) return true;
  if (permissions.includes(required)) return true;

  // Wildcard check: 'creators:read' matches 'creators:*'
  const [resource] = required.split(':');
  if (permissions.includes(`${resource}:*`)) return true;
  if (permissions.includes('*:*')) return true;

  return false;
}
