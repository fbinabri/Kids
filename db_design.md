# BuddyBot Database Schema

## Entity: User
| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| email | String | Unique, required |
| password | String | bcrypt hashed, required |
| name | String | Required |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto-updated |

## Entity: ParentSettings
| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| userId | UUID | FK → User.id, Unique, ON DELETE CASCADE |
| pin | String | Required, default "1234" |
| dailyLimitMinutes | Integer | Required, default 30 |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto-updated |

**Relation:** User 1:1 ParentSettings. Created automatically on user signup.

## Entity: KidProfile
| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| userId | UUID | FK → User.id, ON DELETE CASCADE |
| name | String | Required |
| age | Integer | Required (3-12) |
| avatar | String | Required (bear/cat/bunny/dog/owl/fox) |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto-updated |

**Relation:** User 1:N KidProfile.
**Index:** (userId)

## Entity: Conversation
| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| kidProfileId | UUID | FK → KidProfile.id, ON DELETE CASCADE |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto-updated |

**Relation:** KidProfile 1:N Conversation.
**Index:** (kidProfileId)

## Entity: Message
| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| conversationId | UUID | FK → Conversation.id, ON DELETE CASCADE |
| role | String | Required ("user" or "assistant") |
| content | String | Required (text content) |
| topic | String | Nullable (extracted topic summary, set on assistant messages) |
| createdAt | DateTime | Auto |

**Relation:** Conversation 1:N Message.
**Index:** (conversationId, createdAt)

## Entity: Story
| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| kidProfileId | UUID | FK → KidProfile.id, ON DELETE CASCADE |
| title | String | Required |
| content | String | Required (full story text) |
| topic | String | Required (animals/space/adventure/fairy-tales) |
| createdAt | DateTime | Auto |

**Relation:** KidProfile 1:N Story.
**Index:** (kidProfileId, createdAt)

## Entity: SessionLog
| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| kidProfileId | UUID | FK → KidProfile.id, ON DELETE CASCADE |
| date | String | Required (YYYY-MM-DD format) |
| totalMinutes | Integer | Required, default 0 |
| updatedAt | DateTime | Auto-updated |

**Relation:** KidProfile 1:N SessionLog (one per day).
**Index:** (kidProfileId, date) UNIQUE — ensures one record per kid per day.

## Relationships Summary
```
User 1:1 ParentSettings
User 1:N KidProfile
KidProfile 1:N Conversation
Conversation 1:N Message
KidProfile 1:N Story
KidProfile 1:N SessionLog
```