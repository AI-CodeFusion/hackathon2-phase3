"""
AI Agent implementation using OpenAI Agents SDK.
"""
import os
from dotenv import load_dotenv
from typing import Dict, Any, Optional
from openai import OpenAI
from src.agents.tool_registry import tool_registry

# Load environment variables from .env file
load_dotenv()

# Initialize OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY") or "sk-fake-key-for-development")

async def process_chat_message(message: str, user_id: str, conversation_id: Optional[str] = None) -> Dict[str, Any]:
    """
    Process a chat message using the AI agent and available tools.
    
    Args:
        message: The natural language instruction from the user
        user_id: The ID of the user sending the message
        conversation_id: Optional existing conversation ID
        
    Returns:
        Response from the AI agent with the result of processing the message
    """
    try:
        # Prepare the tools for the agent
        tools = []
        for tool_name, tool_func in tool_registry.get_available_tools().items():
            # For simplicity, we'll define basic tool schemas
            # In a real implementation, you'd have more detailed schemas
            tools.append({
                "type": "function",
                "function": {
                    "name": tool_name,
                    "description": f"Tool to {tool_name.replace('_', ' ')}",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "user_id": {
                                "type": "string",
                                "description": "The user ID"
                            }
                        },
                        "required": ["user_id"]
                    }
                }
            })
        
        # Prepare the messages for the agent
        messages = [
            {
                "role": "system",
                "content": (
                    "You are a helpful assistant that manages tasks for users. "
                    "Use the available functions to perform task operations. "
                    "Always ensure the user_id is passed to any function calls."
                )
            },
            {
                "role": "user",
                "content": message
            }
        ]
        
        # Call the OpenAI API with the tools
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",  # Or gpt-4 if available
            messages=messages,
            tools=tools,
            tool_choice="auto"
        )
        
        # Process the response
        response_message = response.choices[0].message
        tool_calls = response_message.tool_calls
        
        # Execute any tool calls
        tool_results = []
        if tool_calls:
            for tool_call in tool_calls:
                function_name = tool_call.function.name
                function_args = eval(tool_call.function.arguments)  # In production, use json.loads
                
                # Add user_id if not present in arguments
                if 'user_id' not in function_args:
                    function_args['user_id'] = user_id
                
                # Get the tool function and execute it
                tool_func = tool_registry.get_tool(function_name)
                
                # Execute the tool asynchronously
                result = await tool_func(**function_args)
                tool_results.append({
                    "name": function_name,
                    "arguments": function_args,
                    "result": result
                })
        
        # Generate the final response
        final_response = response_message.content
        if not final_response:
            # If the agent didn't provide a direct response, generate one based on tool results
            if tool_results:
                final_response = "I've processed your request."
            else:
                final_response = "I couldn't understand your request. Please try rephrasing."
        
        # Return the response
        return {
            "response": final_response,
            "conversation_id": conversation_id or "new_conversation_id",  # In a real implementation, generate or retrieve actual conversation ID
            "tool_calls": tool_results,
            "status": "success"
        }
    except Exception as e:
        return {
            "response": f"Sorry, I encountered an error: {str(e)}",
            "conversation_id": conversation_id,
            "tool_calls": [],
            "status": "error"
        }