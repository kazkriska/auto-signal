# **App Overview: Automated Signal-based Advertising and CRM System**

## **1. Purpose**

The goal of this application is to automate both **advertising** and **customer relationship management (CRM)** for small e-commerce businesses that operate through **Signal Messenger** (using the **Signal Android app** and **signal-cli** on Linux).

The system acts as a hybrid **marketing bot + sales assistant**, capable of:

* Broadcasting product advertisements to groups.
* Detecting and engaging potential leads.
* Managing direct message conversations in a structured, automated CRM workflow.

---

## **2. Core Modules**

The app consists of two main modules:

1. **Broadcasting Module**
2. **CRM Module**

---

## **3. Broadcasting Module**

### **3.1 Purpose**

The broadcasting module automates the advertisement posting process.
Its responsibilities include:

* Fetching all Signal groups that the account is a member of.
* Sending a predefined advertisement or listing message to each group.
* Listening for responses or mentions related to previously broadcasted messages.
* Identifying potential leads (users who react, reply, or mention the bot).
* Handing off these leads to the **CRM Module** for personalized engagement.

### **3.2 Functional Flow**

1. **Group Fetching**

   * Use the Signal API to retrieve a list of all joined groups.
   * Store this group list locally (cached for performance, periodically refreshed).

2. **Broadcasting Messages**

   * Select or compose a broadcast message template (could include images, captions, product links, etc.).
   * Send this message to all groups in sequence with a defined throttle/delay to prevent spam flags.

3. **Group Activity Listener**

   * Monitor all group messages for:

     * Replies to the broadcasted message.
     * Mentions of the bot’s username.
     * Keywords or reactions indicative of interest.
   * Each trigger spawns a **`handleGroupActivity()`** function call.

4. **Lead Extraction**

   * `handleGroupActivity()` identifies the user who interacted with the message.
   * A new **CRM session** is initiated for that user.

---

## **4. CRM Module**

### **4.1 Purpose**

The CRM module manages 1-on-1 conversations with customers, simulating a real-time chat assistant. It gathers essential order-related information, confirms transactions, and maintains structured logs for all interactions.

### **4.2 Responsibilities**

* Maintain chat history per user (for context and continuity).

* Guide customers through a semi-automated conversation flow to collect:

  * Item(s) requested.
  * Quantity.
  * Price confirmation.
  * Meeting location.
  * Meeting time.
  * Proof of payment or “cash pic”.

* Store all events and messages for each conversation using an event-sourcing approach for traceability.

---

### **4.3 Conversation Flow (Example)**

```
[cust]: Hey bro, u got?
[bot]:  Hey brother! What are you looking for today?

[cust]: Need 2 of the black tees.
[bot]:  Sure thing. Each one is $25 — total comes to $50. Does that sound good?

[cust]: Yeah, works for me.
[bot]:  Great. Where should we meet up?

[cust]: Melbourne Central, 6pm.
[bot]:  Perfect. Please send a quick pic of the cash for confirmation.

[cust]: [uploads cash pic]
[bot]:  All set! I’ve logged your order. See you at 6pm 👊
```

---

### **4.4 Logging & Event Sourcing**

Since the app operates autonomously, **detailed logging** is crucial for visibility and debugging. Every user interaction and system event should be timestamped and scoped to an individual session.

#### Example Log Output

```
[2025-10-31T14:22:15] [CRM session - STARTED]
Listening for incoming messages...

[2025-10-31T14:22:23] [RECEIVED] Message from <user-id>: "Hey bro, u got?"
No existing chat found for user <user-id> — creating a new chat record.
Chat initialized. Starting conversational flow with caching enabled.

[2025-10-31T14:22:31] [SENT] "Hey brother! What are you looking for today?"
...

[2025-10-31T14:45:02] [CRM session - ENDED]
```

Each session will maintain its own isolated log, enabling detailed analytics later (e.g., conversion rates, response times, drop-offs).

#### **Logging Strategy**

Based on the need for flexibility and rich features, **Winston** is the recommended logging library. It excels at routing logs to different destinations (transports) with unique formatting and levels, which aligns perfectly with the requirement to have both detailed log files and simultaneous console output.

---

#### **Comparison: Pino vs. Winston**

| Feature | Winston | Pino | Recommendation |
| :--- | :--- | :--- | :--- |
| **Performance** | Good, but lower than Pino. | Excellent, one of the fastest Node.js loggers. | Winston's performance is more than sufficient for this application's scale. |
| **Flexibility** | **Excellent**. Supports numerous transports (file, console, database, etc.) and highly customizable formats. | Good, but primarily focused on speed and structured JSON output. Extensibility is less of a core feature. | **Winston** is the clear winner for flexibility. |
| **Ecosystem** | Mature and extensive. A large number of community-created transports and plugins are available. | Growing, but smaller than Winston's. | Winston's mature ecosystem provides more off-the-shelf solutions. |
| **Ease of Use** | Simple to start, but configuration can become complex due to its flexibility. | Very simple to use, especially for its core purpose of high-speed JSON logging. | Both are easy, but Winston's configuration directly maps to our complex requirements. |

