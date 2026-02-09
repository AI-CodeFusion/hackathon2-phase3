'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/src/hooks/use-auth';
import ChatInterface from '@/src/components/chat/chat-interface';

const ChatPage = () => {
  const { user, isAuthenticated } = useAuth();
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      setUserId(user.id);
    }
  }, [isAuthenticated, user]);

  if (!isAuthenticated || !userId) {
    return <div>Please log in to access the chat</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Task Management Chat</h1>
      <ChatInterface userId={userId} />
    </div>
  );
};

export default ChatPage;