import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Wrench,
  Camera,
  MessageSquare,
  Menu,
  X,
  LayoutDashboard,
  Shield,
  BookOpen,
  CreditCard,
  Languages,
  Sun,
  Moon,
  LogOut,
  LogIn,
  UserPlus,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useLang } from '@/context/LanguageContext';
import UserAvatar from '@/components/UserAvatar';
import { getEmailDisplayName } from '@/lib/userAvatar';

export default function BottomNav() {
  const { pathname } = useLocation();
  const { session, profile, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLang();
  const [menuOpen, setMenuOpen] = useState(false);

  // Never cover or interfere with AI chat or AI tool chat workspaces
  const isWorkspaceRoute = pathname === '/assistant' || pathname.startsWith('/tools/');
  if (isWorkspaceRoute) return null;

  const userEmail = session?.user?.email ?? null;
  const userMetadata = (session?.user?.user_metadata as Record<string, unknown> | undefined) ?? null;
  const fullName =
    profile?.full_name ||
    (typeof userMetadata?.full_name === 'string' ? userMetadata.full_name : null);
  const displayName = getEmailDisplayName(userEmail, fullName);
  const isAdmin = profile?.role === 'admin';

  const tabs = [
    { to: '/', label: t('nav.home'), icon: Home, active: pathname === '/' },
    { to: '/tools', label: t('nav.tools'), icon: Wrench, active: pathname === '/tools' },
    { to: '/photo-studio', label: t('nav.photoStudio'), icon: Camera, active: pathname === '/photo-studio' },
    { to: '/assistant', label: t('nav.assistant'), icon: MessageSquare, active: false },
  ];

  return (
    <>
      {/* Mobile App Bottom Dock */}
      <nav
        aria-label="Bottom Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/92 dark:bg-slate-950/92 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800/80 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.45)]"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                onClick={() => setMenuOpen(false)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                  tab.active
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span
                  className={`grid place-items-center w-9 h-6 rounded-full transition-colors ${
                    tab.active ? 'bg-brand-500/12 dark:bg-brand-500/20' : ''
                  }`}
                >
                  <Icon className="w-[19px] h-[19px]" />
                </span>
                <span className="text-[10px] font-semibold leading-tight truncate max-w-[68px]">
                  {tab.label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={session ? t('nav.profile') : t('nav.menu')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
              menuOpen
                ? 'text-brand-600 dark:text-brand-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {session ? (
              <UserAvatar
                email={userEmail}
                fullName={fullName}
                profileAvatarUrl={profile?.avatar_url}
                userMetadata={userMetadata}
                size="xs"
                className="!w-6 !h-6 !text-[10px]"
              />
            ) : (
              <span className="grid place-items-center w-9 h-6 rounded-full">
                {menuOpen ? <X className="w-[19px] h-[19px]" /> : <Menu className="w-[19px] h-[19px]" />}
              </span>
            )}
            <span className="text-[10px] font-semibold leading-tight truncate max-w-[68px]">
              {session ? t('nav.profile') : t('nav.menu')}
            </span>
          </button>
        </div>
      </nav>

      {/* Modern Bottom Sheet Menu & Profile Card */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-slate-950/55"
          />

          <div
            role="dialog"
            aria-label={t('nav.menu')}
            className="relative bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 rounded-t-3xl px-5 pt-3 pb-7 shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-4" />

            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {session ? t('nav.profile') : t('nav.menu')}
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close"
                className="min-w-[40px] min-h-[40px] grid place-items-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Email-synced Profile Card */}
            {session ? (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 p-4 mb-4">
                <div className="flex items-center gap-3.5">
                  <UserAvatar
                    email={userEmail}
                    fullName={fullName}
                    profileAvatarUrl={profile?.avatar_url}
                    userMetadata={userMetadata}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-slate-900 dark:text-slate-100 truncate">
                      {displayName}
                    </div>
                    {userEmail && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {userEmail}
                      </div>
                    )}
                    <div className="text-[11px] font-medium text-brand-600 dark:text-brand-400 mt-0.5">
                      {profile?.plan === 'pro' ? 'Pro Member' : 'Free Plan'}
                      {isAdmin ? ' · Admin' : ''}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-3.5">
                  <Link
                    to="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="btn-primary !py-2.5 !px-3 text-xs"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    {t('nav.dashboard')}
                  </Link>
                  {isAdmin ? (
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="btn-outline !py-2.5 !px-3 text-xs"
                    >
                      <Shield className="w-4 h-4" />
                      {t('nav.admin')}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        setMenuOpen(false);
                      }}
                      className="btn-outline !py-2.5 !px-3 text-xs"
                    >
                      <LogOut className="w-4 h-4" />
                      {t('nav.signout')}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 mb-4">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="btn-outline !py-2.5 text-sm"
                >
                  <LogIn className="w-4 h-4" />
                  {t('nav.signin')}
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="btn-primary !py-2.5 text-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  {t('nav.signup')}
                </Link>
              </div>
            )}

            {/* Quick App Links */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden mb-4">
              <SheetLink
                to="/photo-studio"
                icon={Camera}
                label={t('photo.title')}
                onSelect={() => setMenuOpen(false)}
              />
              <SheetLink
                to="/resources"
                icon={BookOpen}
                label={t('nav.resources')}
                onSelect={() => setMenuOpen(false)}
              />
              <SheetLink
                to="/pricing"
                icon={CreditCard}
                label={t('nav.pricing')}
                onSelect={() => setMenuOpen(false)}
              />
              {session && isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    setMenuOpen(false);
                  }}
                  className="w-full min-h-[48px] px-4 flex items-center justify-between text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                >
                  <span className="flex items-center gap-3">
                    <LogOut className="w-4 h-4" />
                    {t('nav.signout')}
                  </span>
                </button>
              )}
            </div>

            {/* Preferences */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={toggleLang}
                className="btn-outline !py-2.5 text-xs"
              >
                <Languages className="w-4 h-4" />
                {lang === 'en' ? 'ភាសាខ្មែរ (Kh)' : 'English (EN)'}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="btn-outline !py-2.5 text-xs"
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function SheetLink({
  to,
  icon: Icon,
  label,
  onSelect,
}: {
  to: string;
  icon: typeof Camera;
  label: string;
  onSelect: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onSelect}
      className="min-h-[48px] px-4 flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
    >
      <span className="flex items-center gap-3">
        <Icon className="w-4 h-4 text-brand-500" />
        {label}
      </span>
      <ChevronRight className="w-4 h-4 text-slate-400" />
    </Link>
  );
}
