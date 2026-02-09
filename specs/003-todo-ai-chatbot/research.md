# Research: Todo AI Chatbot

## Overview
This document captures research findings for the Todo AI Chatbot feature implementation, resolving all technical unknowns identified during planning.

## Decision: MCP Tools Implementation Approach
**Rationale**: The constitution requires strict use of MCP (Model Context Protocol) tools for all operations. The AI agent must interact with the system through these tools rather than direct database access.

**Alternatives considered**:
- Direct database access (rejected - violates constitution)
- API endpoint calls from agent (rejected - increases complexity and latency)
- MCP tools (selected - compliant with constitution and efficient)

## Decision: AI Agent Framework Selection
**Rationale**: The OpenAI Agents SDK provides the necessary tools for creating conversational AI agents that can use functions (MCP tools) to interact with the system.

**Alternatives considered**:
- Custom AI implementation (rejected - reinventing existing solutions)
- LangChain agents (rejected - adds unnecessary complexity)
- OpenAI Agents SDK (selected - fits requirements and ecosystem)

## Decision: Conversation State Management
**Rationale**: The system must maintain a stateless architecture where each request contains all necessary context. Conversations are reconstructed from stored messages rather than maintaining server-side session state.

**Alternatives considered**:
- Server-side session storage (rejected - violates statelessness principle)
- Client-side storage (rejected - security concerns and complexity)
- Database-reconstructed conversations (selected - compliant with statelessness principle)

## Decision: Authentication Integration
**Rationale**: The system must respect existing Better Auth implementation without bypassing or circumventing established authentication mechanisms.

**Alternatives considered**:
- Separate authentication for chat (rejected - creates inconsistency)
- Direct integration with existing auth (selected - maintains consistency)

## Decision: Frontend Chat Interface
**Rationale**: Using ChatKit for the frontend provides a standardized, well-designed chat interface that can be integrated with the backend API.

**Alternatives considered**:
- Custom-built chat interface (rejected - more time-consuming and potentially inconsistent)
- Third-party chat widget (rejected - may not integrate well with existing UI)
- ChatKit (selected - provides good UX and integration capabilities)