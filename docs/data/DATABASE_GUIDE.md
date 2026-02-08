# Database Usage Guide

This guide explains how to interact with the `lowdb` JSON database setup, which uses JSON Schemas for data validation.

## Table of Contents

1.  [Overview](#overview)
2.  [Installation](#installation)
3.  [Initialization](#initialization)
4.  [Schema Validation](#schema-validation)
5.  [Core Operations (CRUD)](#core-operations-crud)
    *   [Creating Data](#creating-data)
    *   [Reading Data](#reading-data)
    *   [Updating Data](#updating-data)
    *   [Deleting Data](#deleting-data)
6.  [Complete Example](#complete-example)

---

### Overview

Our database strategy uses `lowdb`, a lightweight JSON file-based database. To ensure data integrity without the overhead of TypeScript, we use JSON Schemas for runtime validation.

-   **Database Files**: `db/users.json`, `db/groups.json`, `db/sessions.json`
-   **Schema Definitions**: `schemas/userSchema.json`, `schemas/groupSchema.json`, `schemas/sessionSchema.json`
-   **Validation Library**: `ajv`

---

### Installation

Ensure you have `lowdb` and `ajv` installed:

```bash
npm install lowdb ajv
```

---

### Initialization

To work with the database, you need to initialize `lowdb` for each data file. It's best to create a central module to manage database access.

**`database.js`**
```javascript
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Helper function to create a db instance
const createDb = (filename) => {
  const filePath = join(__dirname, '..', 'db', filename);
  const adapter = new JSONFile(filePath);
  return new Low(adapter, {});
};

// Create and export instances for each database file
export const db = {
  users: createDb('users.json'),
  groups: createDb('groups.json'),
  sessions: createDb('sessions.json'),
};

// Initialize all databases by reading their contents
export const initDatabase = async () => {
  for (const key in db) {
    await db[key].read();
    // Set default data if file is empty
    db[key].data = db[key].data || { [key]: [] };
    await db[key].write();
  }
};
```

---

### Schema Validation

Before writing any data, you must validate it against its corresponding JSON schema.

**`validator.js`**
```javascript
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Helper function to load a schema
const loadSchema = (filename) => {
  const schemaPath = join(__dirname, '..', 'schemas', filename);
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
```

---

### Core Operations (CRUD)

Here are examples of how to perform basic Create, Read, Update, and Delete operations.

#### Creating Data

To add a new record, you must validate it first.

```javascript
import { db } from './database.js';
import { validate } from './validator.js';

async function addUser(newUser) {
  const { isValid, errors } = validate('user', newUser);

  if (!isValid) {
    console.error('Validation failed:', errors);
    throw new Error('Invalid user data.');
  }

  db.users.data.users.push(newUser);
  await db.users.write();
  
  return newUser;
}

// Example usage:
const newUser = {
  id: 'user-123',
  phoneNumber: '+15551234567',
  name: 'Jane Doe',
  firstSeenAt: new Date().toISOString(),
  lastInteractionAt: new Date().toISOString(),
  status: 'lead',
};

addUser(newUser).then(console.log);
```

#### Reading Data

`lowdb` provides a simple and direct way to query data.

```javascript
import { db } from './database.js';

// Find a user by their ID
function findUserById(userId) {
  return db.users.data.users.find(u => u.id === userId);
}

// Get all active sessions
function getActiveSessions() {
  return db.sessions.data.sessions.filter(s => s.status === 'active');
}

// Example usage:
await db.users.read(); // Ensure data is loaded
const user = findUserById('user-123');
console.log(user);
```

#### Updating Data

To update data, find the record, modify it, validate the *entire object*, and then write the changes.

```javascript
import { db } from './database.js';
import { validate } from './validator.js';

async function updateUserStatus(userId, newStatus) {
  const user = db.users.data.users.find(u => u.id === userId);

  if (!user) {
    throw new Error('User not found.');
  }

  user.status = newStatus;
  user.lastInteractionAt = new Date().toISOString();

  const { isValid, errors } = validate('user', user);
  if (!isValid) {
    throw new Error(`Invalid data after update: ${JSON.stringify(errors)}`);
  }

  await db.users.write();
  return user;
}

// Example usage:
updateUserStatus('user-123', 'customer').then(console.log);
```

#### Deleting Data

To delete data, filter the array to exclude the item and write the result.

```javascript
import { db } from './database.js';

async function removeUser(userId) {
  const initialCount = db.users.data.users.length;
  db.users.data.users = db.users.data.users.filter(u => u.id !== userId);
  
  if (db.users.data.users.length === initialCount) {
    throw new Error('User not found.');
  }

  await db.users.write();
  return { success: true, message: `User ${userId} removed.` };
}

// Example usage:
removeUser('user-123').then(console.log);
```

---

### Complete Example

Here is a script demonstrating the full flow of initializing the database and adding a new session.

**`main.js`**
```javascript
import { db, initDatabase } from './database.js';
import { validate } from './validator.js';

async function createSession(sessionData) {
  const { isValid, errors } = validate('session', sessionData);
  if (!isValid) {
    throw new Error(`Invalid session data: ${JSON.stringify(errors)}`);
  }
  db.sessions.data.sessions.push(sessionData);
  await db.sessions.write();
  return sessionData;
}

async function main() {
  // 1. Initialize the database
  await initDatabase();
  console.log('Database initialized.');

  // 2. Define a new session
  const newSession = {
    id: 'session-abc',
    userId: 'user-123',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    currentStage: 'item_inquiry',
    order: { items: [], quantity: 0, price: 0 },
    meetup: { location: '', time: '' },
    paymentConfirmed: false,
    chatHistory: [],
  };

  // 3. Create the session
  try {
    const created = await createSession(newSession);
    console.log('Session created successfully:', created);
  } catch (error) {
    console.error(error.message);
  }

  // 4. Verify it was written
  await db.sessions.read();
  const session = db.sessions.data.sessions.find(s => s.id === 'session-abc');
  console.log('Found session:', session);
}

main();
```
