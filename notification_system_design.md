# Campus Notification Platform - Complete System Design Document

---

## Stage 1: REST API Architecture & Schema Design

### 1. Endpoints & Actions
To support robust authentication and real-time notification interactions for logged-in students, the system exposes the following RESTful API endpoints:

#### A. Fetch Notifications
* Endpoint: GET /api/v1/notifications
* Description: Retrieves a paginated list of notifications for the authenticated student. Supporting query parameters allows the client application to dynamically alter the feed presentation without demanding distinct layout endpoints.
* Query Parameters:
    * page (integer, default: 1): The current page offset.
    * limit (integer, default: 10): Total items per page request.
    * notification_type (string, optional): Filter criteria. Supported values: event, result, placement.
    * is_read (boolean, optional): Filter specifically for read or unread notification states.

#### B. Mark Notification as Read
* Endpoint: PATCH /api/v1/notifications/:id/read
* Description: Updates the state of an individual notification resource to read.

---

### 2. Mandatory HTTP Headers
Every protected endpoint requires specific tracking, localization, and authorization context:

Authorization: Bearer <access_token>
Content-Type: application/json
Accept: application/json
X-Client-Platform: web

---

### 3. JSON Request & Response Schemas

#### A. GET /api/v1/notifications Response (Success: 200 OK)
This is what the server returns when the frontend asks for the list of alerts:
{
  "success": true,
  "meta": {
    "totalItems": 154,
    "itemCount": 2,
    "itemsPerPage": 2,
    "totalPages": 77,
    "currentPage": 1
  },
  "notifications": [
    {
      "id": "d146095a-0d86-4a34-9e69-3900a14576bc",
      "type": "result",
      "message": "mid-sem",
      "isRead": false,
      "timestamp": "2026-04-22T17:51:30Z"
    },
    {
      "id": "b283218f-ea5a-4b7c-93a9-1f2f240d64b0",
      "type": "placement",
      "message": "CSX Corporation hiring",
      "isRead": false,
      "timestamp": "2026-04-22T17:51:18Z"
    }
  ]
}

#### B. PATCH /api/v1/notifications/:id/read Response (Success: 200 OK)
This is the confirmation response when a student clicks on a notification card to mark it read:
{
  "success": true,
  "message": "Notification successfully marked as read",
  "data": {
    "id": "d146095a-0d86-4a34-9e69-3900a14576bc",
    "isRead": true,
    "readAt": "2026-06-10T11:43:00Z"
  }
}

---

## Stage 2: Database Selection & Schema Architecture

### 1. Persistent Storage Selection
For a campus notification platform tracking 50,000 active students and millions of high-velocity messages, a Relational Database Management System (RDBMS) such as PostgreSQL is recommended over NoSQL alternatives.

#### Why PostgreSQL fits this use-case:
* Strict Schema Enforcement: Notifications require strict validation formats (IDs, explicit types like placement, and boolean read states). An RDBMS ensures data integrity.
* Complex Transactional Queries: Efficiently checking unread states grouped by specific students while sorting descending by timestamp is highly optimized in relational engines via composite indexes.
* ACID Compliance: When a student marks a notification as read, data status mutations must be atomic and instantly consistent across all client page loads.

---

### 2. Relational Database Schema Model
Below is the optimized structured Relational Schema definition designed to handle quick index scans:

#### Table: students
* id (INT, PRIMARY KEY): Unique student ID.
* roll_no (VARCHAR(20), UNIQUE): University identity number.
* email (VARCHAR(100), UNIQUE): Validated academic email address.

#### Table: notifications
* id (UUID, PRIMARY KEY): Globally unique identifier tracking each alert item.
* student_id (INT, FOREIGN KEY REFERENCES students): Links notice to a specific student.
* notification_type (VARCHAR(15)): Constrained to 'event', 'result', or 'placement'.
* message (VARCHAR(255)): Text string payload data.
* is_read (BOOLEAN, DEFAULT FALSE): Tracks binary unread feed state.
* created_at (TIMESTAMP): Baseline timestamp used for chronological ordering metrics.

---

### 3. High Volume Performance Risks & Mitigation Solutions
As data scales exponentially towards 5,000,000+ rows, lookups will stall if the query optimizer is forced to search the entire sequential table cluster to find a student's unread data. Frequent read status mutations also cause index file fragmentation.

#### Targeted Engineering Fixes:
1. Composite B-Tree Indexes: Apply a three-column composite index (student_id, is_read, created_at ASC) to ensure feed fetches execute in short algorithmic bounds.
2. Horizontal Table Partitioning: Range-partition the database tables by month or semester context using the created_at field, keeping active working tables lean and high-speed.

---

### 4. Database Access Queries Mapping to REST Contracts

#### A. Fetch Paginated Notifications Filtered by Type (Matches GET /api/v1/notifications)
SELECT id, notification_type, message, is_read, created_at 
FROM notifications 
WHERE student_id = 1042 AND notification_type = 'placement'
ORDER BY created_at DESC LIMIT 10 OFFSET 0;

#### B. Mutate State to Read (Matches PATCH /api/v1/notifications/:id/read)
UPDATE notifications SET is_read = TRUE 
WHERE id = 'd146095a-0d86-4a34-9e69-3900a14576bc' AND student_id = 1042;

