# Implementation Plan: Todo AI Chatbot

**Branch**: `003-todo-ai-chatbot` | **Date**: 2026-02-05 | **Spec**: [link to spec.md](spec.md)
**Input**: Feature specification from `/specs/003-todo-ai-chatbot/spec.md`

**Note**: This template is filled in by the `/sp.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

The Todo AI Chatbot feature enables users to manage their tasks through natural language interactions. The implementation follows an agentic dev stack approach with five key milestones: Database enhancements, MCP Server implementation, AI Agent integration, Chat API development, and Frontend ChatKit integration. The system maintains statelessness and integrates with existing authentication and data models.

## Technical Context

**Language/Version**: Python 3.11, TypeScript/JavaScript ES2022
**Primary Dependencies**: FastAPI, OpenAI Agents SDK, SQLModel, Better Auth, Next.js 16+, ChatKit
**Storage**: PostgreSQL (Neon Serverless), with existing Task model extended for AI interaction
**Testing**: pytest for backend, Jest/React Testing Library for frontend
**Target Platform**: Web application (browser-based)
**Project Type**: Web (frontend + backend)
**Performance Goals**: <3 second response time for chat interactions, 90% accuracy in interpreting common task management requests
**Constraints**: Must maintain backward compatibility with existing API, follow existing authentication patterns, no direct database access by AI agents
**Scale/Scope**: Support existing user base with addition of AI chat functionality

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- ✅ Statelessness: All state will be persisted in database; no ephemeral server state
- ✅ No Manual Coding: Implementation will be done by AI agents using MCP tools
- ✅ MCP Tool Compliance: All operations will use MCP tools as required
- ✅ Database Access Restriction: AI agents will access data only through existing API layer
- ✅ OpenAI Agents SDK Best Practices: Following guidelines for agent design
- ✅ Respect Existing Authentication: Using existing Better Auth implementation
- ✅ No Invented Artifacts: Using only existing interfaces and implementations
- ✅ Deterministic Behavior: Ensuring reproducible operations
- ✅ Error Handling Excellence: Implementing comprehensive error handling

## Project Structure

### Documentation (this feature)

```text
specs/003-todo-ai-chatbot/
├── plan.md              # This file (/sp.plan command output)
├── research.md          # Phase 0 output (/sp.plan command)
├── data-model.md        # Phase 1 output (/sp.plan command)
├── quickstart.md        # Phase 1 output (/sp.plan command)
├── contracts/           # Phase 1 output (/sp.plan command)
└── tasks.md             # Phase 2 output (/sp.tasks command - NOT created by /sp.plan)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models/
│   │   ├── task.py          # Extended with AI interaction fields
│   │   ├── conversation.py  # New model for chat conversations
│   │   └── message.py       # New model for chat messages
│   ├── services/
│   │   ├── task_service.py
│   │   ├── conversation_service.py
│   │   └── message_service.py
│   ├── api/
│   │   ├── deps.py
│   │   ├── v1/
│   │   │   ├── api_router.py
│   │   │   └── chat_router.py  # New router for chat endpoint
│   │   └── chat/
│   │       └── chat_endpoints.py  # New chat API endpoints
│   └── agents/
│       ├── ai_agent.py      # AI agent implementation
│       ├── tool_registry.py # MCP tools registry
│       └── tools/           # MCP tools implementation
│           ├── add_task_tool.py
│           ├── list_tasks_tool.py
│           ├── complete_task_tool.py
│           ├── delete_task_tool.py
│           └── update_task_tool.py
└── tests/
    ├── unit/
    ├── integration/
    └── contract/

frontend/
├── src/
│   ├── app/
│   │   └── dashboard/
│   │       └── chat/        # New chat page
│   ├── components/
│   │   └── chat/
│   │       ├── chat-interface.tsx  # ChatKit integration
│   │       ├── message-history.tsx
│   │       └── input-area.tsx
│   ├── hooks/
│   │   └── use-chat.ts     # Chat-specific hook
│   └── lib/
│       └── api.ts          # Extended with chat API calls
└── tests/
    ├── unit/
    └── integration/
```

**Structure Decision**: Selected web application structure with backend API and frontend components. The implementation extends the existing backend and frontend structures with new components for the AI chat functionality.

## Milestones

### Milestone 1: Database Enhancements
- Extend existing Task model with AI interaction fields
- Create Conversation model to represent chat sessions
- Create Message model to store individual messages
- Update database schema and migration files

### Milestone 2: MCP Server Implementation
- Implement MCP tools for task operations (add_task, list_tasks, complete_task, delete_task, update_task)
- Create tool registry to manage available tools
- Ensure tools follow constitutional constraints (no direct DB access)

### Milestone 3: AI Agent Integration
- Integrate OpenAI Agents SDK
- Implement AI agent that uses MCP tools
- Define agent behavior rules for tool usage, confirmations, and error handling

### Milestone 4: Chat API Development
- Create new chat endpoint POST /api/v1/users/{user_id}/chat
- Implement authentication validation
- Connect API to AI agent and database models
- Handle conversation state management

### Milestone 5: Frontend ChatKit Integration
- Integrate ChatKit UI component
- Implement chat interface in dashboard
- Connect frontend to chat API
- Handle authentication and user context

## Dependencies

- Existing backend API and database
- Better Auth for authentication
- OpenAI Agents SDK
- MCP tools infrastructure
- Frontend ChatKit implementation

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (None) | (Not Applicable) | (Not Applicable) |
