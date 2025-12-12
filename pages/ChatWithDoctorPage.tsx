import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
// CRITICAL FIX: Import useNavigate
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../services/mockApi";
import { EnhancedDoctor, UserRole, ChatMessage, Conversation } from "../types"; // Assuming types are correctly imported
import EmptyState from "../components/EmptyState";

// --- Mock Data Structures (for local simulation) ---

const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    conversationId: "c1",
    senderId: "patient-1",
    receiverId: "doc-seed-1",
    message: "Hello Doctor, I have a persistent cough. Is this chat monitored?",
    type: "text",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    read: true,
    delivered: true,
  },
  {
    id: "m2",
    conversationId: "c1",
    senderId: "doc-seed-1",
    receiverId: "patient-1",
    message:
      "Hi John, yes, this chat is secure. Please tell me when the cough started and if you have any fever.",
    type: "text",
    timestamp: new Date(Date.now() - 3500000).toISOString(),
    read: true,
    delivered: true,
  },
  {
    id: "m3",
    conversationId: "c1",
    senderId: "patient-1",
    receiverId: "doc-seed-1",
    message:
      "It started two days ago. No fever, but I feel a tightness in my chest.",
    type: "text",
    timestamp: new Date(Date.now() - 1000000).toISOString(),
    read: false,
    delivered: true,
  },
  {
    id: "m4",
    conversationId: "c1",
    senderId: "patient-1",
    receiverId: "doc-seed-1",
    message: "https://placehold.co/150x150/0f9d92/white?text=Chest+X-ray",
    type: "image",
    attachments: [
      {
        id: "a1",
        url: "https://placehold.co/150x150/0f9d92/white?text=Chest+X-ray",
        type: "image/png",
        name: "xray.png",
      },
    ],
    timestamp: new Date().toISOString(),
    read: false,
    delivered: false,
  },
];

// --- Sub Components ---

const MessageBubble: React.FC<{ message: ChatMessage; isSender: boolean }> = ({
  message,
  isSender,
}) => {
  const time = new Date(message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`flex mb-4 ${isSender ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-xs lg:max-w-md p-3 rounded-xl shadow-md ${
          isSender
            ? "bg-primary text-white rounded-br-none"
            : "bg-gray-200 dark:bg-card-dark text-text-light dark:text-text-dark rounded-tl-none border border-[var(--border-color)]"
        }`}
      >
        {message.type === "image" && message.attachments && (
          <img
            src={message.attachments[0].url}
            alt="Attachment"
            className="max-w-full rounded-lg mb-2"
          />
        )}
        {message.type === "text" && (
          <p className="whitespace-pre-wrap">{message.message}</p>
        )}

        <div
          className={`text-right mt-1 text-xs ${
            isSender ? "text-white/80" : "text-gray-500 dark:text-gray-400"
          }`}
        >
          {time}
        </div>
      </div>
    </motion.div>
  );
};

// --- Main Chat Page ---

