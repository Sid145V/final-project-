// src/pages/DoctorDashboard.tsx
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { EnhancedAppointment, EnhancedDoctor, UserRole } from "../types";
import { api } from "../services/mockApi";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "../context/ToastContext";

import {
  Calendar,
  Clock,
  Users,
  DollarSign,
  TrendingUp,
  Activity,
  Video,
  MessageSquare,
  FileText,
  Bell,
  Search,
  Filter,
  Share2,
  MoreVertical,
  ChevronRight,
  Star,
  CheckCircle,
  XCircle,
  AlertCircle,
  Stethoscope,
  Heart,
  Pill,
  Thermometer,
  UserCheck,
  BarChart3,
  Phone,
  Mail,
  MapPin,
  Settings,
  LogOut,
  TrendingDown,
  Home,
  User,
  CalendarDays,
  UserPlus,
  CalendarPlus,
  FilePlus,
  Camera,
  Mic,
  Monitor,
  Send,
  Paperclip,
  MoreHorizontal,
  FileCode,
  HelpCircle,
  RefreshCw,
  PieChart,
  Target,
  Award,
  EyeOff,
  PlayCircle,
  PauseCircle,
  StopCircle,
  Headphones,
  MicOff,
  VideoOff,
  Maximize2,
  Minimize2,
  Power,
  Cloud,
  Wind,
  Music,
  Ship,
  Car,
  Bike,
  Bus,
  Train,
  Ambulance,
  Navigation,
  Compass,
  Globe,
  Route,
  QrCode,
  Receipt,
  FileLock,
  FilePen,
  FileSearch,
  FileWarning,
  Files,
  Folder,
  HeartPulse,
  Brain,
  Eye,
  Bone,
  Microscope,
  Beaker,
  TestTube,
  Syringe,
  Clipboard,
  ClipboardCheck,
  BookOpen,
  GraduationCap,
  School,
  Building,
  Hospital,
  Store,
  ShoppingCart,
  CreditCard,
  Wallet,
  Package,
  BellDot,
  Timer,
  Watch,
  Sprout,
  Leaf,
  Flower,
  Cake,
  Apple,
  Coffee,
  Utensils,
  Wine,
  ChefHat,
  Scale,
  Flask,
  Cpu,
  HardDrive,
  Wifi,
  Battery,
  CloudRain,
  CloudSun,
  Sunrise,
  Droplets,
  Fire,
  Sparkles,
  Radio,
  Satellite,
  Rocket,
  Plane,
  Truck,
  FireTruck,
  Navigation2,
  Scan,
  FolderOpen,
  Tooth,
  Capsule,
  Tablet,
  ClipboardList,
  BookOpenCheck,
  University,
  Hotel,
  Bank,
  ShoppingBag,
  Coins,
  Box,
  BellRing,
  AlarmClock,
  CalendarClock,
  TimerOff,
  FireExtinguisher,
  TreePine,
  PartyPopper,
  Candy,
  Cookie,
  IceCream,
  Pizza,
  Egg,
  Milk,
  Salad,
  Tea,
  Pepper,
  Salt,
  Mixer,
  Oven,
  RollingPin,
  WineGlass,
  GlassFull,
  BrainCircuit,
  ActivitySquare,
  AlertTriangle,
  Archive,
  ArrowRight,
  ArrowUp,
  Badge,
  BatteryCharging,
  Book,
  Bookmark,
  BoxSelect,
  Briefcase,
  CalendarCheck,
  CalendarMinus,
  CalendarOff,
  CalendarRange,
  CalendarX,
  CameraOff,
  Carrot,
  Cast,
  ChartBar,
  ChartLine,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Circle,
  CloudOff,
  Code,
  Command,
  Copy,
  CornerDownRight,
  Crop,
  Database,
  Delete,
  Disc,
  Divide,
  Download,
  DownloadCloud,
  Edit,
  Edit2,
  Edit3,
  ExternalLink,
  Facebook,
  FastForward,
  Feather,
  File,
  FileMinus,
  FilePlus as FilePlusAlt,
  Film,
  Flag,
  FolderMinus,
  FolderPlus,
  FolderTree,
  Frown,
  Gift,
  GitBranch,
  GitCommit,
  GitMerge,
  GitPullRequest,
  Github,
  Gitlab,
  Grid,
  HardDrive as HardDriveIcon,
  Hash,
  Headphones as HeadphonesIcon,
  Heart as HeartIcon,
  HelpCircle as HelpCircleIcon,
  Home as HomeIcon,
  Image,
  Inbox,
  Info,
  Instagram,
  Italic,
  Key,
  Laptop,
  Layers,
  Layout,
  LifeBuoy,
  Link,
  Linkedin,
  List,
  Loader,
  Lock,
  Map,
  Menu,
  MessageCircle,
  Mic as MicIcon,
  Minimize,
  Minus,
  MinusCircle,
  MonitorOff,
  Moon,
  MousePointer,
  Move,
  Music as MusicIcon,
  Octagon,
  Package2,
  Palette,
  Paperclip as PaperclipIcon,
  Pause,
  PenTool,
  Percent,
  PhoneCall,
  PhoneForwarded,
  PhoneIncoming,
  PhoneMissed,
  PhoneOff,
  PhoneOutgoing,
  PictureInPicture,
  Play,
  Plus,
  PlusCircle,
  Pocket,
  PowerOff,
  Printer,
  Repeat,
  Rewind,
  RotateCcw,
  Rss,
  Save,
  Scissors,
  Server,
  Shield,
  ShoppingBag as ShoppingBagIcon,
  Shuffle,
  Sidebar,
  SkipBack,
  SkipForward,
  Slack,
  Slash,
  Sliders,
  Smartphone,
  Smile,
  Speaker,
  Square,
  Star as StarIcon,
  StopCircle as StopCircleIcon,
  Sun,
  Tablet as TabletIcon,
  Tag,
  Target as TargetIcon,
  Terminal,
  Thermometer as ThermometerIcon,
  ThumbsDown,
  ThumbsUp,
  ToggleLeft,
  ToggleRight,
  Tool,
  Trash,
  Trash2,
  Triangle,
  Tv,
  Twitch,
  Twitter,
  Type,
  Umbrella,
  Underline,
  Unlock,
  Upload,
  UploadCloud,
  UserMinus,
  UserX,
  Users as UsersIcon,
  Video as VideoIcon,
  Voicemail,
  Volume,
  Volume1,
  Volume2,
  VolumeX,
  Watch as WatchIcon,
  WifiOff,
  Wind as WindIcon,
  X,
  XSquare,
  Youtube,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

/* ------------------ Brand colors & helpers ------------------ */
const brandColors = {
  primary: "#0D47A1",
  secondary: "#00BFA5",
  accent: "#FF6B6B",
  neutral: "#F8FAFC",
  background: "#F0F4F8",
  success: "#4CAF50",
  warning: "#FF9800",
  danger: "#F44336",
  dark: "#1A202C",
  light: "#FFFFFF",
};

/**
 * Top-level helper: returns a status badge for any appointment status.
 * Exported/top-level so subcomponents (AppointmentCard) can use it.
 */
function getStatusBadge(status: string) {
  const styles: Record<string, string> = {
    pending: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300",
    accepted:
      "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300",
    completed:
      "bg-gray-100 text-gray-800 dark:bg-gray-900/50 dark:text-gray-300",
    cancelled:
      "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300",
    booked: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300",
  };

  return (
    <span
      className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${
        styles[status.toLowerCase()] || styles.pending
      }`}
    >
      {status}
    </span>
  );
}

/* ------------------ Small UI components ------------------ */

// Loading animation (keeps same style you used)
const LoadingAnimation = () => (
  <div className="flex items-center justify-center min-h-[400px]">
    <div className="relative w-20 h-20">
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-20 rounded-full"
          style={{
            left: `${i * 15}px`,
            background: `linear-gradient(180deg, ${brandColors.primary}, ${brandColors.secondary})`,
          }}
          animate={{
            y: [0, 20, 0],
            opacity: [0.3, 1, 0.3],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: i * 0.1,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  </div>
);

const PulseAnimation = ({
  color = brandColors.primary,
}: {
  color?: string;
}) => (
  <div className="relative">
    <motion.div
      className="absolute inset-0 rounded-full"
      style={{ backgroundColor: color }}
      animate={{
        scale: [1, 1.5, 1],
        opacity: [0.7, 0, 0.7],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
    <div
      className="relative rounded-full w-3 h-3"
      style={{ backgroundColor: color }}
    />
  </div>
);

const ECGAnimation = () => (
  <div className="relative w-full h-4 overflow-hidden">
    <svg width="100%" height="100%" className="text-primary">
      <motion.path
        d="M0,10 Q10,0 20,10 T40,10 T60,2 T80,10 T100,10 T120,18 T140,10 T160,10 T180,2 T200,10"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "linear",
        }}
      />
    </svg>
  </div>
);

// StatsCard
const StatsCard = ({
  title,
  value,
  icon: Icon,
  color,
  trend,
  loading = false,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  color: string;
  trend?: number;
  loading?: boolean;
}) => (
  <motion.div
    whileHover={{ scale: 1.02, y: -5 }}
    whileTap={{ scale: 0.98 }}
    className="relative glass-card p-6 rounded-2xl shadow-lg overflow-hidden group"
  >
    <motion.div
      className="absolute inset-0 opacity-10"
      style={{ backgroundColor: color }}
      initial={false}
      animate={{
        scale: [1, 1.2, 1],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />

    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div
          className="p-3 rounded-xl"
          style={{ backgroundColor: `${color}20` }}
        >
          <Icon className="w-6 h-6" style={{ color }} />
        </div>
        {trend !== undefined && (
          <div
            className={`flex items-center text-sm ${
              trend >= 0 ? "text-green-500" : "text-red-500"
            }`}
          >
            {trend >= 0 ? (
              <TrendingUp className="w-4 h-4 mr-1" />
            ) : (
              <TrendingDown className="w-4 h-4 mr-1" />
            )}
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      <div className="mb-2">
        {loading ? (
          <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold"
            style={{ color }}
          >
            {value.toLocaleString()}
          </motion.div>
        )}
      </div>

      <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
        {title}
      </div>
    </div>

    <motion.div
      className="absolute bottom-0 left-0 h-1 rounded-full"
      style={{ backgroundColor: color }}
      initial={{ width: "0%" }}
      animate={{ width: "100%" }}
      transition={{ duration: 2, ease: "easeOut" }}
    />
  </motion.div>
);

// QuickActionButton
const QuickActionButton = ({
  icon: Icon,
  label,
  color = brandColors.primary,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  color?: string;
  onClick: () => void;
}) => (
  <motion.button
    whileHover={{ scale: 1.05, y: -2 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className="flex flex-col items-center justify-center p-4 rounded-xl glass-card hover:shadow-lg transition-all group"
    style={{ borderLeft: `4px solid ${color}` }}
  >
    <div
      className="p-3 rounded-full mb-2"
      style={{ backgroundColor: `${color}20` }}
    >
      <Icon className="w-6 h-6" style={{ color }} />
    </div>
    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">
      {label}
    </span>
  </motion.button>
);

/* ------------------ AppointmentCard (top-level) ------------------ */

const AppointmentCard = ({
  appointment,
  onAccept,
  onReject,
  actionLoading,
}: {
  appointment: EnhancedAppointment;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  actionLoading: boolean;
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      className="glass-card rounded-xl p-4 mb-4 border-l-4"
      style={{
        borderLeftColor:
          appointment.status === "pending"
            ? brandColors.primary
            : appointment.status === "accepted"
            ? brandColors.success
            : appointment.status === "rejected"
            ? brandColors.danger
            : appointment.status === "completed"
            ? brandColors.secondary
            : brandColors.warning,
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white font-bold">
                {appointment.patientName?.charAt(0) || "?"}
              </div>
              {appointment.appointmentType === "online" && (
                <div className="absolute -top-1 -right-1">
                  <PulseAnimation color={brandColors.secondary} />
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-gray-800 dark:text-gray-200">
                  {appointment.patientName}
                </h3>
                <span className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                  {appointment.patientAge || "N/A"}{" "}
                  {appointment.patientGender || ""}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {appointment.date} • {appointment.time}
              </p>
            </div>
          </div>

          <div className="mb-3">
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Symptoms:
              </span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 pl-6">
              {appointment.symptoms}
            </p>
          </div>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                {appointment.patientHistory && (
                  <div className="mb-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Clipboard className="w-4 h-4 text-gray-500" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Medical History:
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 pl-6">
                      {appointment.patientHistory}
                    </p>
                  </div>
                )}
                {appointment.consultationMode && (
                  <div className="mb-3">
                    <div className="flex items-center gap-2 mb-1">
                      {appointment.consultationMode === "video" ? (
                        <Video className="w-4 h-4 text-blue-500" />
                      ) : appointment.consultationMode === "audio" ? (
                        <Phone className="w-4 h-4 text-green-500" />
                      ) : (
                        <User className="w-4 h-4 text-purple-500" />
                      )}
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Mode:{" "}
                        {appointment.consultationMode.charAt(0).toUpperCase() +
                          appointment.consultationMode.slice(1)}
                      </span>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            {getStatusBadge(appointment.status)}
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
            >
              <ChevronRight
                className={`w-4 h-4 transform transition-transform ${
                  expanded ? "rotate-90" : ""
                }`}
              />
            </button>
          </div>

          {appointment.status === "pending" && (
            <div className="flex gap-2 mt-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onAccept(appointment.id)}
                disabled={actionLoading}
                className="px-3 py-1.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-xs flex items-center gap-1"
              >
                <CheckCircle className="w-3 h-3" /> Accept
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onReject(appointment.id)}
                disabled={actionLoading}
                className="px-3 py-1.5 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-lg font-semibold hover:from-red-600 hover:to-rose-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-xs flex items-center gap-1"
              >
                <XCircle className="w-3 h-3" /> Reject
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

/* ------------------ SidebarNavigation ------------------ */

const SidebarNavigation = ({
  activeSection,
  onSectionChange,
}: {
  activeSection: string;
  onSectionChange: (section: string) => void;
}) => {
  const navigationItems = [
    { id: "overview", label: "Overview", icon: Home },
    { id: "appointments", label: "Appointments", icon: CalendarDays },
    { id: "patients", label: "Patients", icon: Users },
    { id: "schedule", label: "Schedule", icon: Clock },
    { id: "messages", label: "Messages", icon: MessageSquare },
    { id: "prescriptions", label: "Prescriptions", icon: FileText },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="h-full bg-gradient-to-b from-white/80 to-gray-50/80 dark:from-gray-900/80 dark:to-gray-800/80 backdrop-blur-lg border-r border-gray-200/50 dark:border-gray-700/50">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="relative"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <motion.div
              className="absolute -inset-1 rounded-full border-2 border-blue-400/50"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.div>
          <div>
            <h1 className="font-bold text-xl bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
              MediCare Pro
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Doctor Dashboard
            </p>
          </div>
        </div>

        <nav className="space-y-1">
          {navigationItems.map((item) => (
            <motion.button
              key={item.id}
              whileHover={{ x: 5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSectionChange(item.id)}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all ${
                activeSection === item.id
                  ? "bg-gradient-to-r from-blue-500/10 to-cyan-500/10 text-blue-600 dark:text-cyan-400 border-l-4 border-blue-500"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100/50 dark:hover:bg-gray-800/50"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
              {item.id === "messages" && (
                <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                  3
                </span>
              )}
            </motion.button>
          ))}
        </nav>

        <div className="mt-8 p-4 bg-gradient-to-r from-blue-500/5 to-cyan-500/5 rounded-xl border border-blue-200/50 dark:border-cyan-900/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Today's Revenue
            </span>
            <DollarSign className="w-4 h-4 text-green-500" />
          </div>
          <div className="text-2xl font-bold text-gray-800 dark:text-gray-200">
            ₹42,850
          </div>
          <div className="flex items-center gap-1 text-xs text-green-500 mt-1">
            <TrendingUp className="w-3 h-3" />
            +12% from yesterday
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------ DoctorDashboard (main) ------------------ */

const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState<EnhancedAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<
    "all" | "pending" | "accepted" | "rejected" | "completed" | "cancelled"
  >("all");
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [activeSection, setActiveSection] = useState("overview");

  const [confirmModal, setConfirmModal] = useState<{
    show: boolean;
    appointmentId: string | null;
    action: "accept" | "reject" | null;
    appointmentDetails?: EnhancedAppointment;
  }>({ show: false, appointmentId: null, action: null });
  const [rejectionReason, setRejectionReason] = useState("");

  const loadAppointments = useCallback(async () => {
    if (user && user.role === UserRole.DOCTOR) {
      setLoading(true);
      try {
        const data = await api.getAppointmentsForDoctor(user.id);
        setAppointments(data || []);
      } catch (error) {
        console.error("Failed to load appointments:", error);
        showToast("❌ Failed to load appointments", "error");
      } finally {
        setLoading(false);
      }
    }
  }, [user, showToast]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const stats = useMemo(
    () => ({
      pending: appointments.filter((a) => a.status === "pending").length,
      accepted: appointments.filter((a) => a.status === "accepted").length,
      completed: appointments.filter((a) => a.status === "completed").length,
      rejected: appointments.filter((a) => a.status === "rejected").length,
      total: appointments.length,
      today: appointments.filter(
        (a) => a.date === new Date().toISOString().split("T")[0]
      ).length,
    }),
    [appointments]
  );

  const filteredAppointments = useMemo(() => {
    if (filterStatus === "all") return appointments;
    return appointments.filter((app) => app.status === filterStatus);
  }, [appointments, filterStatus]);

  const sortedAppointments = useMemo(() => {
    return [...filteredAppointments].sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateB.getTime() - dateA.getTime();
    });
  }, [filteredAppointments]);

  if (!user || user.role !== UserRole.DOCTOR) return null;
  const doctor = user as EnhancedDoctor;

  const handleAccept = (appointmentId: string) => {
    const appointment = appointments.find((a) => a.id === appointmentId);
    setConfirmModal({
      show: true,
      appointmentId,
      action: "accept",
      appointmentDetails: appointment,
    });
  };
  const handleReject = (appointmentId: string) => {
    const appointment = appointments.find((a) => a.id === appointmentId);
    setConfirmModal({
      show: true,
      appointmentId,
      action: "reject",
      appointmentDetails: appointment,
    });
  };

  const confirmAction = async () => {
    if (!confirmModal.appointmentId || !confirmModal.action) return;
    setActionLoading(true);
    try {
      if (confirmModal.action === "accept") {
        await api.acceptAppointment(confirmModal.appointmentId);
        showToast(`✅ Appointment accepted successfully!`, "success");
      } else {
        if (!rejectionReason.trim()) {
          showToast("⚠️ Rejection reason is required.", "warning");
          setActionLoading(false);
          return;
        }
        await api.rejectAppointment(
          confirmModal.appointmentId,
          rejectionReason
        );
        showToast(`❌ Appointment rejected. Patient notified.`, "error");
      }
      await loadAppointments();
      setRejectionReason("");
    } catch (error) {
      console.error("Failed to update appointment:", error);
      showToast("❌ Failed to update appointment", "error");
    } finally {
      setActionLoading(false);
      setConfirmModal({ show: false, appointmentId: null, action: null });
    }
  };

  const renderSection = () => {
    switch (activeSection) {
      case "overview":
        return (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-8 rounded-3xl shadow-xl mb-8 bg-gradient-to-r from-blue-600/5 via-cyan-500/5 to-teal-500/5 border border-blue-200/30 dark:border-cyan-900/30"
            >
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className="relative">
                    <img
                      src={doctor.image}
                      alt={doctor.name}
                      className="w-24 h-24 rounded-2xl object-cover ring-4 ring-white/50 shadow-2xl"
                    />
                    <div className="absolute -bottom-2 -right-2">
                      <PulseAnimation />
                    </div>
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                      Welcome, Dr. {doctor.name.split(" ")[0]}!
                    </h1>
                    <p className="text-lg text-cyan-600 dark:text-cyan-400 font-semibold">
                      {doctor.specialization || doctor.qualification}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-600 dark:text-gray-400">
                          {doctor.hospital || "Apollo Hospitals"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="text-gray-600 dark:text-gray-400">
                          4.9/5 • 128 Reviews
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-center md:text-right">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-full font-semibold">
                    <Activity className="w-4 h-4" />
                    <span>Online Now</span>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    Last active: 2 minutes ago
                  </p>
                </div>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatsCard
                title="Today's Appointments"
                value={stats.today}
                icon={CalendarDays}
                color={brandColors.primary}
                trend={+12}
              />
              <StatsCard
                title="Pending Approvals"
                value={stats.pending}
                icon={Clock}
                color={brandColors.warning}
                trend={-5}
              />
              <StatsCard
                title="Active Patients"
                value={stats.accepted}
                icon={Users}
                color={brandColors.secondary}
                trend={+8}
              />
              <StatsCard
                title="Monthly Revenue"
                value={42850}
                icon={DollarSign}
                color={brandColors.success}
                trend={+15}
              />
            </div>

            <div className="glass-card p-6 rounded-2xl shadow-lg mb-8">
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">
                ⚡ Quick Actions
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <QuickActionButton
                  icon={UserPlus}
                  label="New Patient"
                  color={brandColors.primary}
                  onClick={() =>
                    showToast("➕ Add new patient clicked", "info")
                  }
                />
                <QuickActionButton
                  icon={CalendarPlus}
                  label="Add Slot"
                  color={brandColors.secondary}
                  onClick={() => showToast("📅 Add slot clicked", "info")}
                />
                <QuickActionButton
                  icon={FilePlusAlt}
                  label="Prescription"
                  color={brandColors.success}
                  onClick={() => showToast("📋 Prescription clicked", "info")}
                />
                <QuickActionButton
                  icon={Video}
                  label="Video Call"
                  color={brandColors.accent}
                  onClick={() => showToast("📱 Video call clicked", "info")}
                />
                <QuickActionButton
                  icon={BarChart3}
                  label="Reports"
                  color={brandColors.warning}
                  onClick={() => showToast("📊 Reports clicked", "info")}
                />
                <QuickActionButton
                  icon={MessageSquare}
                  label="Broadcast"
                  color={brandColors.primary}
                  onClick={() => showToast("📨 Broadcast clicked", "info")}
                />
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                  📅 Recent Appointments
                </h2>
                <button
                  onClick={() => setActiveSection("appointments")}
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold flex items-center gap-1"
                >
                  View All <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-4">
                {sortedAppointments.slice(0, 3).map((app) => (
                  <AppointmentCard
                    key={app.id}
                    appointment={app}
                    onAccept={handleAccept}
                    onReject={handleReject}
                    actionLoading={actionLoading}
                  />
                ))}
              </div>
            </div>
          </>
        );
      case "appointments":
        return (
          <div className="space-y-6">
            <div className="glass-card p-6 rounded-2xl shadow-lg">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    📋 Appointment Management
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    Manage and track all patient appointments
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                    <button
                      onClick={() => setViewMode("list")}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                        viewMode === "list"
                          ? "bg-white dark:bg-gray-700 shadow"
                          : "hover:bg-gray-200 dark:hover:bg-gray-700"
                      }`}
                    >
                      List View
                    </button>
                    <button
                      onClick={() => setViewMode("calendar")}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                        viewMode === "calendar"
                          ? "bg-white dark:bg-gray-700 shadow"
                          : "hover:bg-gray-200 dark:hover:bg-gray-700"
                      }`}
                    >
                      Calendar View
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        "all",
                        "pending",
                        "accepted",
                        "rejected",
                        "completed",
                        "cancelled",
                      ] as const
                    ).map((status) => (
                      <motion.button
                        key={status}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setFilterStatus(status)}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                          filterStatus === status
                            ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg"
                            : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                        }`}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>

              {viewMode === "list" ? (
                <div className="space-y-4">
                  {loading ? (
                    <LoadingAnimation />
                  ) : sortedAppointments.length > 0 ? (
                    sortedAppointments.map((app) => (
                      <AppointmentCard
                        key={app.id}
                        appointment={app}
                        onAccept={handleAccept}
                        onReject={handleReject}
                        actionLoading={actionLoading}
                      />
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
                        No appointments found
                      </h3>
                      <p className="text-gray-500 dark:text-gray-500">
                        {filterStatus !== "all"
                          ? `No ${filterStatus} appointments`
                          : "No appointments scheduled"}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <CalendarDays className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Calendar View
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Interactive calendar view coming soon
                  </p>
                </div>
              )}
            </div>
          </div>
        );
      default:
        return (
          <div className="glass-card p-12 rounded-2xl shadow-lg text-center">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
              {activeSection === "patients" ? (
                <Users className="w-12 h-12 text-white" />
              ) : activeSection === "schedule" ? (
                <Clock className="w-12 h-12 text-white" />
              ) : activeSection === "messages" ? (
                <MessageSquare className="w-12 h-12 text-white" />
              ) : activeSection === "prescriptions" ? (
                <FileText className="w-12 h-12 text-white" />
              ) : activeSection === "analytics" ? (
                <BarChart3 className="w-12 h-12 text-white" />
              ) : (
                <Settings className="w-12 h-12 text-white" />
              )}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}{" "}
              Section
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
              Advanced {activeSection} management features are currently under
              development. This premium module will be available in the next
              update.
            </p>
            <div className="mt-8">
              <ECGAnimation />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-gray-900">
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200/50 dark:border-gray-700/50">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="lg:hidden">
                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                  <Menu className="w-6 h-6" />
                </button>
              </div>
              <div className="hidden md:block">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                  {activeSection.charAt(0).toUpperCase() +
                    activeSection.slice(1)}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:block relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search patients, appointments..."
                  className="pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                />
              </div>

              <button className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                <Bell className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </button>

              <div className="relative group">
                <button className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  <img
                    src={doctor.image}
                    alt={doctor.name}
                    className="w-8 h-8 rounded-full"
                  />
                  <span className="hidden md:inline font-medium text-gray-700 dark:text-gray-300">
                    Dr. {doctor.name.split(" ")[0]}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:rotate-90 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="hidden lg:block w-64 flex-shrink-0">
          <SidebarNavigation
            activeSection={activeSection}
            onSectionChange={setActiveSection}
          />
        </aside>

        <main className="flex-1 p-6">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-7xl mx-auto"
          >
            {renderSection()}
          </motion.div>
        </main>
      </div>

      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
        <div className="flex justify-around py-3">
          {["overview", "appointments", "patients", "messages", "more"].map(
            (item) => (
              <button
                key={item}
                onClick={() => item !== "more" && setActiveSection(item)}
                className="flex flex-col items-center p-2"
              >
                {item === "overview" && <Home className="w-6 h-6" />}
                {item === "appointments" && (
                  <CalendarDays className="w-6 h-6" />
                )}
                {item === "patients" && <Users className="w-6 h-6" />}
                {item === "messages" && <MessageSquare className="w-6 h-6" />}
                {item === "more" && <MoreHorizontal className="w-6 h-6" />}
                <span className="text-xs mt-1">{item}</span>
              </button>
            )
          )}
        </div>
      </div>

      <AnimatePresence>
        {confirmModal.show && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
            onClick={() =>
              !actionLoading &&
              setConfirmModal({
                show: false,
                appointmentId: null,
                action: null,
              })
            }
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card p-8 max-w-md w-full shadow-2xl rounded-2xl"
            >
              <div className="text-center">
                <div
                  className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center mb-6 ${
                    confirmModal.action === "accept"
                      ? "bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30"
                      : "bg-gradient-to-r from-red-100 to-rose-100 dark:from-red-900/30 dark:to-rose-900/30"
                  }`}
                >
                  {confirmModal.action === "accept" ? (
                    <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
                  ) : (
                    <XCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
                  )}
                </div>

                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  {confirmModal.action === "accept"
                    ? "Accept Appointment?"
                    : "Reject Appointment?"}
                </h3>

                {confirmModal.appointmentDetails && (
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-800/50 rounded-xl p-4 mb-6 text-left border border-blue-200/30 dark:border-cyan-900/30">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white font-bold">
                        {confirmModal.appointmentDetails.patientName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-gray-200">
                          {confirmModal.appointmentDetails.patientName}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {confirmModal.appointmentDetails.date} at{" "}
                          {confirmModal.appointmentDetails.time}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-medium">Symptoms:</span>{" "}
                      {confirmModal.appointmentDetails.symptoms}
                    </p>
                  </div>
                )}

                {confirmModal.action === "reject" && (
                  <div className="mb-6">
                    <textarea
                      placeholder="Reason for rejection (required)"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      rows={3}
                      className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-red-400 focus:border-transparent outline-none bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 resize-none"
                    />
                  </div>
                )}

                <p className="text-gray-600 dark:text-gray-400 mb-8">
                  {confirmModal.action === "accept"
                    ? "Are you sure you want to accept this appointment? The patient will be notified."
                    : "Please confirm the rejection. The patient will be notified of the cancellation and reason."}
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setConfirmModal({
                        show: false,
                        appointmentId: null,
                        action: null,
                      });
                      setRejectionReason("");
                    }}
                    disabled={actionLoading}
                    className="flex-1 px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmAction}
                    disabled={
                      actionLoading ||
                      (confirmModal.action === "reject" &&
                        !rejectionReason.trim())
                    }
                    className={`flex-1 px-6 py-3 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 ${
                      confirmModal.action === "accept"
                        ? "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                        : "bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700"
                    }`}
                  >
                    {actionLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Processing...
                      </span>
                    ) : (
                      "Confirm"
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DoctorDashboard;
