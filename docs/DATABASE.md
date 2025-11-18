# Database Schema Documentation

## Overview

StudyHub uses **PostgreSQL** as the primary database with **Prisma ORM** for type-safe database access. The database is hosted on **Neon** (serverless Postgres) for easy scaling and management.

---

## 🏗️ Schema Design

### Core Principles

1. **Privacy-First**: Sensitive data (API keys) are encrypted at rest
2. **Normalized Structure**: Reduce data redundancy
3. **Relational Integrity**: Foreign keys with proper cascading
4. **Audit Trail**: Track important actions via AuditLog table
5. **Soft Deletes**: Where appropriate for data recovery

---

## 📊 Entity Relationship Diagram

```
User (1) ──── (*) CourseEnrollment ──── (*) Course
  │                                         │
  │                                         │
  ├─── (1) TeamProfile                      ├─── (*) CourseMaterial
  │                                         │         │
  ├─── (*) TeamMatch (sent/received)        │         └─── (*) Quiz
  │         └─── (1) Course ────────────────┘
  │
  ├─── (*) QuizResult ──── (1) Quiz
  │
  ├─── (*) ChatSession ──── (*) ChatMessage
  │
  ├─── (*) Account (OAuth providers)
  ├─── (*) Session (NextAuth sessions)
  └─── (*) Notification
```

---

## 📋 Table Schemas

### User & Authentication

#### `users`

Core user table with profile information and encrypted API keys.

| Column                 | Type            | Description                  |
| ---------------------- | --------------- | ---------------------------- |
| `id`                   | String (CUID)   | Primary key                  |
| `email`                | String (unique) | User email (CityU)           |
| `emailVerified`        | DateTime?       | Email verification timestamp |
| `passwordHash`         | String?         | Hashed password              |
| `name`                 | String?         | Display name                 |
| `image`                | String?         | Profile picture URL          |
| `major`                | String?         | Academic major               |
| `year`                 | Int?            | Year of study                |
| `bio`                  | String?         | User bio                     |
| `canvasApiKey`         | String?         | Encrypted Canvas API key     |
| `openaiApiKey`         | String?         | Encrypted OpenAI API key     |
| `githubToken`          | String?         | Encrypted GitHub token       |
| `notificationSettings` | Json?           | Notification preferences     |
| `privacySettings`      | Json?           | Privacy preferences          |
| `lookingForTeam`       | Boolean         | Team matching opt-in         |
| `preferredTeamSize`    | Int?            | Preferred team size          |
| `availability`         | String?         | Availability notes           |
| `createdAt`            | DateTime        | Creation timestamp           |
| `updatedAt`            | DateTime        | Last update timestamp        |

**Indexes**: `email`

---

#### `accounts`

OAuth provider accounts (GitHub, LinkedIn, etc.)

| Column              | Type          | Description                       |
| ------------------- | ------------- | --------------------------------- |
| `id`                | String (CUID) | Primary key                       |
| `userId`            | String        | Foreign key to users              |
| `type`              | String        | Account type                      |
| `provider`          | String        | OAuth provider (github, linkedin) |
| `providerAccountId` | String        | Provider's user ID                |
| `refresh_token`     | String?       | OAuth refresh token               |
| `access_token`      | String?       | OAuth access token                |
| `expires_at`        | Int?          | Token expiration                  |

**Unique**: `(provider, providerAccountId)`

---

#### `sessions`

NextAuth.js session management

| Column         | Type            | Description          |
| -------------- | --------------- | -------------------- |
| `id`           | String (CUID)   | Primary key          |
| `sessionToken` | String (unique) | Session token        |
| `userId`       | String          | Foreign key to users |
| `expires`      | DateTime        | Session expiration   |

---

### Courses & Materials

#### `courses`

| Column           | Type            | Description                     |
| ---------------- | --------------- | ------------------------------- |
| `id`             | String (CUID)   | Primary key                     |
| `canvasCourseId` | String (unique) | Canvas course ID                |
| `code`           | String          | Course code (e.g., CS5488)      |
| `name`           | String          | Course name                     |
| `semester`       | String          | Semester (e.g., 2024 Fall)      |
| `instructor`     | String?         | Instructor name                 |
| `description`    | String?         | Course description              |
| `syncStatus`     | Enum            | PENDING, SYNCING, SYNCED, ERROR |
| `lastSyncAt`     | DateTime?       | Last sync timestamp             |
| `syncError`      | String?         | Error message if sync failed    |
| `createdAt`      | DateTime        | Creation timestamp              |
| `updatedAt`      | DateTime        | Last update timestamp           |

**Indexes**: `canvasCourseId`, `code`

---

#### `course_enrollments`

Many-to-many relationship between users and courses

| Column       | Type          | Description             |
| ------------ | ------------- | ----------------------- |
| `id`         | String (CUID) | Primary key             |
| `userId`     | String        | Foreign key to users    |
| `courseId`   | String        | Foreign key to courses  |
| `role`       | Enum          | STUDENT, TA, INSTRUCTOR |
| `enrolledAt` | DateTime      | Enrollment timestamp    |

