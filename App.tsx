
import React, { useState, useRef, useEffect } from 'react';
import { Message } from './types';
import { sendMessageToGemini } from './services/geminiService';
import MessageBubble from './components/MessageBubble';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm PriceScout, your personal product finder. I can help you search for the best prices across Amazon, Flipkart, and more. What are you looking for today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await sendMessageToGemini(input, messages);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.text,
        timestamp: new Date(),
        groundingMetadata: response.grounding
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      const errorMessage = error.message?.includes("API_KEY")
        ? "API Key is missing. Please set 'API_KEY' in Netlify environment variables and RE-DEPLOY."
        : "Sorry, I encountered an error while searching for products. Please check your API key and connection.";

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: errorMessage,
        timestamp: new Date()
      }]);
      console.error("Chat Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#f3f2f1]">
      {/* Header - Teams Style */}
      <header className="bg-[#6264a7] text-white px-4 py-3 flex items-center justify-between shadow-md z-10">
        <div className="flex items-center space-x-3">
          <div className="bg-white/20 p-2 rounded-lg">
            <i className="fas fa-shopping-cart"></i>
          </div>
          <h1 className="font-bold text-lg hidden sm:block">PriceScout AI</h1>
          <h1 className="font-bold text-lg sm:hidden">PriceScout</h1>
        </div>
        <div className="flex items-center space-x-4">
          <button className="hover:bg-white/10 p-2 rounded-full transition-colors">
            <i className="fas fa-cog"></i>
          </button>
          <div className="w-8 h-8 rounded-full bg-green-500 border-2 border-white flex items-center justify-center text-[10px] font-bold">
            USER
          </div>
        </div>
      </header>

      {/* Sidebar (Optional/Decorative for Desktop) */}
      <div className="flex flex-1 overflow-hidden">
        <aside className="hidden md:flex w-16 bg-[#ebebeb] flex-col items-center py-4 space-y-6 border-r border-gray-200">
          <button className="text-[#616161] hover:text-[#6264a7]"><i className="fas fa-bell text-xl"></i></button>
          <button className="text-[#6264a7] border-l-4 border-[#6264a7] pl-1"><i className="fas fa-comments text-xl"></i></button>
          <button className="text-[#616161] hover:text-[#6264a7]"><i className="fas fa-users text-xl"></i></button>
          <button className="text-[#616161] hover:text-[#6264a7]"><i className="fas fa-calendar-alt text-xl"></i></button>
        </aside>

        {/* Main Chat Area */}
        <main className="flex-1 flex flex-col min-w-0 bg-white md:bg-transparent">
          <div className="flex-1 overflow-y-auto p-4 md:px-12 lg:px-24">
            <div className="max-w-4xl mx-auto py-4">
              {messages.map((m) => (
                <MessageBubble key={m.id} message={m} />
              ))}
              {isLoading && (
                <div className="flex justify-start mb-6">
                  <div className="flex flex-row items-end">
                    <div className="w-8 h-8 rounded-full bg-[#6264a7] flex items-center justify-center text-white text-[10px] mr-2">PS</div>
                    <div className="bg-white border border-gray-200 p-3 rounded-lg shadow-sm flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-gray-200 md:px-12 lg:px-24">
            <div className="max-w-4xl mx-auto">
              <div className="relative flex items-center border border-gray-300 rounded-lg bg-gray-50 focus-within:border-[#6264a7] focus-within:ring-1 focus-within:ring-[#6264a7] transition-all">
                <textarea
                  className="w-full bg-transparent p-3 pr-12 resize-none outline-none text-sm min-h-[44px] max-h-32"
                  placeholder="Ask me to find a product... (e.g., 'Find the best price for a Sony WH-1000XM5')"
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || !input.trim()}
                  className={`absolute right-2 p-2 rounded-md transition-colors ${input.trim() && !isLoading ? 'text-[#6264a7] hover:bg-[#6264a7]/10' : 'text-gray-300'
                    }`}
                >
                  <i className="fas fa-paper-plane text-lg"></i>
                </button>
              </div>
              <div className="flex items-center space-x-4 mt-2 px-1 text-gray-500 text-xs">
                <button className="hover:text-[#6264a7]"><i className="fas fa-font"></i></button>
                <button className="hover:text-[#6264a7]"><i className="fas fa-paperclip"></i></button>
                <button className="hover:text-[#6264a7]"><i className="fas fa-smile"></i></button>
                <button className="hover:text-[#6264a7]"><i className="fas fa-video"></i></button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
