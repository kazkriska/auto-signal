## Agent Instructions

This document outlines the conventions and commands for this repository.

### Commands

- **Run CRM:** `node crm/main.js`
- **Run Logger:** `cd logger && docker-compose up -d --build`
- **View Logs:** <http://localhost:3001> (user: admin, pass: admin)

### Code Style

- **Formatting:** ES Modules, 2-space indentation, semicolons.
- **Naming:** `camelCase` for variables/functions, `PascalCase` for classes, `UPPER_CASE` for constants.
- **Types:** This is a vanilla JavaScript project. Do not add type annotations.
- **Error Handling:** Log errors using the provided logger.

### Project Overview

- **Goal:** Automate advertising and CRM for e-commerce businesses on Signal Messenger.
- **Database:** `lowdb` JSON database. See `data/docs/DATABASE_GUIDE.md`.
  - The database files are located in `data/db`. The schemas are located in `data/schemas`. The database is initialized in `data/database.js`. The data is validated in `data/validator.js`.
  - To use the database, you need to import the `db` object from `data/database.js`. Then, you can use the `db` object to read and write data. For example, to read the users, you can use `db.users.read()`. To write the users, you can use `db.users.write()`.
- **Logging:** Winston logger. See `logger/guide.md`.
  - **Daily Rotate File Transport:** This transport writes logs to files in the `logs/` directory. It creates a new log file every day and keeps a history of old log files. The logs are written in JSON format, which is ideal for parsing and analysis by log aggregation systems like Loki.
  - **Console Transport:** This transport prints logs to the console in a human-readable format. It's useful for development and debugging.
