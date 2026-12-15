import React from 'react';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../assets/images';
import { PageId } from '../types';

export const Footer: React.FC = () => {
  const { setActivePage, settings, language } = useApp();

  const navTo = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#1C295E] text-white py-10 sm:py-12 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

        {/* Top Row: Brand Summary + Clean Navigation + Direct Contact */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-8 border-b border-white/10">

          {/* Brand & 1-line Summary */}
          <div className="flex items-start sm:items-center gap-3.5 max-w-md">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-white/10 p-0.5 shrink-0">
              <img
                src={IMAGES.emblem}
                alt="La Gloire de Dieu"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <div className="space-y-1">
              <h3 className="font-cinzel text-base font-bold text-white tracking-wide">
                La Gloire de Dieu
              </h3>
              <p className="text-xs text-white/70 leading-relaxed">
                {language === 'fr'
                  ? 'Église & Association dédiée à la Parole de Dieu, à la prière et à la solidarité.'
                  : 'Church & Association dedicated to God’s Word, prayer, and compassionate outreach.'}
              </p>
            </div>
          </div>

          {/* Summarized Navigation Links */}
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm text-white/80">
            <button
              type="button"
              onClick={() => navTo('home')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {language === 'fr' ? 'Accueil' : 'Home'}
            </button>
            <button
              type="button"
              onClick={() => navTo('who-we-are')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {language === 'fr' ? 'Qui Sommes-Nous' : 'Who We Are'}
            </button>
            <button
              type="button"
              onClick={() => navTo('follow-us')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {language === 'fr' ? 'Nous Suivre' : 'Follow Us'}
            </button>
            <button
              type="button"
              onClick={() => navTo('donate')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {language === 'fr' ? 'Faire un Don' : 'Donate'}
            </button>
            <button
              type="button"
              onClick={() => navTo('membership')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {language === 'fr' ? 'Devenir Membre' : 'Membership'}
            </button>
            <button
              type="button"
              onClick={() => navTo('contact')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {language === 'fr' ? 'Contact' : 'Contact'}
            </button>
          </nav>

        </div>

        {/* Bottom Bar: Copyright, Direct Contact Summary & Motto */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} {settings.churchName}. {language === 'fr' ? 'Tous droits réservés.' : 'All rights reserved.'}
          </p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-white/75 tabular-nums">
            <span>{settings.phone}</span>
            <span aria-hidden="true">·</span>
            <span>{settings.email}</span>
            <span aria-hidden="true">·</span>
            <span className="font-cinzel text-white/85">Soli Deo Gloria</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
