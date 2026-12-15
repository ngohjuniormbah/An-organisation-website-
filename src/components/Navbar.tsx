import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../assets/images';
import { PageId } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { language, setLanguage, activePage, setActivePage, t } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  
  // Controls navbar hiding when scrolling down, and reappearing when scrolling up
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (mobileMenuOpen) {
        setIsVisible(true);
        lastScrollY = currentScrollY;
        return;
      }

      // Hide when scrolling downwards past 60px, reappear when scrolling up or at top
      if (currentScrollY > 60 && currentScrollY > lastScrollY) {
        setIsVisible(false);
        setLangDropdownOpen(false);
      } else {
        setIsVisible(true);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const navLinks: { id: PageId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'who-we-are', label: t.nav.whoWeAre },
    { id: 'follow-us', label: t.nav.followUs },
    { id: 'donate', label: t.nav.donate },
    { id: 'membership', label: t.nav.membership },
    { id: 'contact', label: t.nav.contact },
  ];

  const handleNavClick = (id: PageId) => {
    setActivePage(id);
    setMobileMenuOpen(false);
    setLangDropdownOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 bg-white/95 backdrop-blur-md text-slate-800 transition-transform duration-300 ease-in-out ${
        isVisible ? 'translate-y-0' : '-translate-y-full pointer-events-none'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-4 xl:gap-8">
          
          {/* Zone 1: Logo & Brand on single horizontal line */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 group text-left shrink-0 cursor-pointer"
          >
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-200 bg-slate-900 shrink-0">
              <img
                src={IMAGES.emblem}
                alt="Emblème La Gloire de Dieu"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-cinzel text-xs min-[400px]:text-sm sm:text-lg font-bold tracking-tight whitespace-nowrap text-[#1C295E]">
              La Gloire de Dieu
            </span>
          </button>

          {/* Zone 2: Navigation Links on single horizontal line */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-3 shrink-0">
            {navLinks.map((link) => {
              const isActive = activePage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`relative px-3 py-1.5 text-xs xl:text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    isActive ? 'text-[#1C295E] font-semibold' : 'text-slate-600 hover:text-[#1C295E]'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-[#1C295E]"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Member Portal & Language Dropdown */}
          <div className="relative shrink-0 flex items-center gap-2">
            
            {/* Member Portal / Sign In */}
            <button
              onClick={() => handleNavClick('login')}
              className={`hidden sm:inline-flex items-center px-5 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors shadow-xs whitespace-nowrap shrink-0 ${
                activePage === 'login'
                  ? 'bg-[#10193E] text-white ring-2 ring-[#1C295E]/25'
                  : 'bg-[#1C295E] text-white hover:bg-[#26387D]'
              }`}
            >
              <span>{language === 'fr' ? 'Espace Membre' : 'Member Portal'}</span>
            </button>

            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer text-slate-700 hover:text-[#1C295E] transition-colors"
              aria-label="Sélectionner la langue / Select language"
              aria-expanded={langDropdownOpen}
            >
              <span className="sm:hidden">{language.toUpperCase()}</span>
              <span className="hidden sm:inline">{language === 'fr' ? 'Français' : 'English'}</span>
              <span className="text-[9px] text-slate-400">▼</span>
            </button>

            {/* Language Dropdown Menu */}
            <AnimatePresence>
              {langDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setLangDropdownOpen(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-10 w-36 bg-white text-slate-800 rounded-lg shadow-md border border-slate-100 py-1.5 z-50 overflow-hidden"
                  >
                    <button
                      onClick={() => {
                        setLanguage('fr');
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                        language === 'fr'
                          ? 'bg-slate-50 text-[#1C295E] font-bold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>Français (FR)</span>
                      {language === 'fr' && <span className="text-[#1C295E] font-bold">✓</span>}
                    </button>

                    <button
                      onClick={() => {
                        setLanguage('en');
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                        language === 'en'
                          ? 'bg-slate-50 text-[#1C295E] font-bold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>English (EN)</span>
                      {language === 'en' && <span className="text-[#1C295E] font-bold">✓</span>}
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {/* Mobile Menu Toggle Button */}
            <div className="flex items-center lg:hidden ml-1">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(open => !open)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-[#1C295E] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C295E]"
                aria-label={mobileMenuOpen
                  ? (language === 'fr' ? 'Fermer le menu' : 'Close menu')
                  : (language === 'fr' ? 'Ouvrir le menu' : 'Open menu')}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-primary-navigation"
              >
                {mobileMenuOpen ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-primary-navigation"
            aria-label={language === 'fr' ? 'Navigation mobile' : 'Mobile navigation'}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden border-b px-4 pt-3 pb-6 space-y-2 bg-white text-slate-800 border-slate-200"
          >
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                  activePage === link.id
                    ? 'bg-slate-50 text-[#1C295E] font-semibold'
                    : 'text-slate-700'
                }`}
                aria-current={activePage === link.id ? 'page' : undefined}
              >
                <span>{link.label}</span>
                <span className="text-slate-400 text-xs">→</span>
              </button>
            ))}

            <button
              onClick={() => handleNavClick('login')}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-left text-sm font-medium cursor-pointer ${
                activePage === 'login'
                  ? 'bg-slate-50 text-[#1C295E] font-semibold'
                  : 'text-slate-700'
              }`}
            >
              <span>{language === 'fr' ? 'Espace Membre (Connexion)' : 'Member Portal (Sign In)'}</span>
              <span className="text-slate-400 text-xs">→</span>
            </button>

            {/* Mobile Language Switcher */}
            <div className="pt-3 border-t flex items-center justify-between px-1 border-slate-100">
              <span className="text-xs font-medium text-slate-500">
                {t.nav.languageLabel}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setLanguage('fr');
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                    language === 'fr'
                      ? 'bg-[#1C295E] text-white font-bold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Français
                </button>
                <button
                  onClick={() => {
                    setLanguage('en');
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                    language === 'en'
                      ? 'bg-[#1C295E] text-white font-bold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  English
                </button>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
