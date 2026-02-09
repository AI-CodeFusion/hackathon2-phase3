'use client';

import { useState, useRef, useEffect } from 'react';
import MessageHistory from './message-history';
import InputArea from './input-area';
import { useChat } from '@/src/hooks/use-chat';

interface ChatInterfaceProps {
  userId: string;
}

const ChatInterface = ({ userId }: ChatInterfaceProps) => {
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { messages, sendMessage } = useChat(userId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    // Add user message to the UI immediately
    const userMessage = {
      id: Date.now().toString(),
      content: inputValue,
      sender: 'user',
      timestamp: new Date().toISOString(),
    };
    
    // Clear input
    setInputValue('');
    setIsLoading(true);

    try {
      // Send message to backend
      await sendMessage(inputValue);
    } catch (error) {
      console.error('Error sending message:', error);
      // In a real app, you might want to show an error message to the user
    } finally {
      setIsLoading(false);
    }
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col h-[600px] border rounded-lg overflow-hidden shadow-lg">
      <div className="flex-grow overflow-y-auto p-4 bg-gray-50">
        <MessageHistory messages={messages} />
        <div ref={messagesEndRef} />
      </div>
      <div className="border-t p-4 bg-white">
        <form onSubmit={handleSubmit}>
          <InputArea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isLoading}
            onSubmit={handleSubmit}
          />
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;