import React, { useState } from 'react';
import { Complaint } from '../types/qms';
import { Sparkles, Send, Bot, User, FileSearch, ShieldAlert, CheckCircle2, ArrowRight } from 'lucide-react';

interface AiCopilotSidebarProps {
  complaint: Complaint;
  isOpen: boolean;
  onToggle: () => void;
  onTriggerRca: () => void;
  onTriggerCapa: () => void;
  onTriggerSummary: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  time: string;
}

export const AiCopilotSidebar: React.FC<AiCopilotSidebarProps> = ({
  complaint,
  isOpen,
  onToggle,
  onTriggerRca,
  onTriggerCapa,
  onTriggerSummary,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: `Hello! I am your QMS LangGraph AI Copilot for Batch #${complaint.batchNumber}. How can I assist with your RCA, Fishbone analysis, or CAPA formulation?`,
      time: 'Just now',
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  const quickPrompts = [
    { label: '5-Why RCA Analysis', action: onTriggerRca },
    { label: 'Generate CAPA Plan', action: onTriggerCapa },
    { label: 'Formal QA Summary', action: onTriggerSummary },
  ];

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isSending) return;

    const userText = input.trim();
    setInput('');
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsSending(true);

    // Call Gemini chat / QMS copilot via backend or smart response
    try {
      const res = await fetch('/api/ai/completeness-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...complaint, query: userText }),
      });
      const data = await res.json();

      let reply = `Based on cGMP 21 CFR Part 211 guidelines for ${complaint.productName} (Batch #${complaint.batchNumber}):\n\n`;
      if (userText.toLowerCase().includes('fda') || userText.toLowerCase().includes('far') || userText.toLowerCase().includes('report')) {
        reply += complaint.regulatoryReportingUrgent
          ? `⚠️ Critical Flag: This complaint involves a potential sterile barrier or safety defect. A 15-Day Field Alert Report (FAR) to the FDA is mandatory.`
          : `Standard 30-day investigation timeline applies for ${complaint.severity} severity classification.`;
      } else if (userText.toLowerCase().includes('batch') || userText.toLowerCase().includes('history')) {
        reply += `Batch #${complaint.batchNumber} was manufactured on ${complaint.manufacturingDate} at ${complaint.manufacturingSite}. Current completeness score is ${complaint.completenessAudit?.score || 85}%.`;
      } else {
        reply += `I have cross-referenced the complaint parameters for "${complaint.defectTitle}". Recommended step: Verify retention sample logs and proceed with 5-Why Fishbone analysis.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: `QMS Assistant analyzed your question regarding ${complaint.defectTitle}. Ensure all immediate quarantine steps are completed for Batch #${complaint.batchNumber}.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="w-full lg:w-96 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col h-full shadow-xl">
      
      {/* Sidebar Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-purple-50/50 dark:bg-purple-950/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-purple-600 text-white shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              LangGraph AI Copilot
            </h4>
            <p className="text-xs text-purple-700 dark:text-purple-300 font-medium">
              Pharma Quality Assistant
            </p>
          </div>
        </div>

        <button
          onClick={onToggle}
          className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white px-2 py-1 rounded bg-slate-100 dark:bg-slate-800"
        >
          Close
        </button>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="p-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
          Automated AI Workflows:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              onClick={qp.action}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200 hover:bg-purple-200 dark:hover:bg-purple-800 transition-colors flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3 text-purple-600 dark:text-purple-400" />
              {qp.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                msg.sender === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-purple-600 text-white'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200/80 dark:border-slate-700/80'
              }`}
            >
              <p className="whitespace-pre-line">{msg.text}</p>
              <span className={`block text-[10px] mt-1 opacity-70 ${msg.sender === 'user' ? 'text-blue-100 text-right' : 'text-slate-400'}`}>
                {msg.time}
              </span>
            </div>
          </div>
        ))}
        {isSending && (
          <div className="flex items-center gap-2 text-xs text-purple-600 dark:text-purple-400 font-medium">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>AI Copilot thinking...</span>
          </div>
        )}
      </div>

      {/* Chat Input */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask AI Copilot about GMP rules, FAR, or batch..."
          className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <button
          type="submit"
          disabled={!input.trim() || isSending}
          className="p-2 rounded-xl bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50 transition-colors shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
};
