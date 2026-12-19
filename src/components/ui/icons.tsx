import {
  Activity, AlarmClock, ArrowRight, ArrowUpRight, BarChart3, Bell, BookOpen, Brain, Building2, CalendarDays, CalendarRange, Check, ChevronDown,
  CircleDollarSign, Compass, CreditCard, FileText, Gauge, GitFork, Globe2, Grid3x3, History, Landmark, LayoutDashboard, Lock, Menu, Network,
  Newspaper, Percent, Radar, Search, Settings, Sparkles, Sun, Moon, TrendingUp, User, Waves, X, KeyRound, Zap, Star, BookMarked, Info, TriangleAlert, Inbox,
  type LucideIcon,
} from "lucide-react";

export const ICONS: Record<string, LucideIcon> = {
  markets: BarChart3, calendar: CalendarDays, indicators: Gauge, news: Newspaper, impact: Zap, ai: Sparkles,
  history: History, sentiment: Waves, bank: Landmark, rates: Percent, surprise: Activity, scenario: GitFork, report: FileText, bell: Bell, globe: Globe2,
  macro: Compass, grid: Grid3x3, sim: Brain, reaction: TrendingUp, pattern: Radar, network: Network, dashboard: LayoutDashboard, briefing: AlarmClock, api: KeyRound,
  radar: Radar, week: CalendarRange, learn: BookOpen, glossary: BookMarked, user: User, card: CreditCard, settings: Settings,
};
export const Icon = ({ name, className = "size-4" }: { name: string; className?: string }) => {
  const C = ICONS[name] ?? Building2;
  return <C className={className} aria-hidden />;
};
export { ArrowRight, ArrowUpRight, Bell, Check, ChevronDown, CircleDollarSign, Lock, Menu, Search, Sun, Moon, X, Star, Info, TriangleAlert, Inbox, Sparkles, Zap, BookOpen };
