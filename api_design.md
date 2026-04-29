# BuddyBot API Specification

## Authentication

| Method | Path | Request Body | Response Body | Auth |
|--------|------|-------------|---------------|------|
| POST | /api/signup | {email: string (required), password: string (required), name: string (required)} | {token: string, user: {id: UUID, email: string, name: string}} | No |
| POST | /api/auth/login | {email: string (required), password: string (required)} | {token: string, user: {id: UUID, email: string, name: string}} | No |
| GET | /api/auth/me | — | {user: {id: UUID, email: string, name: string}} | Bearer |

## Kid Profile

| Method | Path | Request Body | Response Body | Auth |
|--------|------|-------------|---------------|------|
| POST | /api/kid-profiles | {name: string (required), age: integer (required, 3-12), avatar: string (required)} | {id: UUID, name: string, age: integer, avatar: string, createdAt: ISO8601} | Bearer |
| GET | /api/kid-profiles | — | {profiles: {id: UUID, name: string, age: integer, avatar: string}[]} | Bearer |
| PATCH | /api/kid-profiles/:id | {name: string (optional), age: integer (optional), avatar: string (optional)} | {id: UUID, name: string, age: integer, avatar: string} | Bearer |

## Chat (Talk to Buddy)

| Method | Path | Request Body | Response Body | Auth |
|--------|------|-------------|---------------|------|
| POST | /api/chat | {kidProfileId: UUID (required), message: string (required)} | {reply: string, conversationId: UUID, topic: string} | Bearer |
| GET | /api/chat/history/:kidProfileId | query: ?conversationId=UUID&limit=integer&offset=integer | {messages: {id: UUID, role: string, content: string, createdAt: ISO8601}[], total: integer} | Bearer |

**POST /api/chat behavior:**
- Backend uses LLM with system prompt enforcing age-appropriate, educational, safe, encouraging responses tailored to the kid's age.
- System prompt: "You are BuddyBot, a friendly and fun educational companion for a [age]-year-old child named [name]. Use simple language appropriate for their age. Be encouraging, educational, and fun. Never include scary, violent, or inappropriate content. Keep responses concise (2-4 sentences). If asked about animals, colors, numbers, science, etc., provide fun educational facts."
- `topic` is extracted by the LLM (a 2-4 word summary of what the kid asked about, e.g. "Dinosaurs", "Planet Mars").
- Messages are stored in the database with the conversation context.
- A new conversationId is created per session (first message without conversationId) or continues existing one.

## Stories

| Method | Path | Request Body | Response Body | Auth |
|--------|------|-------------|---------------|------|
| POST | /api/stories/generate | {kidProfileId: UUID (required), topic: string (required)} | {id: UUID, title: string, content: string, topic: string, createdAt: ISO8601} | Bearer |
| GET | /api/stories/:kidProfileId | query: ?limit=integer&offset=integer | {stories: {id: UUID, title: string, topic: string, createdAt: ISO8601}[], total: integer} | Bearer |

**POST /api/stories/generate behavior:**
- `topic` is one of: "animals", "space", "adventure", "fairy-tales"
- Backend uses LLM with system prompt: "You are BuddyBot, a storyteller for a [age]-year-old child named [name]. Create a short, fun, educational story (150-250 words) about [topic]. Use simple vocabulary appropriate for their age. The story should be positive, imaginative, and have a gentle moral lesson. Never include scary or violent content. Include a clear beginning, middle, and end. Start with a fun title on the first line."
- Response `title` is extracted from the first line of LLM output, `content` is the rest.

## Session Tracking

| Method | Path | Request Body | Response Body | Auth |
|--------|------|-------------|---------------|------|
| POST | /api/sessions/heartbeat | {kidProfileId: UUID (required)} | {totalMinutesToday: integer, limitMinutes: integer, isLimitReached: boolean} | Bearer |
| GET | /api/sessions/usage/:kidProfileId | query: ?date=string (optional, YYYY-MM-DD, defaults to today) | {totalMinutesToday: integer, limitMinutes: integer, isLimitReached: boolean} | Bearer |

**POST /api/sessions/heartbeat behavior:**
- Called every 60 seconds by the frontend while kid is active on Talk or Story screens.
- Backend increments session time by 1 minute for the current day.
- Returns current usage so frontend can enforce time limits.

## Parental Controls

| Method | Path | Request Body | Response Body | Auth |
|--------|------|-------------|---------------|------|
| POST | /api/parent/verify-pin | {pin: string (required)} | {verified: boolean} | Bearer |
| PATCH | /api/parent/settings | {dailyLimitMinutes: integer (optional, one of 15/30/45/60), pin: string (optional, 4 digits)} | {dailyLimitMinutes: integer, pin: string} | Bearer |
| GET | /api/parent/settings | — | {dailyLimitMinutes: integer, pin: string} | Bearer |
| GET | /api/parent/recent-topics/:kidProfileId | query: ?limit=integer | {topics: {topic: string, type: string, createdAt: ISO8601}[]} | Bearer |

**GET /api/parent/recent-topics behavior:**
- Returns recent conversation topics and story topics, merged and sorted by time.
- `type` is either "chat" or "story".
- Default limit: 20.