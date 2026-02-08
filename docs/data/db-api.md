# Database API Guide

This guide explains how to interact with the database via the Express.js router, which is the recommended approach for all database operations. Using the API ensures that data is validated and that operations are logged centrally.

## Base Setup

The API router is defined in `data/router.js`. When integrating with an Express application, this router should be mounted on a base path. For the examples in this guide, we will assume it is mounted at `/api/data`.

All API endpoints are protected by a middleware that ensures the database is initialized and ready before processing any request.

---

## Session Routes

Handles data related to user conversation sessions.

### GET /sessions

Fetches a list of all conversation sessions.

**Example Request:**

```bash
curl http://localhost:3000/api/data/sessions
```

**Example Response:**

```json
[
  {
    "id": "session-abc",
    "userId": "user-123",
    "status": "active",
    "createdAt": "2025-11-02T10:00:00Z",
    "updatedAt": "2025-11-02T10:00:00Z",
    "currentStage": "item_inquiry",
    "order": { "items": [], "quantity": 0, "price": 0 },
    "meetup": { "location": "", "time": "" },
    "paymentConfirmed": false,
    "chatHistory": []
  }
]
```

### POST /sessions

Creates a new conversation session. The request body must conform to the `sessionSchema.json`.

**Request Body:**

The JSON object must include the following fields:
- `id` (string)
- `userId` (string)
- `status` (string: "active", "completed", or "abandoned")
- `createdAt` (string: date-time)
- `updatedAt` (string: date-time)
- `currentStage` (string: "item_inquiry", "quantity_confirmation", etc.)
- `order` (object)
- `meetup` (object)
- `paymentConfirmed` (boolean)
- `chatHistory` (array)

**Example Request:**

```bash
curl -X POST http://localhost:3000/api/data/sessions \
-H "Content-Type: application/json" \
-d '{
  "id": "session-xyz",
  "userId": "user-456",
  "status": "active",
  "createdAt": "2025-11-02T12:00:00Z",
  "updatedAt": "2025-11-02T12:00:00Z",
  "currentStage": "item_inquiry",
  "order": { "items": ["item1"], "quantity": 1, "price": 10.50 },
  "meetup": { "location": "downtown", "time": "3pm" },
  "paymentConfirmed": false,
  "chatHistory": []
}'
```

**Success Response (201 Created):**

The server will respond with the session data that was created.

---

## User Routes

Handles data for users who have interacted with the bot.

### GET /users

Fetches a list of all users.

**Example Request:**

```bash
curl http://localhost:3000/api/data/users
```

**Example Response:**

```json
[
  {
    "id": "user-123",
    "phoneNumber": "+15551234567",
    "name": "Jane Doe",
    "firstSeenAt": "2025-11-01T09:00:00Z",
    "lastInteractionAt": "2025-11-02T10:00:00Z",
    "status": "lead"
  }
]
```

### POST /users

Creates a new user. The request body must conform to the `userSchema.json`.

**Request Body:**

The JSON object must include the following fields:
- `id` (string)
- `phoneNumber` (string)
- `name` (string)
- `firstSeenAt` (string: date-time)
- `lastInteractionAt` (string: date-time)
- `status` (string: "lead", "customer", or "archived")

**Example Request:**

```bash
curl -X POST http://localhost:3000/api/data/users \
-H "Content-Type: application/json" \
-d '{
  "id": "user-456",
  "phoneNumber": "+15559876543",
  "name": "John Smith",
  "firstSeenAt": "2025-11-02T11:00:00Z",
  "lastInteractionAt": "2025-11-02T11:00:00Z",
  "status": "customer"
}'
```

**Success Response (201 Created):**

The server will respond with the user data that was created.

---

## Group Routes

Handles data for Signal groups where the bot is a member.

### GET /groups

Fetches a list of all groups.

**Example Request:**

```bash
curl http://localhost:3000/api/data/groups
```

**Example Response:**

```json
[
  {
    "id": "group-abc",
    "name": "Test Group",
    "lastBroadcastAt": "2025-11-01T15:00:00Z"
  }
]
```

### POST /groups

Creates a new group. The request body must conform to the `groupSchema.json`.

**Request Body:**

The JSON object must include the following fields:
- `id` (string)
- `name` (string)
- `lastBroadcastAt` (string: date-time)

**Example Request:**

```bash
curl -X POST http://localhost:3000/api/data/groups \
-H "Content-Type: application/json" \
-d '{
  "id": "group-xyz",
  "name": "Marketing Team",
  "lastBroadcastAt": "2025-11-02T13:00:00Z"
}'
```

**Success Response (201 Created):**

The server will respond with the group data that was created.
