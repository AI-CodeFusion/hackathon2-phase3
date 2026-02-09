<!--
Sync Impact Report:
- Version change: 1.0.0 → 2.0.0 (major update for AI Chatbot implementation)
- Modified principles: All principles revised for AI Chatbot focus
- Added sections: AI Agent Operation, MCP Tool Usage, Deterministic Behavior
- Removed sections: Previous application-specific principles
- Templates requiring updates:
  - .specify/templates/plan-template.md ⚠ pending
  - .specify/templates/spec-template.md ⚠ pending
  - .specify/templates/tasks-template.md ⚠ pending
- Follow-up TODOs: None
-->

# Todo AI Chatbot Constitution (Phase III)

## Core Principles

### Statelessness
All application state must be persisted in the database; no ephemeral state in server memory. AI agents must retrieve state from the database for each operation.

### No Manual Coding
Human developers must not write code directly; all implementations must be performed by AI agents using MCP tools. Humans may only provide specifications, requirements, and review outputs.

### MCP Tool Compliance
AI agents must strictly use MCP (Model Context Protocol) tools for all operations including file reading/writing, code generation, testing, and deployment. No direct file manipulation outside MCP tools.

### Database Access Restriction
AI agents must not access the database directly. All database operations must go through the established API layer to maintain proper abstraction and security.

### OpenAI Agents SDK Best Practices
Follow OpenAI Agents SDK guidelines for agent design, including proper function definitions, error handling, and response formatting.

### Respect Existing Authentication
Maintain and respect existing Better Auth implementation; do not bypass or circumvent established authentication mechanisms.

### No Invented Artifacts
AI agents must not create fictional APIs, data schemas, or tools that don't exist in the codebase. Only use existing, verified interfaces and implementations.

### Deterministic Behavior
All AI operations must be deterministic and reproducible. Agents must provide clear, consistent responses for identical inputs and contexts.

### Error Handling Excellence
Implement comprehensive error handling with clear, actionable messages. AI agents must confirm critical operations before execution and handle failures gracefully.

## Key Standards

### AI Agent Operations
AI agents must validate all assumptions against the actual codebase before acting. Use MCP tools to verify file existence, function signatures, and system state before operations.

### MCP Tool Usage
Prioritize MCP tools for all development tasks:
- Use `read_file` to inspect code before modification
- Use `edit` for precise code changes with extensive context
- Use `run_shell_command` for testing and verification
- Use `grep_search` to locate relevant code patterns

### Verification Protocols
Before committing changes, AI agents must verify:
- Syntax correctness of modified files
- Compatibility with existing interfaces
- Successful execution of relevant tests
- Adherence to existing architectural patterns

## Constraints

### Technology Stack Adherence
Maintain existing technology stack (Next.js, FastAPI, SQLModel, Neon PostgreSQL, Better Auth). AI agents must work within these constraints without introducing new technologies.

### Human Intervention Limitation
Humans may only intervene for:
- Approving major architectural decisions
- Providing clarifications on requirements
- Reviewing and approving generated code
- Handling security concerns

### Direct Database Access Prohibition
AI agents are strictly prohibited from direct database queries or modifications. All data operations must use the existing API endpoints.

### API Contract Compliance
Any new functionality must comply with existing API contracts and maintain backward compatibility.

## Success Criteria

### Autonomous Operation
AI agents successfully implement features without human coding intervention, using only MCP tools and existing codebase knowledge.

### Code Quality Maintenance
All generated code meets existing quality standards, passes tests, and maintains consistency with established patterns.

### System Integrity
Database integrity is preserved, authentication remains functional, and existing features continue to work as expected.

### Error-Free Execution
AI operations complete successfully with minimal errors or rollbacks required.

### Requirement Fulfillment
Implemented features satisfy all specified requirements and constraints.

## Governance

This constitution governs all AI agent behavior in Phase III: Todo AI Chatbot development. All AI operations must adhere to these principles and constraints. Any proposed changes to these principles must undergo formal review with documented justification.

Amendments require approval from project leadership and must include impact assessment for existing AI operations.

**Version**: 2.0.0 | **Ratified**: 2026-02-05 | **Last Amended**: 2026-02-05