---

## Stage 3: Database Performance & Query Optimization

### 1. Analysis of Current Implementation
SELECT * FROM notifications WHERE studentID = 1042 AND isRead = false ORDER BY createdAt ASC;

#### Is this query accurate?
Yes. Syntactically, it accurately fetches all unread records matching a distinct student identity and orders them chronologically from oldest to newest.

#### Why is it slow? What is the computation cost?
With 50,000 students and 5,000,000 notifications, this forces a full table scan (O(N) computational complexity). Without an index tracking these specific columns together, the database engine must evaluate every single row in physical storage, causing heavy disk operations. Sorting the unindexed dataset post-scan dynamically forces a high-overhead Filesort execution path, raising latency to unacceptable limits.

---

### 2. Evaluation of "Index Every Column" Strategy
A teammate's suggestion to blindly attach single-column indexes across every field is highly counterproductive because it increases write overhead during row updates, fails completely on low-selectivity flags like boolean values, and forces the query plan optimizer to waste memory evaluating useless index branches.

---

### 3. Optimized Structural Strategy (Composite Indexing)
The high-performance solution is to create a single Composite Index matching our filter matching order from left to right based on specificity:

CREATE INDEX idx_notifications_student_read_created ON notifications (studentID, isRead, createdAt ASC);

* studentID (Equality first): Instantly isolates a tiny subset of data dedicated to that single student out of 5 million rows.
* isRead (Equality second): Refines that localized subset to target purely unread states instantly inside the b-tree structure.
* createdAt (Ordering last): Because the index tree nodes are sorted chronologically inline matching our structural directive, the database engine reads data pre-sorted. This completely eliminates expensive dynamic runtime Filesort operations.

---

### 4. 7-Day "Placement" Notification Analysis Query
SELECT DISTINCT studentID FROM notifications 
WHERE notification_type = 'placement' AND createdAt >= NOW() - INTERVAL 7 DAY;

---

## Stage 4: Scaling & Real-Time Trade-offs

When notifications are pulled on every single page load for 50,000 active concurrent student contexts, the backend engine faces connection exhaustion and database thread bottlenecks. Proposing architectural patterns to resolve this issue:

* In-Memory Caching (Redis): Cache unread notification badges or raw payloads in a fast key-value memory layer layer mapped directly to student:1042:unread. Drops retrieval runtime latency to sub-millisecond ranges. Trade-off: Introduces cache invalidation overhead.
* Database Read Replicas: Route all critical incoming write logic to a master SQL instance while scattering high-volume feed lookup traffic across pool-allocated replica instances. Trade-off: Brief replication lag sync delays.
* Real-Time Streaming (WebSockets / SSE): Move from a polling model to event-driven pushing using persistent network tunnels. Trade-off: High concurrent open socket state connection memory overhead on the application layer server.

---

## Stage 5: Distributed Transactions & Reliability

### 1. Observed Shortcomings of Current Snippet
send_email(student_id, message)       # calls Email API
save_to_db(student_id, message)       # DB insert
push_to_app(student_id, message)      # real-time update

* Synchronous Execution Vulnerability: All three operational branches run sequentially on the main path. If an external email server delays or times out, the entire request hangs, locking application threads and destroying frontend experience metrics.
* Data Inconsistency & Partial Failures: If send_email works perfectly for 200 students but fails on the 201st execution loop, the transaction crashes midway. The subsequent database records are never committed, leaving system state broken.
* Lack of Retries: Transient infrastructure drops on public email APIs cause permanent message delivery failures with no fault tolerance, alerting, or re-queueing hooks.

---

### 2. Architectural Redesign Pattern
The processes must be uncoupled completely to ensure independent execution failure rings. The system should write the initial state to the database immediately and hand off external communications asynchronously through a Message Queue (like RabbitMQ or BullMQ) to isolated background workers with robust exponential backoff retry parameters.

---

## Stage 6: Priority Inbox Sorting Framework

### 1. Priority Context Evaluation Paradigm
To rank structural components across incoming live streams without incurring database execution overhead, a weight calculation function evaluates each record based on its base enumeration importance combined with decay recency values.

* Priority Rule Matrix Weights: placement = 3, result = 2, event = 1
* Tie-Breaker Mechanic: When structural priorities match exactly, the collection sorts descending based on the UNIX Epoch integer breakdown of the system timestamp object field.

---

### 2. Maintaining Top 10 Records Efficiently Over Streaming Contexts
Re-sorting a massive global multi-million item array in memory every single time a single item streams in from a socket is highly inefficient (O(N log N) complexity metrics). 

To ensure performance limits remain bounded over active dynamic pipelines, we implement a Bounded Min-Heap data structure capped strictly at length K = 10. When a new streaming notification arrives, its specific importance weight metric is cross-examined against the minimum root item of the bounded heap tree in a flat O(1) lookup layer. If the incoming element contains a higher sorting position rank, the heap ejects the outdated baseline root node, accepts the new record, and shifts down the balance tree branches within localized O(log K) operational steps. Because K is fixed at 10 items, the latency footprint defaults to an immutable O(1) constant time execution velocity.