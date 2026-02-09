---
id: 1
title: Update project constitution for AI Chatbot
stage: constitution
date: 2026-02-05
surface: agent
model: Qwen
feature: none
branch: main
user: syed1
command: /sp.constitution
labels:
  - constitution
  - ai-chatbot
  - governance
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
tests: []
outcome: completed
evaluation: successful
---

# Update project constitution for AI Chatbot

## Original Prompt

```
$ARGUMENTS
```

## Response Summary

Updated the project constitution to reflect the requirements for Phase III: Todo AI Chatbot. The new constitution establishes non-negotiable rules, principles, and constraints that all agents must follow, including:

- Stateless server principle (all state in DB)
- No manual coding by humans
- Strict use of MCP tools for task operations
- AI agent must not access DB directly
- Follow OpenAI Agents SDK best practices
- Respect existing auth (Better Auth)
- No invented APIs, schemas, or tools
- Deterministic, debuggable behavior
- Clear error handling and confirmations

The constitution was updated from version 1.0.0 to 2.0.0 to reflect the major shift in focus from the Todo Full-Stack Web Application to the AI Chatbot implementation.

## Files Modified

- `.specify/memory/constitution.md` - Updated with new AI Chatbot-focused principles and constraints