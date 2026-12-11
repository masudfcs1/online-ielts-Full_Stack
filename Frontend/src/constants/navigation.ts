import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  BookA,
  BookOpen,
  Bot,
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  Cog,
  Cpu,
  CreditCard,
  FileCheck2,
  FileEdit,
  FilePlus2,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Headphones,
  HelpCircle,
  History,
  KeyRound,
  Keyboard,
  Layers,
  LayoutDashboard,
  Library,
  LifeBuoy,
  ListChecks,
  Lock,
  Megaphone,
  Mic,
  PenTool,
  Plug,
  Puzzle,
  ScrollText,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserCheck,
  UserCircle,
  Users,
  Video,
  Wand2,
} from 'lucide-react';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface NavGroup {
  heading: string;
  items: NavItem[];
}

export const USER_NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Core Workspace',
    items: [
      { label: 'Overview', to: '/app', icon: LayoutDashboard, end: true },
      { label: 'My Study Plan', to: '/app/study-plan', icon: CalendarDays },
      { label: 'Practice Tests', to: '/app/practice-tests', icon: ClipboardCheck },
      { label: 'Full Mock Tests', to: '/app/mock-tests', icon: FileCheck2 },
      { label: 'Previous IELTS Tests', to: '/app/previous-tests', icon: History },
    ],
  },
  {
    heading: 'Four IELTS Modules',
    items: [
      { label: 'Reading', to: '/app/reading', icon: BookOpen },
      { label: 'Listening', to: '/app/listening', icon: Headphones },
      { label: 'Writing', to: '/app/writing', icon: PenTool },
      { label: 'Speaking', to: '/app/speaking', icon: Mic },
      { label: 'Question-Type Drills', to: '/app/drills', icon: Puzzle },
    ],
  },
  {
    heading: 'Learning & AI Suite',
    items: [
      { label: 'Learning Library', to: '/app/library', icon: Library },
      { label: 'Grammar', to: '/app/grammar', icon: GraduationCap },
      { label: 'Vocabulary', to: '/app/vocabulary', icon: BookA },
      { label: 'AI IELTS Tutor', to: '/app/ai-tutor', icon: Bot },
      { label: 'AI Question-Set Chatbot', to: '/app/ai-question-builder', icon: Sparkles },
      { label: 'AI Writing Rewriter', to: '/app/ai-rewriter', icon: Wand2 },
      { label: 'Typing Practice', to: '/app/typing', icon: Keyboard },
    ],
  },
  {
    heading: 'Insights & Community',
    items: [
      { label: 'My Results', to: '/app/results', icon: CheckSquare },
      { label: 'Progress Analytics', to: '/app/analytics', icon: BarChart3 },
      { label: 'Leaderboard', to: '/app/leaderboard', icon: Trophy },
      { label: 'Achievements', to: '/app/achievements', icon: Award },
    ],
  },
  {
    heading: 'Account & Plan',
    items: [
      { label: 'Subscription / Plans', to: '/app/subscription', icon: CreditCard },
      { label: 'Notifications', to: '/app/notifications', icon: Bell },
      { label: 'My Profile', to: '/app/profile', icon: UserCircle },
      { label: 'Account Settings', to: '/app/settings', icon: Settings },
    ],
  },
];