**Conclusion:** For this project, **Winston** is the ideal choice.

---

#### **Framework vs. Manual Implementation**

* **What Winston provides directly:**
  * **Multiple Transports:** Winston can simultaneously write to a file and the console. We will configure a `File` transport for detailed, machine-readable logs and a `Console` transport for human-readable "headlines."
  * **Log Levels:** A standard set of logging levels (`error`, `warn`, `info`, `debug`, etc.) is built-in.
  * **Timestamping & Basic Formatting:** Automatic timestamping and options for JSON or plain-text output are included.
  * **Log Rotation:** The `winston-daily-rotate-file` transport can be used to automatically manage log files, preventing them from growing indefinitely.

* **What needs to be manually implemented:**
  * **Contextual Metadata:** While Winston can log data, we must manually add contextual information like `sessionId`, `userId`, and `groupName` to our log entries. This is typically done by passing a metadata object with every log call.
  * **Custom Formatting:** We will need to create a custom format for the `Console` transport to produce the desired "headline" output (e.g., `[INFO] CRM Session started for user <user-id>`). The `File` transport will use a standard JSON format for detailed analysis.
  * **Standardized Log Events:** We must define a constant set of event names (e.g., `CRM_SESSION_START`) to ensure consistency across the application.

---

#### **Log Levels and Events**

* **Log Levels (from most to least severe):**
  * `error`: Critical failures. (e.g., signal-cli crashes, database connection lost).
  * `warn`: Non-critical errors that were handled. (e.g., failed to send a message, user input was invalid).
  * `info`: High-level lifecycle events. (e.g., Application start, broadcast completed, CRM session ended).
  * `http`: Requests and responses for external services (if any are added later).
  * `debug`: Detailed information for developers. (e.g., "Entering 'price_confirmation' stage", "Fetched 50 groups").

* **Defined Log Events (for `info` and `debug` levels):**
  * `APP_START`
  * `BROADCAST_INITIATED`, `BROADCAST_SUCCESS`, `BROADCAST_FAIL`
  * `GROUP_FETCH_SUCCESS`, `GROUP_FETCH_FAIL`
  * `LEAD_IDENTIFIED`
  * `CRM_SESSION_START`, `CRM_SESSION_END`, `CRM_SESSION_ABANDONED`
  * `CRM_MESSAGE_RECEIVED`, `CRM_MESSAGE_SENT`
  * `CRM_STAGE_CHANGE`
  * `DB_READ_SUCCESS`, `DB_READ_FAIL`, `DB_WRITE_SUCCESS`, `DB_WRITE_FAIL`

---

#### **Logging Configuration Template (`config/logging.yaml`)**

This YAML file defines the logging setup, which can be loaded at application startup.

```yaml
# config/logging.yaml

# Default level to log if not specified in the transport.
level: debug

# Define formats
formats:
  # Format for the console: human-readable headlines
  consoleFormat:
    type: 'printf'
    options:
      template: '[{timestamp}] [{level}] {message}'
  # Format for the file: detailed JSON
  fileFormat:
    type: 'json'

# Define transports (destinations for logs)
transports:
  - type: 'Console'
    options:
      level: 'info' # Only show info and higher on the console
      format: 'consoleFormat'

  - type: 'DailyRotateFile'
    options:
      level: 'debug' # Log everything to the file
      format: 'fileFormat'
      filename: 'logs/app-%DATE%.log'
      datePattern: 'YYYY-MM-DD'
      zippedArchive: true
      maxSize: '20m'
      maxFiles: '14d' # Keep 14 days of logs
```

---

### **4.5 Data Storage & Strategy**

Use **lowdb** (a lightweight local JSON database) to manage:

* User profiles and chat histories.
* Session metadata and current conversation states.
* Logging and event tracking.

Potential schema (simplified):

```json
{
  "users": [
    {
      "id": "<signal-user-id>",
      "name": "John",
      "chatHistory": [...],
      "lastMessageTimestamp": "2025-10-31T14:25:00",
      "status": "active"
    }
  ],
  "logs": [...],
  "sessions": [...]
}
```

#### **Database Structure: Monolithic vs. Scoped Files**

A single monolithic JSON file is not recommended. It introduces performance bottlenecks and risks data corruption.

**Recommendation:** Use separate JSON database files, each scoped to a specific service or data model. This approach offers several advantages:

