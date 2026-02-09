# API Contract: Todo AI Chatbot

## Chat Endpoint
```
POST /api/v1/users/{user_id}/chat
```

### Description
Enables users to interact with the AI chatbot to manage their tasks through natural language.

### Request Parameters
- `user_id` (path): UUID - The ID of the user initiating the chat

### Request Headers
- `Authorization`: Bearer {jwt_token} - Valid JWT token for authentication

### Request Body
```json
{
  "message": "Natural language instruction",
  "conversation_id": "optional existing conversation ID"
}
```

### Response Codes
- `200 OK`: Successfully processed the chat message
- `400 Bad Request`: Invalid request format or parameters
- `401 Unauthorized`: Invalid or missing authentication token
- `403 Forbidden`: User attempting to access another user's data
- `404 Not Found`: User or conversation not found
- `500 Internal Server Error`: Unexpected server error

### Response Body (200 OK)
```json
{
  "response": "AI-generated response",
  "conversation_id": "unique conversation identifier",
  "tool_calls": [
    {
      "name": "tool_name",
      "arguments": {},
      "result": {}
    }
  ],
  "status": "success"
}
```

### Response Body (Error Cases)
```json
{
  "detail": "Error message explaining the issue"
}
```

### Authentication
- Requires valid JWT token in Authorization header
- Validates user access to their own data only
- Uses existing Better Auth implementation

### Rate Limiting
- Requests limited to prevent abuse (TBD: specific limits)

### Examples

#### Request
```
POST /api/v1/users/123e4567-e89b-12d3-a456-426614174000/chat
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "message": "Add a task to buy groceries",
  "conversation_id": null
}
```

#### Response
```
HTTP/1.1 200 OK
Content-Type: application/json

{
  "response": "I've added the task 'buy groceries' to your list.",
  "conversation_id": "abcde123-4567-8901-fedc-ba9876543210",
  "tool_calls": [
    {
      "name": "add_task",
      "arguments": {
        "title": "buy groceries",
        "user_id": "123e4567-e89b-12d3-a456-426614174000"
      },
      "result": {
        "task_id": "fghij567-8901-2345-ghij-klmn98765432",
        "title": "buy groceries",
        "completed": false
      }
    }
  ],
  "status": "success"
}
```