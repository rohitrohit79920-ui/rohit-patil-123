import React, { useState } from 'react';
import {
  BookOpen,
  Camera,
  Heart,
  History,
  Home,
  Info,
  Leaf,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageView } from '../types/plant';

const NAV_ITEMS: Array<{ id: PageView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'identify', label: 'Identify Plant', icon: Camera },
  { id: 'library', label: 'Plant Library', icon: BookOpen },
  { id: 'assistant', label: 'AI Assistant', icon: MessageSquare },
  { id: 'favorites', label: 'My Favorites', icon: Heart },
  { id: 'history', label: 'History', icon: History },
  { id: 'about', label: 'About & Safety', icon: Info },
];

const PAGE_TITLES: Record<PageView, string> = {
  dashboard: 'Home Dashboard',
  identify: 'Identify Plant',
  library: 'Medicinal Plant Library',
  details: 'Botanical Specimen Profile',
  assistant: 'AI Botanical Assistant',
  favorites: 'My Saved Favorites',
  history: 'Identification History',
  about: 'About & Botanical Safety',
};

export const SidebarLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    navigateTo,
    user,
    authLoading,
    authError,
    signInWithGoogle,
    signOutUser,
    favorites,
    history,
    syncNotice,
    clearSyncNotice,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id: PageView) => {
    navigateTo(id);
    setMobileMenuOpen(false);
  };

  const renderNavList = () => (
    <nav className="space-y-1" aria-label="Primary Navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          activePage === item.id || (item.id === 'library' && activePage === 'details');
        const count =
          item.id === 'favorites'
            ? favorites.length
            : item.id === 'history'
              ? history.length
              : null;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNav(item.id)}
            className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              isActive
                ? 'bg-[#1B5E20] text-white'
                : 'text-[#37474F] hover:bg-[#EAEFE3] hover:text-[#1B5E20]'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </span>
            {count !== null && count > 0 && (
              <span
                className={`text-xs font-mono tabular-nums ${
                  isActive ? 'text-white/85' : 'text-[#546E7A]'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F8F9F3] text-[#263238] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#F2F5EB] border-r border-[#DCE2D3]">
        <div className="h-16 px-5 flex items-center border-b border-[#DCE2D3]">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-2.5 text-left cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-[#1B5E20] text-white flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4" />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-[#1B5E20]">
              HerbVision AI
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">{renderNavList()}</div>

        <div className="p-4 border-t border-[#DCE2D3] space-y-2.5">
          {user ? (
            <div className="space-y-2.5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#263238] truncate">
                  {user.displayName || 'Botanical Researcher'}
                </p>
                <p className="text-xs text-[#607D8B] truncate">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={signOutUser}
                disabled={authLoading}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#CED6C3] bg-white text-xs font-medium text-[#37474F] hover:bg-[#F8F9F3] transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-[#546E7A] leading-relaxed">
                Sign in with Google to sync favorites and scan history across devices.
              </p>
              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={authLoading}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#1B5E20] bg-white text-xs font-semibold text-[#1B5E20] hover:bg-[#1B5E20] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{authLoading ? 'Connecting...' : 'Google Sign-In'}</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#263238]/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-[#F2F5EB] h-full flex flex-col border-r border-[#DCE2D3] z-10">
            <div className="h-14 px-4 flex items-center justify-between border-b border-[#DCE2D3]">
              <span className="font-display text-lg font-semibold text-[#1B5E20] whitespace-nowrap">
                HerbVision AI
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-[#37474F] hover:bg-[#EAEFE3] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">{renderNavList()}</div>
            <div className="p-4 border-t border-[#DCE2D3]">
              {user ? (
                <button
                  type="button"
                  onClick={signOutUser}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-[#CED6C3] bg-white text-xs font-medium text-[#37474F] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out ({user.displayName || 'Account'})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#1B5E20] text-white text-xs font-semibold cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign in with Google</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract */}
        <header className="sticky top-0 z-30 h-14 lg:h-16 bg-[#F8F9F3]/95 backdrop-blur-sm border-b border-[#DCE2D3] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#263238] hover:bg-[#EAEFE3] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#607D8B] whitespace-nowrap">
                HerbVision
              </span>
              <span className="hidden sm:inline text-[#90A4AE]" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#263238] truncate">
                {PAGE_TITLES[activePage]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!user && (
              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={authLoading}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CED6C3] bg-white text-xs font-medium text-[#37474F] hover:border-[#1B5E20] hover:text-[#1B5E20] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigateTo('identify')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1B5E20] text-white text-xs sm:text-sm font-medium hover:bg-[#154A19] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Camera className="w-4 h-4" />
              <span>Identify Plant</span>
            </button>
          </div>
        </header>

        {(authError || syncNotice) && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4">
            <div
              className={`max-w-7xl mx-auto rounded-lg px-4 py-2.5 text-xs flex items-center justify-between gap-4 border ${
                authError
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  : 'bg-[#EDF5EE] border-[#C8DEC8] text-[#1B5E20]'
              }`}
            >
              <span>{authError || syncNotice}</span>
              <button
                type="button"
                onClick={clearSyncNotice}
                className="underline font-medium shrink-0 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
};
