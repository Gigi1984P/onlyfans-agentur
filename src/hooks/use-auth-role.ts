'use client';

import { useState, useEffect } from 'react';

export type Role = 'saas_admin' | 'agency_admin' | 'agency_manager' | 'agency_operator';

const ROLE_HIERARCHY: Record<Role, number> = {
  saas_admin: 100,
  agency_admin: 50,
  agency_manager: 30,
  agency_operator: 10,
};

export function useAuthRole() {
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const res = await fetch('/api/me');
        if (res.ok) {
          const data = await res.json();
          setRole(data.role);
        }
      } catch (error) {
        console.error('Error fetching role:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRole();
  }, []);

  const canManage = role === 'saas_admin' || role === 'agency_admin' || role === 'agency_manager';
  const isAdmin = role === 'saas_admin' || role === 'agency_admin';
  const isSaaSAdmin = role === 'saas_admin';

  return { role, loading, canManage, isAdmin, isSaaSAdmin };
}

export function hasMinimumRole(userRole: Role, requiredRole: Role): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}
