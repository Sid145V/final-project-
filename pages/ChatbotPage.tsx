import React, { useEffect, useRef, useState } from "react";
import {
  getCsvChatbotResponse,
  getChatHistory,
  clearChatHistory,
  deleteChatFromHistory,
} from "../services/csvChatbotService";
import { useAuth } from "../context/AuthContext";

interface ChatMessage {
  role: "user" | "model";
  parts: { text: string }[];
  image?: string;
  isVoiceInput?: boolean;
}

interface SavedChat {
  id: string;
  query: string;
  response: string;
  timestamp: number;
}

const ChatbotPage: React.FC = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingText, setTypingText] = useState("");
  const [savedChats, setSavedChats] = useState<SavedChat[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // UI states
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showMicModal, setShowMicModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showClearAllConfirm, setShowClearAllConfirm] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Refs
  const recognitionRef = useRef<any>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isVoiceInputRef = useRef(false);
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    chatContainerRef.current?.scrollTo(
      0,
      chatContainerRef.current.scrollHeight
    );
  }, [history, isTyping, typingText]);

  useEffect(() => {
    setSavedChats(getChatHistory());

    // Initialize speech recognition
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition =
        (window as any).webkitSpeechRecognition ||
        (window as any).SpeechRecognition;
      const recog = new SpeechRecognition();
      recog.continuous = true;
      recog.interimResults = true;
      recog.lang = "en-US";

      recog.onresult = (ev: any) => {
        let finalTranscript = "";
        let interimTranscript = "";

        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const transcript = ev.results[i][0].transcript;
          if (ev.results[i].isFinal) {
            finalTranscript += transcript + " ";
          } else {
            interimTranscript += transcript;
          }
        }

        setInput((prev) => {
          const newText = finalTranscript ? prev + finalTranscript : prev;
          return interimTranscript ? newText + interimTranscript : newText;
        });
      };

      recog.onerror = (ev: any) => {
        console.error("Speech error:", ev.error);
        if (ev.error !== "no-speech") {
          setIsListening(false);
          setShowMicModal(false);
          if (ev.error === "not-allowed") {
            alert(
              "Microphone access denied. Please enable it in browser settings."
            );
          }
        }
      };

      recog.onend = () => {
        if (!isListening) {
          setShowMicModal(false);
        }
      };

      recognitionRef.current = recog;
    }

    // Track speech synthesis state
    if ("speechSynthesis" in window) {
      const handleStart = () => setIsSpeaking(true);
      const handleEnd = () => {
        setIsSpeaking(false);
        speechUtteranceRef.current = null;
      };
      const handlePause = () => setIsSpeaking(false);
      const handleResume = () => setIsSpeaking(true);

      window.speechSynthesis.addEventListener("start", handleStart);
      window.speechSynthesis.addEventListener("end", handleEnd);
      window.speechSynthesis.addEventListener("pause", handlePause);
      window.speechSynthesis.addEventListener("resume", handleResume);

      return () => {
        window.speechSynthesis.removeEventListener("start", handleStart);
        window.speechSynthesis.removeEventListener("end", handleEnd);
        window.speechSynthesis.removeEventListener("pause", handlePause);
        window.speechSynthesis.removeEventListener("resume", handleResume);
      };
    }
  }, []);

  const cleanTextForSpeech = (text: string): string => {
    return text
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/#{1,6}\s/g, "")
      .replace(/⚠️|✅|🔴|🟡|🟤|🔵|⚪|🩹|🟣|🤔|ℹ️|💡|🏥|🚨|🤖|📊|🔊|⏹️/g, "")
      .replace(/\n+/g, ". ")
      .replace(/\s+/g, " ")
      .trim();
  };

  const speakText = (text: string) => {
    if (!("speechSynthesis" in window)) {
      alert("Text-to-speech not supported in your browser.");
      return;
    }

    // Stop any ongoing speech
    window.speechSynthesis.cancel();

    const cleanText = cleanTextForSpeech(text);
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // FIXED: Manually set state when starting
    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    // FIXED: Manually set state when ending
    utterance.onend = () => {
      setIsSpeaking(false);
      speechUtteranceRef.current = null;
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      speechUtteranceRef.current = null;
    };

    speechUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      speechUtteranceRef.current = null;
    }
  };

  const startListening = () => {
    if (!recognitionRef.current) {
      alert(
        "Speech recognition not supported in your browser. Please use Chrome, Edge, or Safari."
      );
      return;
    }
    try {
      setShowMicModal(true);
      setIsListening(true);
      setInput("");
      isVoiceInputRef.current = true;
      recognitionRef.current.start();
    } catch (e) {
      console.error("Mic error:", e);
      setShowMicModal(false);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
    setShowMicModal(false);
  };

  const cancelMic = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
    setShowMicModal(false);
    setIsListening(false);
    setInput("");
    isVoiceInputRef.current = false;
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be less than 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setSelectedImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // FIXED: Type and speak simultaneously after 2 lines
  const typeAndSpeakMessage = async (
    text: string,
    shouldAutoSpeak: boolean
  ) => {
    setIsTyping(true);
    setTypingText("");

    const words = text.split(" ");
    let currentText = "";
    let lineCount = 0;
    let hasStartedSpeaking = false;

    for (let i = 0; i < words.length; i++) {
      currentText += (i > 0 ? " " : "") + words[i];
      setTypingText(currentText);

      // Count lines by checking for newline characters
      const newlineCount = (currentText.match(/\n/g) || []).length;

      // Start speaking after 2 lines (or ~40 words if no newlines)
      if (shouldAutoSpeak && !hasStartedSpeaking) {
        if (newlineCount >= 2 || i >= 40) {
          hasStartedSpeaking = true;
          speakText(text); // Start speaking the FULL text while typing continues
        }
      }

      await new Promise((res) => setTimeout(res, 50));
    }

    setIsTyping(false);

    // If text was too short (< 2 lines) and should auto-speak, start now
    if (shouldAutoSpeak && !hasStartedSpeaking) {
      speakText(text);
    }

    return text;
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedImage) || isLoading) return;

    if (isListening) {
      stopListening();
    }

    const wasVoiceInput = isVoiceInputRef.current;
    isVoiceInputRef.current = false;

    const messageText = selectedImage
      ? input.trim() || "I've uploaded an image for analysis"
      : input.trim();

    const userMessage: ChatMessage = {
      role: "user",
      parts: [{ text: messageText }],
      image: selectedImage || undefined,
      isVoiceInput: wasVoiceInput,
    };

    const newHistory = [...history, userMessage];
    setHistory(newHistory);
    setInput("");
    setSelectedImage(null);
    setIsLoading(true);

    let responseText = "";
    try {
      if (userMessage.image) {
        const { analyzeImageWithAI } = await import(
          "../services/advancedImageAnalysis"
        );
        const aiAnalysis = await analyzeImageWithAI(userMessage.image);
        responseText = `**🤖 AI Image Analysis Complete**

**Category Detected:** ${aiAnalysis.category.toUpperCase().replace("_", " ")}
**Confidence:** ${(aiAnalysis.confidence * 100).toFixed(1)}%

---

${aiAnalysis.guidance}

---

${
  messageText !== "I've uploaded an image for analysis"
    ? `**Your Additional Note:** "${messageText}"\n\nI've considered your description in the guidance above.\n\n---\n\n`
    : ""
}

⚠️ **IMPORTANT MEDICAL DISCLAIMER:** This AI analysis is for informational purposes only and should NOT replace professional medical evaluation. For accurate diagnosis and treatment, please consult a qualified healthcare provider.`;
      } else {
        responseText = await getCsvChatbotResponse(messageText);
      }
    } catch (err) {
      console.error("Error:", err);
      responseText =
        "⚠️ I encountered an error while analyzing. Please try again or describe your symptoms in more detail.";
    }

    // FIXED: Use new simultaneous typing + speaking function
    const typed = await typeAndSpeakMessage(responseText, wasVoiceInput);

    const modelMessage: ChatMessage = {
      role: "model",
      parts: [{ text: typed }],
    };

    setHistory([...newHistory, modelMessage]);
    setIsLoading(false);
    setSavedChats(getChatHistory());
  };

  const handleNewChat = () => {
    setHistory([]);
    setSelectedImage(null);
    setInput("");
    stopSpeaking();
    if (isListening) stopListening();
  };

  const confirmClearAll = () => {
    clearChatHistory();
    setSavedChats([]);
    setHistory([]);
    setShowClearAllConfirm(false);
  };

  const confirmDeleteChat = () => {
    if (deleteConfirmId) {
      deleteChatFromHistory(deleteConfirmId);
      setSavedChats(getChatHistory());
      setDeleteConfirmId(null);
      setOpenMenuId(null);
    }
  };

  const loadSavedChat = (chat: SavedChat) => {
    setHistory([
      { role: "user", parts: [{ text: chat.query }] },
      { role: "model", parts: [{ text: chat.response }] },
    ]);
    setSidebarOpen(false);
  };

  const MicModal = () =>
    showMicModal ? (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
        <div className="bg-white rounded-xl p-6 shadow-lg flex flex-col items-center max-w-md">
          <div className="mb-3 text-lg font-semibold text-gray-800">
            🎤 Listening...
          </div>
          <div className="flex items-end gap-1 h-12 mb-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-3 rounded-sm bg-teal-500 animate-pulse"
                style={{
                  height: `${12 + i * 8}px`,
                  animationDelay: `${i * 140}ms`,
                }}
              />
            ))}
          </div>
          {input && (
            <div className="mb-4 p-4 bg-gray-50 rounded-lg w-full max-h-32 overflow-y-auto">
              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                {input}
              </p>
            </div>
          )}
          <p className="text-sm text-gray-600 mb-4 text-center">
            Speak clearly. Click <strong>Send</strong> when done or press{" "}
            <strong>Enter</strong>
          </p>
          <div className="flex gap-3">
            <button
              onClick={cancelMic}
              className="px-5 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={stopListening}
              className="px-5 py-2 rounded-lg bg-teal-500 text-white hover:bg-teal-600 font-medium transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    ) : null;

  return (
    <div className="flex h-[calc(100vh-140px)]">
      {/* SIDEBAR - TOGGLEABLE - CHANGED BACKGROUND TO GRAY */}
      <div
        className={`bg-gray-100 text-white flex-shrink-0 transition-all duration-300 ${
          sidebarOpen ? "w-80" : "w-0"
        } overflow-hidden`}
      >
        <div className="w-80 p-4 flex flex-col h-full">
          <button
            onClick={handleNewChat}
            className="w-full bg-teal-500 py-3 rounded-lg mb-4 hover:bg-teal-600 font-medium transition-colors"
          >
            + New Chat
          </button>

          <div className="flex-grow overflow-y-auto mb-4">
            <h3 className="text-sm font-semibold text-gray-400 mb-2 uppercase tracking-wide">
              Recent Chats
            </h3>
            {savedChats.length === 0 ? (
              <p className="text-sm text-gray-500">No history yet</p>
            ) : (
              <div className="space-y-1">
                {savedChats.map((chat) => (
                  <div
                    key={chat.id}
                    className="relative group bg-gray-400 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    <button
                      onClick={() => loadSavedChat(chat)}
                      className="w-full text-left p-3 pr-10"
                    >
                      <p className="text-sm text-white truncate">
                        {chat.query.length > 40
                          ? chat.query.substring(0, 40) + "..."
                          : chat.query}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(chat.timestamp).toLocaleDateString()}
                      </p>
                    </button>
                    <div className="absolute right-2 top-3">
                      <button
                        onClick={() =>
                          setOpenMenuId(openMenuId === chat.id ? null : chat.id)
                        }
                        className="p-1 hover:bg-gray-600 rounded transition-colors"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <circle cx="10" cy="5" r="1.5" />
                          <circle cx="10" cy="10" r="1.5" />
                          <circle cx="10" cy="15" r="1.5" />
                        </svg>
                      </button>
                      {openMenuId === chat.id && (
                        <div className="absolute right-0 mt-1 bg-white rounded shadow-lg py-1 z-10 min-w-[120px]">
                          <button
                            onClick={() => setDeleteConfirmId(chat.id)}
                            className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setShowClearAllConfirm(true)}
            className="w-full border border-red-500 text-red-500 py-3 rounded-lg hover:bg-red-500 hover:text-white font-medium transition-colors"
          >
            Clear All History
          </button>
        </div>
      </div>

      {/* MAIN CHAT AREA */}
      <div className="flex-grow flex flex-col bg-white shadow-md relative">
        {/* HAMBURGER MENU BUTTON */}
        <div className="absolute left-4 top-4 z-30">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg bg-white shadow-lg hover:bg-gray-50 transition-colors"
            title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6"
              stroke="currentColor"
              fill="none"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>

        {/* CHAT MESSAGES AREA - INCREASED HEIGHT */}
        <div
          ref={chatContainerRef}
          className="flex-grow p-6 pt-20 pb-24 space-y-4 overflow-y-auto"
        >
          {history.length === 0 && (
            <div className="text-center text-gray-500 mt-8">
              <p className="text-2xl font-bold mb-2 text-gray-800">
                Welcome,{" "}
                {user?.role === "patient" && "firstName" in user
                  ? user.firstName
                  : "there"}
                !
              </p>
              <p className="mb-6 text-lg text-gray-600">
                I'm your AI Medical Assistant. How can I help you today?
              </p>
              <div className="bg-blue-50 p-6 rounded-xl text-left max-w-md mx-auto border border-blue-200">
                <p className="font-bold mb-3 text-blue-900">💡 You can:</p>
                <ul className="text-sm space-y-2 text-gray-700">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Type your symptoms in the text box</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Click 🎤 to speak (then click Send)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Upload medical images 📷</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Click 🔊 to hear responses read aloud</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {history.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div className="flex flex-col max-w-[85%]">
                <div
                  className={`rounded-xl whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-teal-500 text-white shadow-md"
                      : "bg-gray-100 text-gray-800 shadow-sm"
                  } ${msg.image ? "p-2" : "p-4"}`}
                >
                  {msg.image && (
                    <img
                      src={msg.image}
                      alt="Uploaded medical image"
                      className="max-w-xs rounded-lg mb-2 border-2 border-white shadow-sm"
                    />
                  )}
                  <div className={msg.image ? "p-2" : ""}>
                    {msg.parts[0].text}
                  </div>
                </div>

                {/* FIXED: ALWAYS show listen/stop button for bot responses */}
                {msg.role === "model" && (
                  <button
                    onClick={() =>
                      isSpeaking ? stopSpeaking() : speakText(msg.parts[0].text)
                    }
                    className="mt-2 text-sm font-medium text-teal-600 hover:text-teal-700 flex items-center gap-1 self-start transition-colors"
                  >
                    {isSpeaking ? (
                      <>
                        <span>⏹️</span>
                        <span>Stop speaking</span>
                      </>
                    ) : (
                      <>
                        <span>🔊</span>
                        <span>Listen to response</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="max-w-[85%] p-4 rounded-xl bg-gray-100 whitespace-pre-wrap shadow-sm">
                {typingText}
                <span className="animate-pulse ml-1">▋</span>
              </div>
            </div>
          )}

          {isLoading && !isTyping && (
            <div className="flex justify-start">
              <div className="p-3 rounded-xl bg-gray-200 shadow-sm">
                <span className="animate-pulse">
                  Analyzing your symptoms...
                </span>
              </div>
            </div>
          )}
        </div>

        {/* INPUT AREA */}
        <div className="border-t bg-gray-50">
          <div className="p-4">
            {selectedImage && (
              <div className="mb-2 relative inline-block">
                <img
                  src={selectedImage}
                  alt="Selected for upload"
                  className="max-w-xs max-h-32 rounded-lg border-2 border-teal-500 shadow-md"
                />
                <button
                  onClick={handleRemoveImage}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-7 h-7 hover:bg-red-600 font-bold shadow-md transition-colors"
                >
                  ×
                </button>
              </div>
            )}

            <div className="flex items-center gap-2">
              {/* IMAGE UPLOAD */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="cursor-pointer bg-gray-200 p-3 rounded-full hover:bg-gray-300 transition-colors"
                title="Upload medical image"
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </label>

              {/* VOICE INPUT */}
              <button
                onClick={isListening ? stopListening : startListening}
                disabled={isLoading}
                className={`p-3 rounded-full transition-colors ${
                  isListening
                    ? "bg-red-500 text-white animate-pulse"
                    : "bg-gray-200 hover:bg-gray-300"
                }`}
                title={isListening ? "Stop recording" : "Voice input"}
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                  />
                </svg>
              </button>

              {/* TEXT INPUT */}
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSend()}
                placeholder={
                  isListening
                    ? "Listening... Click Send when done"
                    : "Type symptoms, click 🎤 to speak, or upload image..."
                }
                className="flex-grow p-3 border rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
                disabled={isLoading}
              />

              {/* SEND BUTTON */}
              <button
                onClick={handleSend}
                disabled={isLoading || (!input.trim() && !selectedImage)}
                className="bg-teal-500 text-white p-3 rounded-full hover:bg-teal-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shadow-md"
                title="Send message"
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 10l7-7m0 0l7 7m-7-7v18"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* DISCLAIMER BANNER - MOVED BELOW TEXT EDITOR */}
          <div className="bg-gray-100 border-t border-gray-300 px-4 py-2">
            <p className="text-xs text-gray-600 text-center leading-relaxed">
              <strong>Disclaimer:</strong> This AI provides general health
              information only and is not a substitute for professional medical
              advice. Always consult a qualified healthcare provider for medical
              concerns.
            </p>
          </div>
        </div>
      </div>

      {/* MIC MODAL */}
      {showMicModal && <MicModal />}

      {/* DELETE CHAT CONFIRMATION */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 max-w-sm mx-4 shadow-xl">
            <h3 className="text-lg font-semibold mb-4">Delete Chat?</h3>
            <p className="text-gray-600 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setDeleteConfirmId(null);
                  setOpenMenuId(null);
                }}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteChat}
                className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CLEAR ALL HISTORY CONFIRMATION */}
      {showClearAllConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 max-w-sm mx-4 shadow-xl">
            <h3 className="text-lg font-semibold mb-4">Clear All History?</h3>
            <p className="text-gray-600 mb-6">
              This will permanently delete all your saved chats. This action
              cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowClearAllConfirm(false)}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmClearAll}
                className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600 transition-colors"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatbotPage;
