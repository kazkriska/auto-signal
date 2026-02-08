import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Helper function to load a schema
const loadSchema = (filename) => {
  const schemaPath = join(__dirname, '..', 'data/schemas', filename);
  return JSON.parse(readFileSync(schemaPath, 'utf-8'));
};

// Initialize AJV and load all schemas
const ajv = new Ajv();
addFormats(ajv); // For formats like "date-time"

const validators = {
  user: ajv.compile(loadSchema('userSchema.json')),
  group: ajv.compile(loadSchema('groupSchema.json')),
  session: ajv.compile(loadSchema('sessionSchema.json')),
};

/**
 * Validates data against a schema.
 * @param {string} schemaName - The name of the schema to validate against (e.g., 'user').
 * @param {object} data - The data object to validate.
 * @returns {{isValid: boolean, errors: object[]|null}}
 */
export const validate = (schemaName, data) => {
  const validator = validators[schemaName];
  if (!validator) {
    throw new Error(`Schema "${schemaName}" not found.`);
  }

  const isValid = validator(data);
  return {
    isValid,
    errors: isValid ? null : validator.errors,
  };
};