* **Performance:** `lowdb` reads and writes smaller files much faster.
* **Reduced Contention:** Services only lock the files they need to modify, preventing interference. For example, the Broadcasting module can write to `groups.json` without blocking the CRM module from accessing `sessions.json`.
* **Data Integrity:** Corruption in one file (e.g., due to a bad write) will not affect the others.
* **Maintainability:** Files are smaller and focused, making them easier for developers to inspect and debug.

**Proposed Files:**

* `db/users.json`
* `db/groups.json`
* `db/sessions.json`

---

#### **Data Schemas**

Below are the proposed schemas for each database file.

##### **`db/users.json`**

Stores information about unique users who have interacted with the bot.

```json
{
  "users": [
    {
      "id": "<signal-user-uuid>",
      "phoneNumber": "+1234567890",
      "name": "John Doe",
      "firstSeenAt": "2025-10-31T14:22:23.000Z",
      "lastInteractionAt": "2025-10-31T14:45:02.000Z",
      "status": "lead"
    }
  ]
}
```

##### **`db/groups.json`**

Stores information about the Signal groups the bot is a member of.

```json
{
  "groups": [
    {
      "id": "<signal-group-id>",
      "name": "Eastside Drops",
      "lastBroadcastAt": "2025-10-31T10:00:00.000Z"
    }
  ]
}
```

##### **`db/sessions.json`**

The most critical file. It stores the state and history of every CRM conversation.

```json
{
  "sessions": [
    {
      "id": "<session-uuid>",
      "userId": "<signal-user-uuid>",
      "status": "active" | "completed" | "abandoned",
      "createdAt": "2025-10-31T14:22:15.000Z",
      "updatedAt": "2025-10-31T14:30:00.000Z",
      "currentStage": "item_inquiry" | "quantity_confirmation" | "price_confirmation" | "location_coordination" | "payment_verification",
      "order": {
        "items": ["black tee"],
        "quantity": 2,
        "price": 50
      },
      "meetup": {
        "location": "Melbourne Central",
        "time": "6pm"
      },
      "paymentConfirmed": false,
      "chatHistory": [
        {
          "speaker": "user",
          "message": "Hey bro, u got?",
          "timestamp": "2025-10-31T14:22:23.000Z"
        },
        {
          "speaker": "bot",
          "message": "Hey brother! What are you looking for today?",
          "timestamp": "2025-10-31T14:22:31.000Z"
        }
      ]
    }
  ]
}
```

---

## **5. Technical Overview**

### **5.1 Dependencies & Libraries**

| Component                | Purpose                                   | Repository                                                                      |
| ------------------------ | ----------------------------------------- | ------------------------------------------------------------------------------- |
| **signal-sdk** ✅         | Signal SDK wrapper for Node.js apps       | [benoitpetit/signal-sdk](https://github.com/benoitpetit/signal-sdk/tree/main)   |
| **lowdb**                | Local database for storing chat histories | [typicode/lowdb](https://github.com/typicode/lowdb)                             |
| **Winston or Pino**      | Structured logging library                | —                                                                               |
| **Node.js (TypeScript)** | Primary backend runtime                   | —                                                                               |
| **signal-cli (Linux)**   | CLI interface for Signal, daemonized      | —                                                                               |

---

### **5.2 System Architecture**

```
+-----------------------+
|   Signal Messenger    |
|  (User / Group Chats) |
+----------+------------+
           |
           v
+-------------------------------+
|     signal-sdk / signal-cli   |
|  (message send/receive API)   |
+-------------------------------+
           |
           v
+-------------------------------+
|        App Core (Node.js)     |
|                               |
|  ┌────────────────────────┐   |
|  │  Broadcasting Module    │   |
|  └────────────────────────┘   |
|  ┌────────────────────────┐   |
|  │      CRM Module         │   |
|  └────────────────────────┘   |
|                               |
|  lowdb / Logs / Cache Storage |
+-------------------------------+
```

---

## **6. Future Enhancements**

* **Template Engine:** Allow dynamic ad templates (with placeholders for price, category, etc.).
* **Analytics Dashboard:** Track group engagement, lead conversion, and CRM performance.
* **AI-powered Replies:** Use simple NLP or keyword-based logic to enhance CRM interaction quality.
* **Multi-account support:** Manage multiple Signal numbers from one dashboard.
* **Web Interface:** Simple admin panel to monitor logs and control broadcast messages.

---

## **7. Summary**

This system aims to **fully automate** customer acquisition and engagement for small e-commerce vendors using **Signal** as their primary platform.
By combining **automated group broadcasting**, **smart lead detection**, and **structured CRM conversations**, the app eliminates the need for manual message handling — enabling sellers to operate efficiently, even at scale.
