import React from 'react';
import {
  LayoutDashboard,
  PlayCircle,
  CalendarClock,
  Target,
  Gamepad2,
  Sliders,
  History,
  Terminal,
  Settings,
  ChevronLeft,
  ChevronRight,
  Info
} from 'lucide-react';
import { useStore, NavRoute } from '../store/useStore';
import { CREDIT_TEXT, APP_REPO_URL } from '../../shared/credit';

interface NavItem {
  id: NavRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'new-run', label: 'New run', icon: PlayCircle },
  { id: 'plan', label: 'Timeline', icon: CalendarClock },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'games', label: 'Library', icon: Gamepad2 },
  { id: 'profiles', label: 'Profiles', icon: Sliders },
  { id: 'history', label: 'History', icon: History },
  { id: 'logs', label: 'Logs', icon: Terminal },
  { id: 'settings', label: 'Settings', icon: Settings }
];

export const NavRail: React.FC = () => {
  const currentRoute = useStore(state => state.currentRoute);
  const navigate = useStore(state => state.navigate);
  const engineState = useStore(state => state.engineState);
  const [collapsed, setCollapsed] = React.useState(false);

  const isRunning = engineState?.status === 'RUNNING';

  return (
    <aside
      className={`h-full shrink-0 bg-[#0C101A]/60 border-r border-white/[0.08] backdrop-blur-md flex flex-col justify-between transition-all duration-200 select-none ${
        collapsed ? 'w-16' : 'w-48'
      }`}
    >
      <div className="flex flex-col py-3">
        <nav className="flex flex-col gap-1 px-2">
          {NAV_ITEMS.map((item, index) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.id;
            const isDashboardWithRun = item.id === 'dashboard' && isRunning;

            return (
              <button
                key={item.id}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                onClick={() => navigate(item.id)}
                className="rail-link"
                title={item.label + ' (' + (index + 1) + ')'}
              >
                <Icon className="w-[17px] h-[17px] shrink-0"/>
                {!collapsed && <span className="truncate">{item.label}</span>}

                {/* Running status dot on Dashboard */}
                {isDashboardWithRun && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-emerald-400 " />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer with Author Credit & Collapse toggle button */}
      <div className="p-3 border-t border-white/[0.08] flex items-center justify-between flex-wrap gap-2">
        <button className="text-xs text-slate-400 flex gap-2 items-center justify-center" title={CREDIT_TEXT}
          onClick={() => window.hourforge?.system?.openExternal?.(APP_REPO_URL)}>
          <Info size={15}/>{!collapsed && 'By Arnav Sharma'}
          <span className="sr-only">{CREDIT_TEXT}</span>
        </button>
        <div className="flex justify-end">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] border border-transparent hover:border-white/[0.08] transition-colors"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
};