const ChatWithDoctorPage: React.FC = () => {
  const { id: doctorId } = useParams<{ id: string }>(); // Assuming route is /chat/doctor/:id
  const navigate = useNavigate(); // FIX: Now correctly imported
  const { user } = useAuth();
  const { showToast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [currentDoctor, setCurrentDoctor] = useState<EnhancedDoctor | null>(
    null
  );
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_MESSAGES);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  // --- Initialization and Data Loading ---

  const loadDoctorAndChat = useCallback(async () => {
    if (!doctorId || !user || user.role !== UserRole.PATIENT) {
      showToast("Access Denied or Invalid Doctor ID.", "error");
      navigate("/");
      return;
    }

    setLoading(true);
    try {
      const doc = await api.getDoctorById(doctorId);
      setCurrentDoctor(doc);
      // Mock: Fetch conversation history (using local mock data for simulation)
      // In a real app, we'd call: api.getConversation(user.id, doctorId)
      // For now, we simulate the history loaded from MOCK_MESSAGES
    } catch (e) {
      showToast("Failed to load doctor chat details.", "error");
      navigate("/");
    } finally {
      setLoading(false);
    }
  }, [doctorId, user, navigate, showToast]);

  useEffect(() => {
    loadDoctorAndChat();
  }, [loadDoctorAndChat]);

  // --- Scroll to Bottom Effect ---
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // --- Message Sending Logic ---

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;
    if (!user || !currentDoctor) return;

    setIsSending(true);

    const newMessage: ChatMessage = {
      id: crypto.randomUUID(),
      conversationId: "c1", // Mock conversation ID
      senderId: user.id,
      receiverId: currentDoctor.id,
      message: input.trim(),
      type: "text",
      timestamp: new Date().toISOString(),
      read: false,
      delivered: true,
    };

    // Optimistic UI Update + Simulate API delay
    setMessages((prev) => [...prev, newMessage]);
    setInput("");

    await new Promise((resolve) => setTimeout(resolve, 800)); // Simulate API delay

    // Mock Bot Response (Simulate "real-time" response)
    const botResponse: ChatMessage = {
      id: crypto.randomUUID(),
      conversationId: "c1",
      senderId: currentDoctor.id,
      receiverId: user.id,
      message: `(AUTO-RESPONSE from ${currentDoctor.name}): I received your message: "${newMessage.message}". I will review your symptoms shortly.`,
      type: "text",
      timestamp: new Date().toISOString(),
      read: false,
      delivered: true,
    };

    setMessages((prev) => [...prev, botResponse]);
    showToast("Message sent and confirmed!", "success");
    setIsSending(false);
  };

  // --- Rendering ---

  if (loading) {
    return (
      <div className="text-center p-8 text-lg">Loading secure chat...</div>
    );
  }

  if (!currentDoctor) {
    return (
      <EmptyState
        title="Chat Error"
        message="Could not find required doctor details."
      />
    );
  }

  const isDoctorOnline = currentDoctor.availabilityStatus === "online";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto h-[calc(100vh-180px)]"
    >
      <div className="glass-card flex flex-col h-full shadow-2xl rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-primary/90 p-4 flex items-center justify-between text-white shadow-lg flex-shrink-0">
          <div className="flex items-center space-x-3">
            <img
              src={currentDoctor.image}
              alt={currentDoctor.name}
              className="w-10 h-10 rounded-full object-cover border-2 border-white"
            />
            <div>
              <h2 className="text-lg font-bold">{currentDoctor.name}</h2>
              <p className="text-xs text-white/80">
                {currentDoctor.specialization}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div
              className={`w-3 h-3 rounded-full ${
                isDoctorOnline ? "bg-green-400 animate-pulse" : "bg-red-400"
              }`}
            ></div>
            <span className="text-sm">
              {isDoctorOnline ? "Online" : "Offline"}
            </span>
          </div>
        </div>

        {/* Message Area */}
        <div className="flex-grow p-6 overflow-y-auto space-y-4 bg-gray-50 dark:bg-bg-dark transition-colors">
          {messages.length === 0 ? (
            <EmptyState
              title="No Messages"
              message={`Start a secure conversation with Dr. ${
                currentDoctor.name.split(" ")[1]
              }.`}
            />
          ) : (
            messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isSender={msg.senderId === user?.id}
              />
            ))
          )}
          <div ref={scrollRef} /> {/* Auto-scroll target */}
        </div>

        {/* Input Area */}
        <form
          onSubmit={handleSend}
          className="p-4 border-t border-[var(--border-color)] bg-card-light dark:bg-card-dark flex space-x-3 flex-shrink-0"
        >
          {/* File/Image Upload (Mock) */}
          <motion.button
            type="button"
            onClick={() => showToast("Attachment upload conceptual.", "info")}
            className="p-3 rounded-full text-text-muted-light dark:text-text-muted-dark hover:bg-black/5 dark:hover:bg-white/5"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            disabled={isSending}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
              />
            </svg>
          </motion.button>

          {/* Text Input */}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your medical query or upload prescription..."
            className="flex-grow p-3 border-0 rounded-full focus:ring-2 focus:ring-primary/40 outline-none bg-black/5 dark:bg-white/5 text-text-light dark:text-text-dark shadow-inner placeholder:text-text-muted-light dark:placeholder:text-text-muted-dark"
            disabled={isSending}
          />

          {/* Send Button */}
          <motion.button
            type="submit"
            disabled={!input.trim() || isSending}
            className="bg-primary text-white p-3 rounded-full hover:bg-primary-dark disabled:bg-gray-400 disabled:cursor-not-allowed"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 transform rotate-90"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </motion.button>
        </form>
      </div>
    </motion.div>
  );
};

export default ChatWithDoctorPage;