**Unique**: `(userId, courseId)`
**Indexes**: `userId`, `courseId`

---

#### `course_materials`

| Column             | Type             | Description                                                |
| ------------------ | ---------------- | ---------------------------------------------------------- |
| `id`               | String (CUID)    | Primary key                                                |
| `courseId`         | String           | Foreign key to courses                                     |
| `canvasMaterialId` | String? (unique) | Canvas material ID                                         |
| `title`            | String           | Material title                                             |
| `type`             | Enum             | LECTURE, ASSIGNMENT, ANNOUNCEMENT, EXAM, RESOURCE, READING |
| `description`      | String?          | Material description                                       |
| `url`              | String?          | Canvas URL                                                 |
| `fileUrl`          | String?          | Uploaded file URL                                          |
| `dueDate`          | DateTime?        | Due date for assignments/exams                             |
| `publishedAt`      | DateTime         | Publish timestamp                                          |
| `aiSummary`        | String?          | AI-generated summary                                       |
| `keyPoints`        | Json?            | Extracted key points                                       |
| `analyzed`         | Boolean          | Whether AI analyzed                                        |
| `createdAt`        | DateTime         | Creation timestamp                                         |
| `updatedAt`        | DateTime         | Last update timestamp                                      |

**Indexes**: `courseId`, `type`, `dueDate`

---

### Team Matching

#### `team_profiles`

GitHub-based technical profiles for team matching

| Column            | Type            | Description                |
| ----------------- | --------------- | -------------------------- |
| `id`              | String (CUID)   | Primary key                |
| `userId`          | String (unique) | Foreign key to users (1:1) |
| `githubUsername`  | String?         | GitHub username            |
| `githubAvatarUrl` | String?         | GitHub avatar              |
| `githubBio`       | String?         | GitHub bio                 |
| `publicRepos`     | Int             | Number of public repos     |
| `followers`       | Int             | GitHub followers           |
| `topLanguages`    | Json?           | Top programming languages  |
| `recentActivity`  | Int             | Activity score             |
| `techStack`       | String[]        | Tech stack tags            |
| `activityScore`   | Int             | Calculated activity score  |
| `projectCount`    | Int             | Number of projects         |
| `lastSyncAt`      | DateTime?       | Last GitHub sync           |
| `createdAt`       | DateTime        | Creation timestamp         |
| `updatedAt`       | DateTime        | Last update timestamp      |

**Indexes**: `userId`

---

#### `team_matches`

Team matching requests and connections

| Column          | Type          | Description                          |
| --------------- | ------------- | ------------------------------------ |
| `id`            | String (CUID) | Primary key                          |
| `courseId`      | String        | Foreign key to courses               |
| `requesterId`   | String        | User sending request                 |
| `matchedUserId` | String        | User being matched                   |
| `matchScore`    | Float         | Match percentage (0-100)             |
| `matchReasons`  | String[]      | Explanation of match                 |
| `status`        | Enum          | PENDING, ACCEPTED, DECLINED, EXPIRED |
| `createdAt`     | DateTime      | Creation timestamp                   |
| `updatedAt`     | DateTime      | Last update timestamp                |

**Unique**: `(courseId, requesterId, matchedUserId)`
**Indexes**: `courseId`, `requesterId`, `matchedUserId`, `status`

---

### AI Features

#### `quizzes`

| Column        | Type          | Description           |
| ------------- | ------------- | --------------------- |
| `id`          | String (CUID) | Primary key           |
| `courseId`    | String?       | Related course        |
| `materialId`  | String?       | Related material      |
| `userId`      | String?       | Quiz creator          |
| `title`       | String        | Quiz title            |
| `description` | String?       | Quiz description      |
| `createdAt`   | DateTime      | Creation timestamp    |
| `updatedAt`   | DateTime      | Last update timestamp |

**Indexes**: `courseId`, `materialId`

---

#### `quiz_questions`

| Column          | Type          | Description             |
| --------------- | ------------- | ----------------------- |
| `id`            | String (CUID) | Primary key             |
| `quizId`        | String        | Foreign key to quizzes  |
| `question`      | String        | Question text           |
| `options`       | String[]      | Multiple choice options |
| `correctAnswer` | Int           | Index of correct option |
| `explanation`   | String?       | Answer explanation      |
| `orderIndex`    | Int           | Question order          |

**Indexes**: `quizId`

---

#### `quiz_results`

| Column        | Type          | Description            |
| ------------- | ------------- | ---------------------- |
| `id`          | String (CUID) | Primary key            |
| `quizId`      | String        | Foreign key to quizzes |
| `userId`      | String        | Foreign key to users   |
| `score`       | Float         | Score percentage       |
| `answers`     | Json          | User's answers         |
| `timeTaken`   | Int?          | Time in seconds        |
| `completedAt` | DateTime      | Completion timestamp   |

**Indexes**: `quizId`, `userId`

---

#### `chat_sessions`

