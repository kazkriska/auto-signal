
import { Router } from 'express';
import { db, initDatabase } from './database.js';
import { validate } from './validator.js';

// Initialize the database when this module is loaded
await initDatabase();

const router = Router();

// Middleware to ensure database is ready
router.use(async (req, res, next) => {
  // A simple check, assuming initDatabase was successful.
  if (!db.sessions) {
    req.logger.error('Database not initialized');
    return res.status(500).json({ message: 'Database not available' });
  }
  next();
});

// --- SESSION ROUTES ---

router.get('/sessions', async (req, res) => {
  req.logger.info('Fetching all sessions');
  await db.sessions.read();
  res.json(db.sessions.data.sessions);
});

router.post('/sessions', async (req, res) => {
  const sessionData = req.body;
  const { isValid, errors } = validate('session', sessionData);

  if (!isValid) {
    req.logger.warn('Invalid session data for creation', { errors });
    return res.status(400).json({ message: 'Invalid session data', errors });
  }

  db.sessions.data.sessions.push(sessionData);
  await db.sessions.write();
  req.logger.info('Session created successfully', { sessionId: sessionData.id });
  res.status(201).json(sessionData);
});

// --- USER ROUTES ---

router.get('/users', async (req, res) => {
  req.logger.info('Fetching all users');
  await db.users.read();
  res.json(db.users.data.users);
});

router.post('/users', async (req, res) => {
    const userData = req.body;
    const { isValid, errors } = validate('user', userData);

    if (!isValid) {
        req.logger.warn('Invalid user data for creation', { errors });
        return res.status(400).json({ message: 'Invalid user data', errors });
    }

    db.users.data.users.push(userData);
    await db.users.write();
    req.logger.info('User created successfully', { userId: userData.id });
    res.status(201).json(userData);
});


// --- GROUP ROUTES ---

router.get('/groups', async (req, res) => {
  req.logger.info('Fetching all groups');
  await db.groups.read();
  res.json(db.groups.data.groups);
});

router.post('/groups', async (req, res) => {
    const groupData = req.body;
    const { isValid, errors } = validate('group', groupData);

    if (!isValid) {
        req.logger.warn('Invalid group data for creation', { errors });
        return res.status(400).json({ message: 'Invalid group data', errors });
    }

    db.groups.data.groups.push(groupData);
    await db.groups.write();
    req.logger.info('Group created successfully', { groupId: groupData.id });
    res.status(201).json(groupData);
});

export default router;
