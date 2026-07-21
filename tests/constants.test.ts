import { describe, it, expect } from 'vitest';
import {
  BACKEND_OPTIONS,
  DATABASE_OPTIONS,
  FRONTEND_OPTIONS,
  TESTING_OPTIONS,
  getORMOptions,
  getUILibraryOptions,
  getStateManagementOptions,
  getValidationOptions,
} from '../src/utils/constants';

describe('option lists', () => {
  it('every static option list has exactly one default', () => {
    for (const list of [BACKEND_OPTIONS, DATABASE_OPTIONS, FRONTEND_OPTIONS, TESTING_OPTIONS]) {
      expect(list.filter((o) => o.default)).toHaveLength(1);
    }
  });

  it('express is the default backend', () => {
    expect(BACKEND_OPTIONS.find((o) => o.default)?.value).toBe('express');
  });
});

describe('getORMOptions', () => {
  it('offers the SQL ORM set for SQL databases, defaulting to prisma', () => {
    const opts = getORMOptions('postgresql');
    const values = opts.map((o) => o.value);
    expect(values).toEqual(['prisma', 'sequelize', 'typeorm', 'drizzle', 'knex']);
    expect(opts.find((o) => o.default)?.value).toBe('prisma');
  });

  it('offers mongoose (default) + prisma for mongodb', () => {
    const opts = getORMOptions('mongodb');
    expect(opts.map((o) => o.value)).toEqual(['mongoose', 'prisma']);
    expect(opts.find((o) => o.default)?.value).toBe('mongoose');
  });

  it('offers a dedicated ORM for firestore and dynamodb', () => {
    expect(getORMOptions('firestore').map((o) => o.value)).toEqual(['fireorm']);
    expect(getORMOptions('dynamodb').map((o) => o.value)).toEqual(['dynamoose']);
  });

  it('returns at least one option for every database', () => {
    for (const db of DATABASE_OPTIONS.map((o) => o.value)) {
      expect(getORMOptions(db).length).toBeGreaterThan(0);
    }
  });
});

describe('getUILibraryOptions', () => {
  it('gives React shadcn + tailwind', () => {
    const values = getUILibraryOptions('react').map((o) => o.value);
    expect(values).toContain('shadcn');
    expect(values).toContain('tailwind');
  });

  it('gives Vue vuetify and not shadcn', () => {
    const values = getUILibraryOptions('vue3').map((o) => o.value);
    expect(values).toContain('vuetify');
    expect(values).not.toContain('shadcn');
  });
});

describe('getStateManagementOptions', () => {
  it('gives Zustand default for React', () => {
    expect(getStateManagementOptions('react').find((o) => o.default)?.value).toBe('zustand');
  });

  it('gives Pinia default for Vue', () => {
    expect(getStateManagementOptions('vue3').find((o) => o.default)?.value).toBe('pinia');
  });
});

describe('getValidationOptions', () => {
  it('forces class-validator for NestJS', () => {
    const opts = getValidationOptions('nestjs');
    expect(opts.map((o) => o.value)).toEqual(['class-validator']);
  });

  it('defaults to zod for Express', () => {
    expect(getValidationOptions('express').find((o) => o.default)?.value).toBe('zod');
  });
});