| Column       | Type          | Description           |
| ------------ | ------------- | --------------------- |
| `id`         | String (CUID) | Primary key           |
| `userId`     | String        | Foreign key to users  |
| `courseId`   | String?       | Related course        |
| `materialId` | String?       | Related material      |
| `title`      | String        | Session title         |
| `createdAt`  | DateTime      | Creation timestamp    |
| `updatedAt`  | DateTime      | Last update timestamp |

**Indexes**: `userId`, `courseId`

---

#### `chat_messages`

| Column      | Type          | Description                  |
| ----------- | ------------- | ---------------------------- |
| `id`        | String (CUID) | Primary key                  |
| `sessionId` | String        | Foreign key to chat_sessions |
| `role`      | Enum          | USER, ASSISTANT, SYSTEM      |
| `content`   | String        | Message content              |
| `createdAt` | DateTime      | Creation timestamp           |

**Indexes**: `sessionId`

---

### System

#### `notifications`

| Column      | Type          | Description                                 |
| ----------- | ------------- | ------------------------------------------- |
| `id`        | String (CUID) | Primary key                                 |
| `userId`    | String        | Recipient user ID                           |
| `type`      | Enum          | DEADLINE, TEAM_MATCH, COURSE_UPDATE, SYSTEM |
| `title`     | String        | Notification title                          |
| `message`   | String        | Notification message                        |
| `link`      | String?       | Related link                                |
| `read`      | Boolean       | Read status                                 |
| `createdAt` | DateTime      | Creation timestamp                          |

**Indexes**: `userId`, `read`

---

#### `audit_logs`

Security and compliance tracking

| Column       | Type          | Description        |
| ------------ | ------------- | ------------------ |
| `id`         | String (CUID) | Primary key        |
| `userId`     | String?       | Acting user        |
| `action`     | String        | Action type        |
| `resource`   | String?       | Resource type      |
| `resourceId` | String?       | Resource ID        |
| `details`    | Json?         | Additional details |
| `ipAddress`  | String?       | User IP address    |
| `createdAt`  | DateTime      | Action timestamp   |

**Indexes**: `userId`, `action`, `createdAt`

---

## 🔒 Security Features

### API Key Encryption

All user API keys (Canvas, OpenAI, GitHub) are encrypted using **AES-256-GCM** before storage:

```typescript
import { encrypt, decrypt } from '@/lib/db/encryption';

// Encrypting
const encrypted = encrypt(userApiKey);
await prisma.user.update({
  where: { id: userId },
  data: { canvasApiKey: encrypted },
});

// Decrypting
const user = await prisma.user.findUnique({ where: { id: userId } });
const apiKey = decrypt(user.canvasApiKey);
```

**Requirements**:

- Set `ENCRYPTION_SECRET` in environment variables
- Generate: `openssl rand -base64 32`

---

## 📝 Common Queries

### Get User's Courses with Material Count

```typescript
import { db } from '@/lib/db';

const courses = await db.courseEnrollment.findMany({
  where: { userId },
  include: {
    course: {
      include: {
        _count: {
          select: { materials: true },
        },
      },
    },
  },
});
```

### Get Upcoming Deadlines

```typescript
import { getUpcomingDeadlines } from '@/lib/db/helpers';

const deadlines = await getUpcomingDeadlines(userId, 7); // Next 7 days
```

### Find Team Matches

```typescript
import { getTeamMatchesForCourse } from '@/lib/db/helpers';

const matches = await getTeamMatchesForCourse(userId, courseId);
```

---

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
npm install @prisma/client
npm install -D prisma tsx
```

### 2. Configure Environment

```bash
# .env.local
DATABASE_URL="postgresql://user:password@host:5432/studyhub"
ENCRYPTION_SECRET="your-32-byte-secret"
```

### 3. Generate Prisma Client

```bash
npm run db:generate
```

### 4. Push Schema to Database

```bash
npm run db:push
```

### 5. Seed Development Data

```bash
npm run db:seed
```

### 6. Open Prisma Studio (Database GUI)

```bash
npm run db:studio
```

---

## 🔄 Migrations

### Create a New Migration

```bash
npm run db:migrate
# Follow prompts to name your migration
```

### Reset Database (Development Only)

```bash
npx prisma migrate reset
```

---

## 📊 Indexing Strategy

Indexes are created on:

- Primary keys (automatic)
- Foreign keys for join performance
- Frequently queried fields (`email`, `code`)
- Filter/sort fields (`dueDate`, `status`, `createdAt`)

---

## 🎯 Performance Considerations

1. **Connection Pooling**: Use Prisma connection pooling
2. **Query Optimization**: Use `select` to fetch only needed fields
3. **Caching**: Implement Redis caching for frequent queries
4. **Pagination**: Always paginate large result sets
5. **Indexes**: Add indexes for new query patterns

---

## 📖 References

- [Prisma Documentation](https://www.prisma.io/docs)
- [Neon Serverless Postgres](https://neon.tech/docs)
- [NextAuth.js Database Adapters](https://next-auth.js.org/adapters/prisma)
