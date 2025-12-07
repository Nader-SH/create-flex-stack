import { ProjectConfig } from '../types';
import Handlebars from 'handlebars';

/**
 * Template generator utility functions
 * All template content is generated inline for maintainability
 */

// Register Handlebars helpers
Handlebars.registerHelper('eq', (a, b) => a === b);
Handlebars.registerHelper('ne', (a, b) => a !== b);
Handlebars.registerHelper('and', (a, b) => a && b);
Handlebars.registerHelper('or', (a, b) => a || b);
Handlebars.registerHelper('default', (value, defaultValue) => value || defaultValue);

export function compileTemplate(template: string, data: Record<string, any>): string {
  const compiled = Handlebars.compile(template);
  return compiled(data);
}

export function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

