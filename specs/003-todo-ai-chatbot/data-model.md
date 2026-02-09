# Data Model: Todo AI Chatbot

## Overview
This document defines the data models required for the Todo AI Chatbot feature, extending existing models and adding new ones as needed.

## Task Model (Extended)
Extends the existing Task model with additional fields for AI interaction:

### Fields
- `task_id`: UUID - Unique identifier for the task
- `user_id`: UUID - Owner of the task (foreign key to User)
- `title`: String (max 255) - Task title
- `description`: Text - Detailed task description (optional)
- `completed`: Boolean - Indicates completion status
- `created_at`: DateTime - Timestamp of creation
- `updated_at`: DateTime - Timestamp of last update
- `ai_context`: JSON - Additional context for AI interaction (optional)

### Relationships
- Belongs to one User
- Part of one User's task collection

### Validation Rules
- Title is required and must be 1-255 characters
- User_id must reference an existing user
- Completed defaults to False

## Conversation Model (New)
Represents a chat conversation session:

### Fields
- `conversation_id`: UUID - Unique identifier for the conversation
- `user_id`: UUID - Associated user (foreign key to User)
- `created_at`: DateTime - Timestamp of creation
- `updated_at`: DateTime - Timestamp of last activity
- `metadata`: JSON - Additional conversation context (optional)

### Relationships
- Belongs to one User
- Contains many Messages

### Validation Rules
- User_id must reference an existing user
- Created_at is set automatically on creation

## Message Model (New)
Stores individual messages in a conversation:

### Fields
- `message_id`: UUID - Unique identifier for the message
- `conversation_id`: UUID - Associated conversation (foreign key to Conversation)
- `sender`: Enum ('user'|'assistant') - Indicates message sender
- `content`: Text - Message text content
- `timestamp`: DateTime - When the message was sent
- `tool_calls`: JSON - Any tools called during message processing (optional)
- `response_to`: UUID - Reference to the message this responds to (optional, for threading)

### Relationships
- Belongs to one Conversation
- Referenced by other Messages (for threading)

### Validation Rules
- Conversation_id must reference an existing conversation
- Sender must be either 'user' or 'assistant'
- Content is required

## State Transitions

### Task State Transitions
- `incomplete` → `completed` (when complete_task tool is called)
- `completed` → `incomplete` (when update_task tool sets completed=False)

### Conversation State Transitions
- `active` (when new message is added)
- `inactive` (after period of inactivity, determined by application logic)

## Indexes
- Task.user_id (for efficient user-specific queries)
- Conversation.user_id (for efficient user-specific queries)
- Message.conversation_id (for efficient conversation queries)
- Message.timestamp (for chronological ordering)