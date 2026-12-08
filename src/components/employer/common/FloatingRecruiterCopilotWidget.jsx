import { useState, useRef, useEffect } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Lock,
  FileText,
  Mail,
  Minus,
} from 'lucide-react';
import { useEmployerPortal } from '../../../context/EmployerPortalContext';
import { pythonApiClient } from '../../../services/apiClient';
import { CareerLoaderMark } from '../../common/PageLoader';

const getCurrentTime = () =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const FloatingRecruiterCopilotWidget = () => {
  const { sidebarOpen, company, kpiStats, jobs } = useEmployerPortal() || {};
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'msg-welcome',
      sender: 'ai',
      time: getCurrentTime(),
      text: 'Hello! I am your Recruiter AI. I can help review your hiring pipeline, candidate matches, and interview planning. How can I help?',
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, isThinking]);

  const quickPrompts = [
    {
      id: 'quota',
      icon: Lock,
      label: 'Check Seats Quota',
      query: 'Check our current private seats quota and vacancy status.',
    },
    {
      id: 'shortlist',
      icon: Sparkles,
      label: 'Review Candidate Pipeline',
      query: 'Summarize applicant and skill-match counts by active job. Do not name or rank individual candidates.',
    },
    {
      id: 'draft',
      icon: FileText,
      label: 'Draft Job Description',
      query: 'Draft a quick job description for a Junior Full-Stack Intern.',
    },
    {
      id: 'invites',
      icon: Mail,
      label: 'Draft Interview Invites',
      query: 'Generate a professional interview invitation email template.',
    },
  ];

  const handleSendQuery = async (textToSend) => {
    const query = textToSend || inputText;
    if (!query.trim() || isThinking) return;

    const userMessage = {
      id: `usr-${messages.length + 1}`,
      sender: 'user',
      time: getCurrentTime(),
      text: query,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsThinking(true);

    try {
      const response = await pythonApiClient.post(
        '/api/copilot/chat',
        {
          message: query,
          role: 'recruiter',
          company: company?.name,
          kpiStats,
          jobs: Array.isArray(jobs)
            ? jobs.slice(0, 10).map((job) => ({
                title: job.title,
                department: job.department,
                status: job.status,
                totalSeats: job.totalSeats,
                filledSeats: job.filledSeats,
                applicantsCount: job.applicantsCount,
                highMatchCount: job.highMatchCount,
              }))
            : [],
          history: messages.slice(-6).map(({ sender, text }) => ({ sender, text })),
        },
      );
      const aiReply = response.data?.output || response.data?.text || response.data?.reply;
      if (!aiReply) {
        throw new Error('The AI service returned an empty response.');
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${messages.length + 2}`,
          sender: 'ai',
          time: getCurrentTime(),
          text: aiReply,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${messages.length + 2}`,
          sender: 'ai',
          time: getCurrentTime(),
          text: err.response?.data?.detail
            || err.response?.data?.message
            || 'Recruiter AI is unavailable. Check that the Python AI service is running and try again.',
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  if (sidebarOpen) return null;

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-30 pointer-events-auto max-w-[calc(100vw-1.5rem)]">
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2 xs:gap-2.5 px-3.5 py-2.5 xs:px-4 xs:py-3 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 hover:from-indigo-500 hover:to-violet-600 text-white font-semibold text-xs shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <div className="relative">
            <Bot className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <span>Recruiter AI</span>
          <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-bold">HR</span>
        </button>
      )}

      {isOpen && (
        <div className="w-[calc(100vw-1.5rem)] sm:w-[94vw] max-w-[420px] h-[480px] xs:h-[500px] max-h-[calc(100vh-5rem)] bg-white border border-slate-200/90 rounded-2xl shadow-2xl shadow-indigo-950/25 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="px-4 py-3.5 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white flex items-center justify-between shrink-0 border-b border-indigo-900/40">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 shadow-xs">
                <Bot className="w-4.5 h-4.5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-white leading-none">Smart Recruiter AI</h3>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 leading-none">
                  {company?.name || 'Employer workspace'} assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                title="Minimize AI Assistant"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                title="Close AI Assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-3 py-2 bg-slate-50 border-b border-slate-200/80 overflow-x-auto no-scrollbar flex items-center gap-1.5 shrink-0">
            {quickPrompts.map((p) => {
              const IconComp = p.icon;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSendQuery(p.query)}
                  className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-white hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 border border-slate-200/90 shadow-2xs transition-colors cursor-pointer"
                >
                  <IconComp className="w-3 h-3 text-indigo-600" />
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 min-h-0 p-4 overflow-y-auto space-y-3 bg-slate-50/50 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'ai' && (
                  <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                    <Sparkles className="w-3 h-3" />
                  </div>
                )}
                <div
                  className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-xs shadow-xs'
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs shadow-xs whitespace-pre-line'
                  }`}
                >
                  {m.text}
                  <span
                    className={`block text-[9px] mt-1.5 ${
                      m.sender === 'user' ? 'text-indigo-200 text-right' : 'text-slate-400'
                    }`}
                  >
                    {m.time}
                  </span>
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex items-center gap-2 text-slate-500 text-xs py-1">
                <CareerLoaderMark className="h-4 w-4" />
                <span>Recruiter AI is analyzing pipeline data...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendQuery();
            }}
            className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask about applicants, seats quota, or job drafting..."
              className="flex-1 bg-slate-100/80 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:bg-white transition-all"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isThinking}
              className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white transition-colors cursor-pointer shadow-xs"
              title="Send Message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default FloatingRecruiterCopilotWidget;