export const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Operations Overview',
    items: [
      { label: 'Admin Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
      { label: 'Content Management', to: '/admin/content', icon: FolderKanban },
      { label: 'User Management', to: '/admin/users', icon: Users },
      { label: 'Reports & Analytics', to: '/admin/reports', icon: BarChart3 },
    ],
  },
  {
    heading: 'IELTS Module Content',
    items: [
      { label: 'Reading Management', to: '/admin/reading', icon: BookOpen },
      { label: 'Listening Management', to: '/admin/listening', icon: Headphones },
      { label: 'Writing Management', to: '/admin/writing', icon: PenTool },
      { label: 'Speaking Management', to: '/admin/speaking', icon: Mic },
      { label: 'Question Management', to: '/admin/questions', icon: HelpCircle },
      { label: 'Answer & Explanation Management', to: '/admin/answers', icon: ListChecks },
    ],
  },
  {
    heading: 'Test Builders & Structure',
    items: [
      { label: 'Previous IELTS Test Management', to: '/admin/previous-tests', icon: History },
      { label: 'Mock Test Builder', to: '/admin/mock-tests', icon: FilePlus2 },
      { label: 'Practice Test Builder', to: '/admin/practice-tests', icon: FileEdit },
      { label: 'Question-Type Drill Management', to: '/admin/drills', icon: Puzzle },
      { label: 'Test Categories', to: '/admin/categories', icon: Layers },
      { label: 'Academic / General Training', to: '/admin/tracks', icon: Globe },
    ],
  },
  {
    heading: 'Curriculum & AI',
    items: [
      { label: 'Grammar Course Management', to: '/admin/grammar', icon: GraduationCap },
      { label: 'Vocabulary Management', to: '/admin/vocabulary', icon: BookA },
      { label: 'Learning Library Management', to: '/admin/library', icon: Library },
      { label: 'Video Lessons', to: '/admin/videos', icon: Video },
      { label: 'AI Evaluation Management', to: '/admin/ai-evaluations', icon: Sparkles },
      { label: 'AI Question-Set Chatbot', to: '/admin/ai-question-builder', icon: Bot },
    ],
  },
  {
    heading: 'Administration',
    items: [
      { label: 'Subscription Management', to: '/admin/subscriptions', icon: CreditCard },
      { label: 'Announcements', to: '/admin/announcements', icon: Megaphone },
      { label: 'Notifications', to: '/admin/notifications', icon: Bell },
      { label: 'Support Management', to: '/admin/support', icon: LifeBuoy },
      { label: 'Admin Profile', to: '/admin/profile', icon: UserCircle },
      { label: 'Settings', to: '/admin/settings', icon: Settings },
    ],
  },
];

export const SUPERADMIN_NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Platform Governance',
    items: [
      { label: 'Superadmin Dashboard', to: '/superadmin', icon: ShieldCheck, end: true },
      { label: 'Admin Management', to: '/superadmin/admins', icon: UserCheck },
      { label: 'User Management', to: '/superadmin/users', icon: Users },
      { label: 'Role & Permission Management', to: '/superadmin/roles', icon: KeyRound },
    ],
  },
  {
    heading: 'Global Content Control',
    items: [
      { label: 'Global Content Management', to: '/superadmin/content', icon: FolderKanban },
      { label: 'All IELTS Modules', to: '/superadmin/modules', icon: Layers },
      { label: 'Test and Question Management', to: '/superadmin/tests', icon: FileText },
    ],
  },
  {
    heading: 'Billing, AI & Integrations',
    items: [
      { label: 'Subscription & Pricing Configuration', to: '/superadmin/pricing', icon: CreditCard },
      { label: 'Payment Configuration', to: '/superadmin/payments', icon: Shield },
      { label: 'API & Integration Settings', to: '/superadmin/integrations', icon: Plug },
      { label: 'AI Configuration', to: '/superadmin/ai-config', icon: Cpu },
    ],
  },
  {
    heading: 'Telemetry, Logs & Config',
    items: [
      { label: 'Platform Analytics', to: '/superadmin/analytics', icon: BarChart3 },
      { label: 'System Monitoring', to: '/superadmin/monitoring', icon: Activity },
      { label: 'Audit Logs', to: '/superadmin/audit-logs', icon: ScrollText },
      { label: 'Activity History', to: '/superadmin/activity', icon: History },
      { label: 'Platform Settings', to: '/superadmin/platform-settings', icon: Cog },
      { label: 'Security Settings', to: '/superadmin/security', icon: Lock },
      { label: 'Notification Configuration', to: '/superadmin/notification-config', icon: Bell },
      { label: 'Global Announcements', to: '/superadmin/announcements', icon: Megaphone },
    ],
  },
];
