# Quickstart Guide: Todo AI Chatbot

## Overview
This guide provides a quick introduction to setting up and running the Todo AI Chatbot feature.

## Prerequisites
- Python 3.11+
- Node.js 18+
- Existing backend services running (database, auth)
- OpenAI API key
- Frontend development server

## Setup Steps

### 1. Backend Configuration
1. Ensure the database schema includes the new Conversation and Message models
2. Add the new chat endpoint to the API router
3. Configure the AI agent with your OpenAI API key
4. Verify MCP tools are registered and functioning

### 2. Environment Variables
Set these environment variables in your backend:
```
OPENAI_API_KEY=your_openai_api_key
```

### 3. Frontend Integration
1. Install ChatKit dependencies if not already present
2. Add the chat interface to the dashboard
3. Connect the frontend to the new chat API endpoint

### 4. Run the Services
1. Start the backend server
2. Start the frontend development server
3. Access the chat interface through the dashboard

## Basic Usage
1. Navigate to the dashboard chat interface
2. Authenticate with your existing credentials
3. Start chatting with the AI assistant to manage your tasks
4. Examples:
   - "Add a task to buy groceries"
   - "Mark the meeting task as complete"
   - "Show me my incomplete tasks"
   - "Delete the old task"

## Troubleshooting
- If the AI doesn't respond, check that the OpenAI API key is correctly configured
- If authentication fails, verify your JWT token is valid
- If tasks aren't updating, confirm the MCP tools are properly connected