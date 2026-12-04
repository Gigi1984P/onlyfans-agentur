import { describe, it, expect, vi } from 'vitest';

// Mock DB before importing auth
vi.mock('../db', () => ({
  db: {
    query: {
      users: { findFirst: vi.fn() },
      tenants: { findFirst: vi.fn() },
    },
    select: vi.fn(() => ({ from: vi.fn(() => ({ where: vi.fn() })) })),
    insert: vi.fn(() => ({ values: vi.fn(() => ({ returning: vi.fn(() => []) })) })),
    update: vi.fn(() => ({ set: vi.fn(() => ({ where: vi.fn(() => ({ returning: vi.fn(() => []) })) })) })),
    delete: vi.fn(() => ({ where: vi.fn() })),
  },
}));

vi.mock('@clerk/nextjs/server', () => ({
  auth: vi.fn(() => Promise.resolve({ userId: null })),
}));

import { hasMinimumRole, ROLE_HIERARCHY, type Role } from '../lib/auth';

describe('hasMinimumRole', () => {
  it('allows saas_admin to access all roles', () => {
    expect(hasMinimumRole('saas_admin', 'saas_admin')).toBe(true);
    expect(hasMinimumRole('saas_admin', 'agency_admin')).toBe(true);
    expect(hasMinimumRole('saas_admin', 'agency_manager')).toBe(true);
    expect(hasMinimumRole('saas_admin', 'agency_operator')).toBe(true);
  });

  it('allows agency_admin to access agency_admin and below', () => {
    expect(hasMinimumRole('agency_admin', 'saas_admin')).toBe(false);
    expect(hasMinimumRole('agency_admin', 'agency_admin')).toBe(true);
    expect(hasMinimumRole('agency_admin', 'agency_manager')).toBe(true);
    expect(hasMinimumRole('agency_admin', 'agency_operator')).toBe(true);
  });

  it('allows agency_manager to access agency_manager and below', () => {
    expect(hasMinimumRole('agency_manager', 'saas_admin')).toBe(false);
    expect(hasMinimumRole('agency_manager', 'agency_admin')).toBe(false);
    expect(hasMinimumRole('agency_manager', 'agency_manager')).toBe(true);
    expect(hasMinimumRole('agency_manager', 'agency_operator')).toBe(true);
  });

  it('allows agency_operator only operator access', () => {
    expect(hasMinimumRole('agency_operator', 'saas_admin')).toBe(false);
    expect(hasMinimumRole('agency_operator', 'agency_admin')).toBe(false);
    expect(hasMinimumRole('agency_operator', 'agency_manager')).toBe(false);
    expect(hasMinimumRole('agency_operator', 'agency_operator')).toBe(true);
  });
});

describe('ROLE_HIERARCHY', () => {
  it('has correct values', () => {
    expect(ROLE_HIERARCHY).toEqual({
      saas_admin: 100,
      agency_admin: 50,
      agency_manager: 30,
      agency_operator: 10,
    });
  });
});
