import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { chatApi } from '../services/apiService';

const CareerChatContext = createContext(null);

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message ||
  error.response?.data?.detail ||
  error.message ||
  fallback;

export const CareerChatProvider = ({ children }) => {
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [isThinking, setIsThinking] = useState(false);
  const [typingStatus, setTypingStatus] = useState('');

  useEffect(() => {
    let active = true;

    chatApi.getSessions()
      .then((records) => {
        if (!Array.isArray(records)) {
          throw new Error('Chat history response was invalid.');
        }
        if (!active) return;

        const loadedSessions = records
          .map((session) => ({
            ...session,
            id: session.sessionId,
            persisted: true,
            messages: Array.isArray(session.messages)
              ? session.messages.filter((message) =>
                  message.sender === 'user' ||
                  (message.sender === 'ai' &&
                    typeof message.source === 'string' &&
                    message.source.startsWith('groq_'))
                )
              : [],
          }))
          .filter((session) => session.messages.length > 0);
        const loadedIds = new Set(loadedSessions.map((session) => session.id));
        setSessions((previous) => [
          ...previous.filter((session) => !loadedIds.has(session.id)),
          ...loadedSessions,
        ]);
        setActiveSessionId((current) => current || loadedSessions[0]?.id || null);
      })
      .catch((error) => {
        if (active) {
          toast.error(getErrorMessage(error, 'Could not load chat history.'));
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const currentSession = sessions.find((session) => session.id === activeSessionId) || null;
  const messages = useMemo(
    () => currentSession?.messages || [],
    [currentSession]
  );

  const sendMessage = useCallback(async (text) => {
    if (!text?.trim() || isThinking) return;

    const trimmed = text.trim();
    const sessionId = activeSessionId || `session-${Date.now()}`;
    const pendingMessageId = `msg-user-${Date.now()}`;
    const pendingMessage = {
      id: pendingMessageId,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setActiveSessionId(sessionId);
    setSessions((previous) => {
      const existing = previous.find((session) => session.id === sessionId);
      const updatedSession = {
        id: sessionId,
        title: existing?.title || trimmed.slice(0, 28),
        persisted: existing?.persisted || false,
        messages: [...(existing?.messages || []), pendingMessage],
      };
      return existing
        ? previous.map((session) => session.id === sessionId ? updatedSession : session)
        : [updatedSession, ...previous];
    });

    setIsThinking(true);
    setTypingStatus('Waiting for AI response...');

    try {
      const result = await chatApi.sendMessage(sessionId, trimmed);
      if (!result?.userMessage?.text || !result?.message?.text) {
        throw new Error('AI service returned an invalid response.');
      }

      setSessions((previous) => previous.map((session) => session.id === sessionId
        ? {
            ...session,
            title: result.title || session.title,
            persisted: true,
            messages: [
              ...session.messages.filter((message) => message.id !== pendingMessageId),
              result.userMessage,
              result.message,
            ],
          }
        : session));
    } catch (error) {
      setSessions((previous) => previous.map((session) => session.id === sessionId
        ? {
            ...session,
            messages: session.messages.filter((message) => message.id !== pendingMessageId),
          }
        : session));
      toast.error(getErrorMessage(error, 'AI response failed. Please try again.'));
    } finally {
      setIsThinking(false);
      setTypingStatus('');
    }
  }, [activeSessionId, isThinking]);

  const createNewSession = useCallback(() => {
    const newSession = {
      id: `session-${Date.now()}`,
      title: 'New Advisory Chat',
      createdAt: new Date().toISOString(),
      persisted: false,
      messages: [],
    };

    setSessions((previous) => [newSession, ...previous]);
    setActiveSessionId(newSession.id);
  }, []);

  const deleteSession = useCallback(async (sessionId) => {
    const session = sessions.find((item) => item.id === sessionId);
    if (!session) return;

    try {
      if (session.persisted) await chatApi.deleteSession(sessionId);
      const remaining = sessions.filter((item) => item.id !== sessionId);
      setSessions(remaining);
      if (activeSessionId === sessionId) {
        setActiveSessionId(remaining[0]?.id || null);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete chat history.'));
    }
  }, [activeSessionId, sessions]);

  const clearCurrentChat = useCallback(async () => {
    const session = sessions.find((item) => item.id === activeSessionId);
    if (!session) return;

    try {
      if (session.persisted) {
        await chatApi.saveSession({
          sessionId: session.id,
          title: session.title,
          messages: [],
        });
      }
      setSessions((previous) => previous.map((item) => item.id === session.id
        ? { ...item, messages: [] }
        : item));
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not clear this conversation.'));
    }
  }, [activeSessionId, sessions]);

  const contextValue = useMemo(() => ({
    sessions,
    activeSessionId,
    currentSession,
    messages,
    isThinking,
    typingStatus,
    sendMessage,
    createNewSession,
    selectSession: setActiveSessionId,
    deleteSession,
    clearCurrentChat,
  }), [
    sessions,
    activeSessionId,
    currentSession,
    messages,
    isThinking,
    typingStatus,
    sendMessage,
    createNewSession,
    deleteSession,
    clearCurrentChat,
  ]);

  return (
    <CareerChatContext.Provider value={contextValue}>
      {children}
    </CareerChatContext.Provider>
  );
};

export const useCareerChat = () => {
  const context = useContext(CareerChatContext);
  if (!context) {
    throw new Error('useCareerChat must be used within a CareerChatProvider');
  }
  return context;
};

export default CareerChatContext;
