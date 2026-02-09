import { useState, useEffect } from 'react';
import { apiClient } from '@/src/lib/api';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'assistant';
  timestamp: string;
}

export const useChat = (userId: string) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);

  // Load conversation history if we have a conversation ID
  useEffect(() => {
    if (conversationId) {
      // In a real implementation, we would load the conversation history
      // from the backend using the conversationId
    }
  }, [conversationId]);

  const sendMessage = async (message: string) => {
    try {
      // Add user message to the UI immediately
      const userMessage: Message = {
        id: Date.now().toString(),
        content: message,
        sender: 'user',
        timestamp: new Date().toISOString(),
      };
      
      setMessages(prev => [...prev, userMessage]);

      // Send the message to the backend
      const response = await apiClient.post(`/api/v1/users/${userId}/chat`, {
        message,
        conversation_id: conversationId,
      });

      // Update conversation ID if it's the first message
      if (!conversationId && response.data.conversation_id) {
        setConversationId(response.data.conversation_id);
      }

      // Add assistant response to the UI
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        content: response.data.response,
        sender: 'assistant',
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, assistantMessage]);

      return response.data;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  };

  return {
    messages,
    sendMessage,
  };
};