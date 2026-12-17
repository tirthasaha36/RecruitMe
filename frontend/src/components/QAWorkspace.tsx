import React, { useState } from 'react';
import { 
  MessageSquare, 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  Copy, 
  Check,
  AlertCircle
} from 'lucide-react';
import { api } from '../api';

interface QAWorkspaceProps {
  hasResume: boolean;
  resumeFile: File | null;
  role: string;
}

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export const QAWorkspace: React.FC<QAWorkspaceProps> = ({ hasResume, resumeFile, role }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'bot',
      text: 'Hello! I have indexed the candidate\'s resume. Ask me anything about their background, skills, achievements, or project experience.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const suggestedQuestions = [
    "What is the candidate's most recent role and key impact?",
    "How many years of experience does the candidate have with Python?",
    "What educational qualifications and certifications do they hold?",
    "Has the candidate worked with Kubernetes or Cloud infrastructure?",
    "Summarize their most impactful leadership or project achievements."
  ];

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const answer = await api.askQuestion(textToSend, undefined, resumeFile, role);
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (err: any) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: `Error retrieving answer: ${err?.response?.data?.detail || err.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!hasResume) {
    return (
      <div className="text-center py-20 px-4 bg-[#162b33]/60 rounded-3xl border border-[#90AEAD]/20 backdrop-blur-xl">
        <div className="w-16 h-16 rounded-2xl bg-[#E64833]/15 text-[#E64833] flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-[#FBE9D0] mb-2">Resume Not Loaded</h3>
        <p className="text-[#90AEAD] max-w-md mx-auto text-sm">
          Please upload and analyze a resume first to enable candidate Q&A.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      {/* Header */}
      <div className="stripe-card-dark p-6 border border-[#90AEAD]/25 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#FBE9D0] flex items-center gap-2.5">
            <MessageSquare className="w-6 h-6 text-[#E64833]" />
            Resume Q&A
          </h2>
          <p className="text-xs text-[#90AEAD] mt-1">
            Query specific details, years of experience, or verify candidate qualifications instantly.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#90AEAD]/15 text-[#90AEAD] border border-[#90AEAD]/30">
          ● Semantic Search Active
        </span>
      </div>

      {/* Suggested Quick Prompt Chips */}
      <div className="space-y-2">
        <span className="text-xs font-bold text-[#90AEAD] uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#E64833]" /> Suggested Prompts
        </span>
        <div className="flex flex-wrap gap-2">
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              disabled={isLoading}
              className="text-xs px-3.5 py-2 rounded-xl bg-[#162b33]/90 hover:bg-[#244855] text-[#FBE9D0] border border-[#90AEAD]/20 hover:border-[#E64833]/40 transition-all text-left disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Message Chat Container */}
      <div className="stripe-card-dark p-6 border border-[#90AEAD]/25 min-h-[420px] flex flex-col justify-between space-y-6">
        
        {/* Messages List */}
        <div className="space-y-4 overflow-y-auto max-h-[500px] pr-2">
          {messages.map((msg) => {
            const isBot = msg.sender === 'bot';
            return (
              <div
                key={msg.id}
                className={`flex items-start space-x-3 ${isBot ? '' : 'flex-row-reverse space-x-reverse'}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs shrink-0 shadow-md ${
                    isBot
                      ? 'bg-gradient-to-tr from-[#E64833] to-[#874F41] text-[#FBE9D0]'
                      : 'bg-[#244855] text-[#FBE9D0]'
                  }`}
                >
                  {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div
                  className={`relative group max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                    isBot
                      ? 'bg-[#14242c]/95 text-[#FBE9D0] border border-[#90AEAD]/20'
                      : 'bg-[#E64833] text-[#FBE9D0]'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  
                  <div className="mt-1.5 flex items-center justify-between gap-4 text-[10px] text-[#90AEAD]">
                    <span>{msg.timestamp}</span>
                    {isBot && (
                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-[#FBE9D0]"
                        title="Copy text"
                      >
                        {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-[#90AEAD]" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#E64833] to-[#874F41] text-[#FBE9D0] flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-[#14242c]/90 border border-[#90AEAD]/20 text-xs text-[#90AEAD] flex items-center space-x-2">
                <span className="inline-block w-2 h-2 rounded-full bg-[#E64833] animate-pulse" />
                <span>Reading relevant resume sections & generating response...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative flex items-center"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Type your question about the candidate's resume..."
            disabled={isLoading}
            className="w-full px-4 py-3.5 pr-14 rounded-2xl bg-[#14242c] border border-[#90AEAD]/30 text-[#FBE9D0] text-sm focus:outline-none focus:ring-2 focus:ring-[#E64833] focus:border-transparent placeholder-[#90AEAD]/60 transition-all shadow-inner"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim() || isLoading}
            className="absolute right-2.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#E64833] to-[#874F41] hover:from-[#f06c5b] hover:to-[#a05f50] text-[#FBE9D0] text-xs font-bold transition-all disabled:opacity-40"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
};
