"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  X,
  Send,
  Sparkles,
  Brain,
  ChevronRight,
  Copy,
  Check,
  MessageSquare,
  Layers,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadedFile {
  id: string;
  name: string;
  content: string;
  size: number;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface SourceSnippet {
  fileId: string;
  fileName: string;
  content: string;
  matchIndex: number;
}

const ALLOWED_TYPES = [".txt", ".md", ".json", ".xml"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function Home() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [showThoughtProcess, setShowThoughtProcess] = useState(true);
  const [thoughtText, setThoughtText] = useState("");
  const [snippets, setSnippets] = useState<SourceSnippet[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFiles = useCallback(async (newFiles: File[]) => {
    for (const file of newFiles) {
      const ext = "." + file.name.split(".").pop()?.toLowerCase();
      if (!ALLOWED_TYPES.includes(ext)) {
        alert(`File type ${ext} not allowed. Allowed: ${ALLOWED_TYPES.join(", ")}`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        alert(`File too large. Max size: 5MB`);
        continue;
      }
      
      const content = await file.text();
      const newFile: UploadedFile = {
        id: crypto.randomUUID(),
        name: file.name,
        content,
        size: file.size,
      };
      setFiles((prev) => [...prev, newFile]);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    processFiles(droppedFiles);
  }, [processFiles]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      processFiles(selectedFiles);
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const generateAIResponse = (userMessage: string): string => {
    const responses = [
      "Based on the knowledge base, I can provide the following information:\n\nThe documents you've uploaded contain relevant context for your query. The key points are distributed across multiple files, each addressing different aspects of the topic.\n\nWould you like me to elaborate on any specific section?",
      "I've analyzed your uploaded files and found several relevant passages that address your question. The information suggests multiple approaches depending on your specific use case.\n\nLet me know if you need more details on any particular aspect.",
      "From the knowledge base analysis, here's what I found:\n\nThe relevant documents contain comprehensive information about your topic. I've identified three main areas of interest that directly relate to your query.\n\nShall I dive deeper into any of these sections?",
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const extractSnippets = (query: string): SourceSnippet[] => {
    if (files.length === 0) return [];
    
    const queryLower = query.toLowerCase();
    const newSnippets: SourceSnippet[] = [];
    
    files.forEach((file) => {
      const contentLower = file.content.toLowerCase();
      const index = contentLower.indexOf(queryLower);
      
      if (index !== -1) {
        const start = Math.max(0, index - 50);
        const end = Math.min(file.content.length, index + query.length + 100);
        const snippet = file.content.slice(start, end);
        
        newSnippets.push({
          fileId: file.id,
          fileName: file.name,
          content: start > 0 ? "..." + snippet : snippet,
          matchIndex: index,
        });
      } else if (file.content.length > 0) {
        const words = queryLower.split(/\s+/).filter(w => w.length > 3);
        const foundWord = words.find(w => contentLower.includes(w));
        
        if (foundWord) {
          const wordIndex = contentLower.indexOf(foundWord);
          const start = Math.max(0, wordIndex - 50);
          const end = Math.min(file.content.length, wordIndex + foundWord.length + 100);
          const snippet = file.content.slice(start, end);
          
          newSnippets.push({
            fileId: file.id,
            fileName: file.name,
            content: start > 0 ? "..." + snippet : snippet,
            matchIndex: wordIndex,
          });
        }
      }
    });
    
    if (newSnippets.length === 0 && files.length > 0) {
      files.slice(0, 2).forEach((file) => {
        const firstParagraph = file.content.slice(0, 150);
        newSnippets.push({
          fileId: file.id,
          fileName: file.name,
          content: firstParagraph + (file.content.length > 150 ? "..." : ""),
          matchIndex: 0,
        });
      });
    }
    
    return newSnippets;
  };

  const sendMessage = async () => {
    if (!input.trim() || isThinking) return;
    
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsThinking(true);
    
    if (showThoughtProcess) {
      const thoughts = [
        "Analyzing query...",
        "Searching knowledge base...",
        "Cross-referencing uploaded documents...",
        "Formulating response...",
      ];
      
      for (const thought of thoughts) {
        setThoughtText(thought);
        await new Promise((r) => setTimeout(r, 400));
      }
    }
    
    await new Promise((r) => setTimeout(r, 800));
    
    const response = generateAIResponse(input);
    const extractedSnippets = extractSnippets(input);
    setSnippets(extractedSnippets);
    
    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: response,
      timestamp: new Date(),
    };
    
    setThoughtText("");
    setMessages((prev) => [...prev, assistantMessage]);
    setIsThinking(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const copySnippet = async (snippet: SourceSnippet) => {
    await navigator.clipboard.writeText(snippet.content);
    setCopiedSnippet(snippet.fileId + snippet.matchIndex);
    setTimeout(() => setCopiedSnippet(null), 2000);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="flex h-screen bg-[var(--color-bg-primary)] overflow-hidden">
      {/* Left Sidebar - Knowledge Base */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="h-full bg-[var(--color-bg-secondary)] border-r border-[var(--color-border-subtle)] flex flex-col overflow-hidden"
          >
            <div className="p-4 border-b border-[var(--color-border-subtle)]">
              <div className="flex items-center gap-2 mb-4">
                <Layers className="w-5 h-5 text-[var(--color-accent-primary)]" />
                <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">Knowledge Base</h2>
              </div>
              
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-all duration-200",
                  isDragging
                    ? "border-[var(--color-accent-primary)] bg-[var(--color-accent-glow)]"
                    : "border-[var(--color-border-default)] hover:border-[var(--color-accent-secondary)] hover:bg-[var(--color-bg-tertiary)]"
                )}
              >
                <Upload className="w-8 h-8 mx-auto mb-2 text-[var(--color-text-muted)]" />
                <p className="text-sm text-[var(--color-text-secondary)]">
                  Drop files or click to upload
                </p>
                <p className="text-xs text-[var(--color-text-muted)] mt-1">
                  .txt, .md, .json, .xml
                </p>
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".txt,.md,.json,.xml"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
            
            <div className="flex-1 overflow-y-auto p-2">
              {files.length === 0 ? (
                <div className="text-center py-8 px-4">
                  <FileText className="w-12 h-12 mx-auto mb-3 text-[var(--color-text-muted)] opacity-50" />
                  <p className="text-sm text-[var(--color-text-muted)]">
                    No files uploaded yet
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1">
                    Upload documents to enable AI knowledge retrieval
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {files.map((file) => (
                    <motion.div
                      key={file.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="group flex items-center gap-3 p-3 rounded-lg bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-elevated)] border border-[var(--color-border-subtle)] hover:border-[var(--color-border-default)] transition-all duration-200"
                    >
                      <FileText className="w-5 h-5 text-[var(--color-accent-primary)] flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[var(--color-text-primary)] truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-[var(--color-text-muted)]">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                      <button
                        onClick={() => removeFile(file.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-[var(--color-error)]/20 text-[var(--color-text-muted)] hover:text-[var(--color-error)] transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
            
            {files.length > 0 && (
              <div className="p-3 border-t border-[var(--color-border-subtle)]">
                <button
                  onClick={() => setFiles([])}
                  className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-lg text-sm text-[var(--color-text-muted)] hover:text-[var(--color-error)] hover:bg-[var(--color-error)]/10 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear all files
                </button>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-14 px-4 flex items-center justify-between border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-all"
            >
              <Layers className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[var(--color-accent-primary)]" />
              <span className="text-lg font-semibold text-[var(--color-text-primary)]">Knowledge AI</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <span className="text-sm text-[var(--color-text-secondary)]">Thought Process</span>
              <div
                onClick={() => setShowThoughtProcess(!showThoughtProcess)}
                className={cn(
                  "relative w-11 h-6 rounded-full transition-colors duration-200",
                  showThoughtProcess
                    ? "bg-[var(--color-accent-primary)]"
                    : "bg-[var(--color-bg-tertiary)]"
                )}
              >
                <motion.div
                  animate={{ x: showThoughtProcess ? 22 : 2 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-md"
                />
              </div>
            </label>
          </div>
        </header>
        
        {/* Split Panel */}
        <div className="flex-1 flex overflow-hidden">
          {/* Chat Window - Glassmorphism */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] flex items-center justify-center mb-6 glow-cyan-sm">
                    <Brain className="w-10 h-10 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-2">
                    Welcome to Knowledge AI
                  </h2>
                  <p className="text-[var(--color-text-muted)] max-w-md">
                    Upload documents to your knowledge base and ask questions. 
                    The AI will analyze your files and provide contextual answers.
                  </p>
                </div>
              ) : (
                messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "flex gap-3",
                      message.role === "user" ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[70%] rounded-2xl px-4 py-3",
                        message.role === "user"
                          ? "bg-[var(--color-accent-primary)]/20 border border-[var(--color-accent-primary)]/30"
                          : "glass rounded-2xl"
                      )}
                    >
                      <p className="text-sm text-[var(--color-text-primary)] whitespace-pre-wrap">
                        {message.content}
                      </p>
                      <p className="text-xs text-[var(--color-text-muted)] mt-2 opacity-60">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
              
              {/* Thinking Indicator */}
              <AnimatePresence>
                {isThinking && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex gap-3"
                  >
                    <div className="glass rounded-2xl px-4 py-3">
                      {showThoughtProcess && thoughtText && (
                        <motion.div
                          key={thoughtText}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="flex items-center gap-2 mb-2"
                        >
                          <Brain className="w-4 h-4 text-[var(--color-accent-primary)]" />
                          <span className="text-xs text-[var(--color-accent-primary)] font-medium">
                            {thoughtText}
                          </span>
                        </motion.div>
                      )}
                      <div className="flex gap-1">
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                            className="w-2 h-2 rounded-full bg-[var(--color-accent-primary)]"
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              
              <div ref={messagesEndRef} />
            </div>
            
            {/* Input Area */}
            <div className="p-4 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)]">
              <div className="flex gap-3 items-end">
                <div className="flex-1 relative">
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask a question about your documents..."
                    rows={1}
                    className="w-full resize-none rounded-xl bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] px-4 py-3 pr-12 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-accent-primary)]/30 transition-all"
                    style={{ minHeight: "48px", maxHeight: "120px" }}
                  />
                </div>
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || isThinking}
                  className={cn(
                    "flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200",
                    input.trim() && !isThinking
                      ? "bg-[var(--color-accent-primary)] text-white hover:bg-[var(--color-accent-secondary)] glow-cyan-sm"
                      : "bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)] cursor-not-allowed"
                  )}
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
          
          {/* Right Panel - Source Inspector */}
          <div className="w-[380px] border-l border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[var(--color-border-subtle)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[var(--color-accent-primary)]" />
                  <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">Source Inspector</h2>
                </div>
                {snippets.length > 0 && (
                  <button
                    onClick={() => setSnippets([])}
                    className="p-1.5 rounded-lg hover:bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-all"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
              {snippets.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4">
                  <div className="w-16 h-16 rounded-xl bg-[var(--color-bg-tertiary)] flex items-center justify-center mb-4">
                    <ChevronRight className="w-8 h-8 text-[var(--color-text-muted)]" />
                  </div>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Ask a question to see relevant source snippets from your uploaded documents
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {snippets.map((snippet, index) => (
                    <motion.div
                      key={`${snippet.fileId}-${index}`}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="group rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-subtle)] overflow-hidden hover:border-[var(--color-border-default)] transition-all duration-200"
                    >
                      <div className="flex items-center justify-between px-3 py-2 bg-[var(--color-bg-elevated)] border-b border-[var(--color-border-subtle)]">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-[var(--color-accent-primary)]" />
                          <span className="text-xs font-medium text-[var(--color-text-secondary)] truncate max-w-[180px]">
                            {snippet.fileName}
                          </span>
                        </div>
                        <button
                          onClick={() => copySnippet(snippet)}
                          className="p-1 rounded hover:bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)] hover:text-[var(--color-accent-primary)] transition-all"
                        >
                          {copiedSnippet === snippet.fileId + snippet.matchIndex ? (
                            <Check className="w-4 h-4 text-[var(--color-success)]" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      <div className="p-3">
                        <pre className="text-xs font-mono text-[var(--color-text-secondary)] whitespace-pre-wrap break-words">
                          {snippet.content}
                        </pre>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
