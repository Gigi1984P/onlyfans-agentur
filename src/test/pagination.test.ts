import { describe, it, expect } from 'vitest';
import { getPaginationParams, createPaginatedResponse } from '../lib/pagination';

describe('getPaginationParams', () => {
  it('returns defaults with empty params', () => {
    const params = new URLSearchParams();
    const result = getPaginationParams(params);
    expect(result).toEqual({ page: 1, limit: 20 });
  });

  it('parses page and limit from params', () => {
    const params = new URLSearchParams('page=3&limit=50');
    const result = getPaginationParams(params);
    expect(result).toEqual({ page: 3, limit: 50 });
  });

  it('clamps limit to max 100', () => {
    const params = new URLSearchParams('limit=999');
    const result = getPaginationParams(params);
    expect(result.limit).toBe(100);
  });

  it('ensures page is at least 1', () => {
    const params = new URLSearchParams('page=0');
    const result = getPaginationParams(params);
    expect(result.page).toBe(1);
  });

  it('ignores invalid strings', () => {
    const params = new URLSearchParams('page=abc&limit=def');
    const result = getPaginationParams(params);
    expect(result).toEqual({ page: 1, limit: 20 });
  });
});

describe('createPaginatedResponse', () => {
  it('creates correct pagination metadata', () => {
    const data = [1, 2, 3];
    const result = createPaginatedResponse(data, 87, 2, 20);
    expect(result).toEqual({
      data: [1, 2, 3],
      pagination: {
        page: 2,
        limit: 20,
        total: 87,
        totalPages: 5,
        hasNext: true,
        hasPrev: true,
      },
    });
  });

  it('calculates totalPages correctly for exact division', () => {
    const result = createPaginatedResponse([], 100, 1, 20);
    expect(result.pagination.totalPages).toBe(5);
  });

  it('calculates totalPages correctly with remainder', () => {
    const result = createPaginatedResponse([], 87, 1, 20);
    expect(result.pagination.totalPages).toBe(5);
  });

  it('sets hasNext to false on last page', () => {
    const result = createPaginatedResponse([], 87, 5, 20);
    expect(result.pagination.hasNext).toBe(false);
  });

  it('sets hasPrev to false on first page', () => {
    const result = createPaginatedResponse([], 87, 1, 20);
    expect(result.pagination.hasPrev).toBe(false);
  });

  it('handles empty data', () => {
    const result = createPaginatedResponse([], 0, 1, 20);
    expect(result.pagination.totalPages).toBe(0);
    expect(result.pagination.hasNext).toBe(false);
    expect(result.pagination.hasPrev).toBe(false);
  });
});
