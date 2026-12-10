import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sun,
  Moon,
  LayoutDashboard,
  LogOut,
  User,
  Languages,
  Shield,
  ChevronDown,
  Camera,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useLang } from '@/context/LanguageContext';
import UserAvatar from '@/components/UserAvatar';
import { getEmailDisplayName } from '@/lib/userAvatar';

export default function Navbar() {
  const { pathname } = useLocation();
  const { session, profile, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isAdmin = profile?.role === 'admin';
  const userEmail = session?.user?.email ?? null;
  const userMetadata = (session?.user?.user_metadata as Record<string, unknown> | undefined) ?? null;
  const fullName =
    profile?.full_name ||
    (typeof userMetadata?.full_name === 'string' ? userMetadata.full_name : null);
  const displayName = getEmailDisplayName(userEmail, fullName);

  const navLinks = [
    { label: t('nav.home'), to: '/' },
    { label: t('nav.tools'), to: '/tools' },
    { label: t('nav.resources'), to: '/resources' },
    { label: t('nav.assistant'), to: '/assistant' },
    { label: t('nav.pricing'), to: '/pricing' },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    if (profileOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      return () => document.removeEventListener('mousedown', handleOutsideClick);
    }
  }, [profileOpen]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass-strong shadow-soft' : 'bg-transparent'
      }`}
    >
      <nav className="section flex items-center justify-between gap-4 h-14 md:h-16">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-lg whitespace-nowrap shrink-0">
          <span className="flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-xl overflow-hidden shadow-lg">
            <img
              src="https://i.ibb.co/n8sHRYgL/c27be6ea-8cd8-4d42-82c5-7d46549d0957.png"
              alt="EDU Logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </span>
          <span className="bg-gradient-to-r from-brand-600 to-accent-600 bg-clip-text text-transparent">
            EDU
          </span>
        </Link>

        <ul className="hidden md:flex items-center gap-1">
          {navLinks.map((l) => {
            const active = pathname === l.to || (l.to !== '/' && pathname.startsWith(l.to));
            return (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition ${
                    active
                      ? 'text-brand-600 dark:text-brand-400 bg-brand-50/80 dark:bg-brand-950/50'
                      : 'text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            className="btn-ghost !p-2 sm:!p-2.5 min-h-[40px] whitespace-nowrap shrink-0"
            aria-label="Toggle language"
            title={lang === 'en' ? 'ភាសាខ្មែរ' : 'English'}
          >
            <Languages className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="text-xs font-bold ml-0.5">{lang === 'en' ? 'EN' : 'Kh'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="btn-ghost !p-2 sm:!p-2.5 min-h-[40px] shrink-0"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Sun className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>

          {session ? (
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                aria-expanded={profileOpen}
                aria-label={t('nav.profile')}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/80 hover:border-brand-500/40 transition shadow-sm"
              >
                <UserAvatar
                  email={userEmail}
                  fullName={fullName}
                  profileAvatarUrl={profile?.avatar_url}
                  userMetadata={userMetadata}
                  size="xs"
                />
                <span className="hidden lg:inline text-xs font-semibold text-slate-700 dark:text-slate-200 max-w-[110px] truncate">
                  {displayName}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-3 z-50 animate-fade-in">
                  <div className="flex items-center gap-3 pb-3 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <UserAvatar
                      email={userEmail}
                      fullName={fullName}
                      profileAvatarUrl={profile?.avatar_url}
                      userMetadata={userMetadata}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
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

                  <div className="space-y-1">
                    <Link
                      to="/dashboard"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      <LayoutDashboard className="w-4 h-4 text-brand-500" />
                      {t('nav.dashboard')}
                    </Link>
                    <Link
                      to="/photo-studio"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      <Camera className="w-4 h-4 text-accent-500" />
                      {t('nav.photoStudio')}
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-accent-600 dark:text-accent-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        <Shield className="w-4 h-4" />
                        {t('nav.admin')}
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        setProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                    >
                      <LogOut className="w-4 h-4" />
                      {t('nav.signout')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <div ref={dropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((o) => !o)}
                  aria-expanded={profileOpen}
                  aria-label={t('nav.profile')}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/80 hover:border-brand-500/40 transition shadow-sm text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  <User className="w-4 h-4 text-brand-500" />
                  <span className="hidden sm:inline">{t('nav.profile')}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-3 z-50 animate-fade-in">
                    <div className="space-y-1">
                      <Link
                        to="/photo-studio"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-100 bg-brand-50/70 dark:bg-brand-950/50 hover:bg-brand-100/80 dark:hover:bg-brand-900/60 transition"
                      >
                        <Camera className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                        {t('nav.photoStudio')}
                      </Link>
                      <Link
                        to="/login"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        <User className="w-4 h-4 text-slate-500" />
                        {t('nav.signin')}
                      </Link>
                      <Link
                        to="/signup"
                        onClick={() => setProfileOpen(false)}
                        className="btn-primary w-full !py-2 mt-1 text-xs"
                      >
                        {t('nav.signup')}
                      </Link>
                    </div>
                  </div>
                )}
              </div>
              <Link to="/signup" className="hidden md:inline-flex btn-primary whitespace-nowrap shrink-0">
                {t('nav.signup')}
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
