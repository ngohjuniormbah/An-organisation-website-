import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../assets/images';
import { MemberRecord } from '../types';
import { CheckCircle2, Download, Printer, ArrowLeft, LogIn, UserPlus, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

export const LoginView: React.FC = () => {
  const { t, registerMember, language, settings, setActivePage, members } = useApp();

  const [mode, setMode] = useState<'register' | 'login'>('login');

  // Registration fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState(language === 'fr' ? 'Cameroun' : 'Cameroon');
  const [agreedToCharter, setAgreedToCharter] = useState(true);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [memberCard, setMemberCard] = useState<MemberRecord | null>(null);
  const [downloadNotice, setDownloadNotice] = useState(false);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const created = registerMember({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        membershipType: 'regular',
        city: city.trim() || (language === 'fr' ? 'Douala' : 'Douala'),
        country: country.trim() || (language === 'fr' ? 'Cameroun' : 'Cameroon')
      });

      try {
        localStorage.setItem('lgd_current_member', JSON.stringify({
          id: created.id,
          fullName: created.fullName,
          email: created.email,
          membershipNumber: created.membershipNumber
        }));
      } catch {
        // Safe fallback
      }

      setIsSubmitting(false);
      setMemberCard(created);

      try {
        confetti({
          particleCount: 70,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#1C295E', '#334155', '#10B981']
        });
      } catch {
        // Safe fallback
      }
    }, 600);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!loginEmail.trim() || !loginPassword.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const existing = members.find(m => m.email.toLowerCase() === loginEmail.trim().toLowerCase());
      if (existing) {
        setMemberCard(existing);
      } else {
        const newCard: MemberRecord = {
          id: 'mem-' + Date.now(),
          fullName: loginEmail.split('@')[0].replace(/[._-]/g, ' ').toUpperCase(),
          email: loginEmail.trim(),
          phone: '+237 600 000 000',
          membershipType: 'regular',
          city: 'Douala',
          country: 'Cameroun',
          joinedDate: new Date().toISOString().split('T')[0],
          status: 'active',
          membershipNumber: `LGD-MEM-${Math.floor(100 + Math.random() * 900)}`
        };
        setMemberCard(newCard);
      }
      setIsSubmitting(false);

      try {
        confetti({
          particleCount: 50,
          spread: 50,
          origin: { y: 0.6 },
          colors: ['#1C295E', '#64748B']
        });
      } catch {
        // Safe fallback
      }
    }, 500);
  };

  const handleDownloadPass = () => {
    if (!memberCard) return;
    const summary = [
      settings.churchName,
      `${language === 'fr' ? 'Carte de Membre Officielle' : 'Official Membership Pass'}`,
      `----------------------------------------`,
      `${language === 'fr' ? 'Nom' : 'Name'}: ${memberCard.fullName}`,
      `${language === 'fr' ? 'Numéro' : 'Member ID'}: ${memberCard.membershipNumber}`,
      `${language === 'fr' ? 'Email' : 'Email'}: ${memberCard.email}`,
      `${language === 'fr' ? 'Ville' : 'City'}: ${memberCard.city || '-'}`,
      `${language === 'fr' ? 'Adhésion' : 'Joined'}: ${memberCard.joinedDate}`,
      `----------------------------------------`,
      t.meta.motto
    ].join('\n');

    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${memberCard.membershipNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadNotice(true);
    setTimeout(() => setDownloadNotice(false), 3000);
  };

  return (
    <div className="min-h-[82vh] bg-gradient-to-br from-[#EEF2FA] via-[#F5F7FC] to-[#E6ECF8] py-10 sm:py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center text-slate-800">
      <div className="w-full max-w-5xl mx-auto">

        {/* Main Split Portal Card */}
        <div className="bg-white border border-[#1C295E]/15 rounded-2xl shadow-[0_28px_70px_-15px_rgba(28,41,94,0.22)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">

          {/* Left Brand & Editorial Context Panel */}
          <div className="relative overflow-hidden lg:col-span-5 bg-gradient-to-br from-[#273B87] via-[#1C295E] to-[#111A42] text-white p-8 sm:p-10 flex flex-col justify-between gap-10">
            {/* Subtle layered navy glow accents */}
            <div aria-hidden="true" className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#3A54B4]/35 blur-2xl pointer-events-none" />
            <div aria-hidden="true" className="absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-[#2E469C]/35 blur-2xl pointer-events-none" />

            <div className="relative z-10 space-y-8">
              <button
                type="button"
                onClick={() => setActivePage('membership')}
                className="inline-flex items-center gap-2 text-xs font-medium text-blue-100/85 hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{language === 'fr' ? 'Retour à l’espace Membre' : 'Back to Membership'}</span>
              </button>

              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/35 bg-white/15 shadow-md shrink-0">
                  <img src={IMAGES.emblem} alt={settings.churchName} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="font-cinzel text-base font-bold text-white leading-snug">
                    La Gloire de Dieu
                  </p>
                  <p className="text-[11px] text-blue-200 tracking-wider uppercase font-semibold">
                    {language === 'fr' ? 'Portail des Membres' : 'Member Portal'}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h1 className="font-cinzel text-2xl sm:text-3xl font-bold text-white leading-tight">
                  {language === 'fr'
                    ? 'Votre Espace Personnel & Fraternel'
                    : 'Your Personal Member Space'}
                </h1>
                <p className="text-sm text-blue-100/90 leading-relaxed">
                  {language === 'fr'
                    ? 'Connectez-vous ou créez votre compte membre pour obtenir votre carte officielle et rester uni à notre communauté.'
                    : 'Sign in or create your member account to access your official digital pass and stay connected with our fellowship.'}
                </p>
              </div>
            </div>

            <div className="relative z-10 space-y-4 pt-6 border-t border-white/15">
              <div className="space-y-3 text-xs text-blue-50">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-white" />
                  </span>
                  <span>
                    {language === 'fr'
                      ? 'Carte de membre officielle générée instantanément'
                      : 'Instant official digital membership pass'}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-white" />
                  </span>
                  <span>
                    {language === 'fr'
                      ? 'Suivi pastoral, prière & vie communautaire'
                      : 'Pastoral fellowship, prayer & community updates'}
                  </span>
                </div>
              </div>
              <p className="font-cinzel text-[11px] tracking-widest text-blue-200/75 uppercase pt-2">
                Soli Deo Gloria • {settings.cityCountry}
              </p>
            </div>
          </div>

          {/* Right Form / Digital Member Pass Panel */}
          <div className="lg:col-span-7 bg-white p-8 sm:p-12 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {memberCard ? (
                /* Authenticated Digital Member Card */
                <motion.div
                  key="card"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-[#1C295E]">
                        {language === 'fr' ? 'Connexion Réussie' : 'Welcome to Your Portal'}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {language === 'fr'
                          ? 'Votre compte membre est actif. Voici votre carte officielle.'
                          : 'Your member account is active. Here is your official pass.'}
                      </p>
                    </div>
                  </div>

                  {/* Digital Card UI */}
                  <div className="relative rounded-2xl overflow-hidden bg-[#1C295E] text-white p-6 text-left shadow-lg">
                    <div className="flex items-center justify-between pb-3 border-b border-white/20">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full overflow-hidden border border-white/30 bg-slate-900">
                          <img src={IMAGES.emblem} alt="Emblem" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <h4 className="font-cinzel text-xs font-bold text-white">
                            {settings.churchName}
                          </h4>
                          <p className="text-[9px] text-slate-200 font-semibold uppercase tracking-wider">
                            {language === 'fr' ? 'MEMBRE OFFICIEL' : 'OFFICIAL MEMBER'}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-white tabular-nums">
                        {memberCard.membershipNumber}
                      </span>
                    </div>

                    <div className="py-5 space-y-1.5">
                      <p className="text-[9px] text-slate-300 uppercase tracking-widest font-medium">
                        {language === 'fr' ? 'Titulaire' : 'Cardholder'}
                      </p>
                      <p className="font-cinzel text-lg font-bold text-white tracking-wide">
                        {memberCard.fullName}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-200 pt-1">
                        <span>
                          <strong>{language === 'fr' ? 'Statut :' : 'Status:'}</strong>{' '}
                          <span className="text-emerald-300 font-semibold">ACTIF</span>
                        </span>
                        <span>
                          <strong>{language === 'fr' ? 'Ville :' : 'City:'}</strong>{' '}
                          {memberCard.city || 'Douala'}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/20 flex items-center justify-between text-[10px] text-slate-300">
                      <span className="tabular-nums">
                        {language === 'fr' ? 'Adhésion :' : 'Joined:'} {memberCard.joinedDate}
                      </span>
                      <span className="font-cinzel text-white/90">{t.meta.motto}</span>
                    </div>
                  </div>

                  {downloadNotice && (
                    <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2 text-center">
                      {language === 'fr'
                        ? 'Votre fiche de membre a été téléchargée.'
                        : 'Your membership pass has been downloaded.'}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-5 py-2.5 rounded-full bg-[#1C295E] hover:bg-[#15204B] text-white text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{language === 'fr' ? 'Imprimer' : 'Print'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadPass}
                      className="px-5 py-2.5 rounded-full border border-[#1C295E] text-[#1C295E] hover:bg-slate-50 text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{language === 'fr' ? 'Télécharger' : 'Download'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActivePage('home')}
                      className="px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 hover:border-[#1C295E] hover:text-[#1C295E] text-xs font-semibold cursor-pointer inline-flex items-center justify-center transition-colors"
                    >
                      <span>{language === 'fr' ? 'Accueil' : 'Home'}</span>
                    </button>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => setMemberCard(null)}
                      className="text-xs text-slate-500 hover:text-[#1C295E] underline cursor-pointer"
                    >
                      {language === 'fr' ? 'Changer de compte' : 'Switch account'}
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* Auth Form (Tabs: Sign In / Create Account) */
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {/* Segmented Mode Switcher */}
                  <div className="inline-flex w-full p-1 bg-slate-100 rounded-full">
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className={`flex-1 py-2.5 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        mode === 'login'
                          ? 'bg-[#1C295E] text-white shadow-xs'
                          : 'text-slate-600 hover:text-[#1C295E]'
                      }`}
                    >
                      {language === 'fr' ? 'Se Connecter' : 'Sign In'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('register')}
                      className={`flex-1 py-2.5 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        mode === 'register'
                          ? 'bg-[#1C295E] text-white shadow-xs'
                          : 'text-slate-600 hover:text-[#1C295E]'
                      }`}
                    >
                      {language === 'fr' ? 'Créer un Compte' : 'Create Account'}
                    </button>
                  </div>

                  {/* Form Heading */}
                  <div className="space-y-1">
                    <h2 className="font-cinzel text-2xl font-bold text-[#1C295E]">
                      {mode === 'login'
                        ? (language === 'fr' ? 'Connexion Membre' : 'Member Sign In')
                        : (language === 'fr' ? 'Nouvelle Adhésion' : 'Create Member Account')}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500">
                      {mode === 'login'
                        ? (language === 'fr'
                            ? 'Saisissez vos identifiants pour accéder à votre carte de membre.'
                            : 'Enter your credentials to access your membership portal.')
                        : (language === 'fr'
                            ? 'Complétez ce formulaire pour rejoindre officiellement l’association.'
                            : 'Complete the details below to receive your official membership pass.')}
                    </p>
                  </div>

                  {mode === 'login' ? (
                    /* Sign In Form */
                    <form onSubmit={handleLogin} className="space-y-4">
                      {loginError && (
                        <p className="text-xs text-rose-600 font-medium bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                          {loginError}
                        </p>
                      )}

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {language === 'fr' ? 'Adresse Email' : 'Email Address'} *
                        </label>
                        <input
                          type="email"
                          required
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="votre.email@exemple.com"
                          className="w-full px-4 py-3 text-sm bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:border-[#1C295E] focus:ring-2 focus:ring-[#1C295E]/10 transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {language === 'fr' ? 'Mot de passe' : 'Password'} *
                        </label>
                        <div className="relative">
                          <input
                            type={showLoginPassword ? 'text' : 'password'}
                            required
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            placeholder="••••••••••••"
                            className="w-full pl-4 pr-11 py-3 text-sm bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:border-[#1C295E] focus:ring-2 focus:ring-[#1C295E]/10 transition-all"
                          />
                          <button
                            type="button"
                            onClick={() => setShowLoginPassword((prev) => !prev)}
                            aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#1C295E] cursor-pointer"
                          >
                            {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full py-3.5 px-6 rounded-full bg-[#1C295E] hover:bg-[#15204B] text-white text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-50"
                        >
                          <LogIn className="w-4 h-4" />
                          <span>
                            {isSubmitting
                              ? (language === 'fr' ? 'Connexion en cours...' : 'Signing in...')
                              : (language === 'fr' ? 'Se Connecter' : 'Sign In')}
                          </span>
                        </button>
                      </div>

                      <div className="text-center pt-1">
                        <button
                          type="button"
                          onClick={() => setMode('register')}
                          className="text-xs text-slate-500 hover:text-[#1C295E] cursor-pointer"
                        >
                          {language === 'fr'
                            ? 'Pas encore de compte ? Créer un compte membre'
                            : "Don't have an account? Create a member account"}
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* Create Account Form */
                    <form onSubmit={handleRegister} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {language === 'fr' ? 'Nom complet' : 'Full Name'} *
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={language === 'fr' ? 'Ex: Emmanuel Mbah' : 'E.g., John Doe'}
                          className="w-full px-4 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:border-[#1C295E] focus:ring-2 focus:ring-[#1C295E]/10 transition-all"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            {language === 'fr' ? 'Adresse Email' : 'Email Address'} *
                          </label>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="votre.email@exemple.com"
                            className="w-full px-4 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:border-[#1C295E] focus:ring-2 focus:ring-[#1C295E]/10 transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            {language === 'fr' ? 'Mot de passe' : 'Password'} *
                          </label>
                          <div className="relative">
                            <input
                              type={showRegisterPassword ? 'text' : 'password'}
                              required
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="••••••••••••"
                              className="w-full pl-4 pr-10 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:border-[#1C295E] focus:ring-2 focus:ring-[#1C295E]/10 transition-all"
                            />
                            <button
                              type="button"
                              onClick={() => setShowRegisterPassword((prev) => !prev)}
                              aria-label={showRegisterPassword ? 'Hide password' : 'Show password'}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#1C295E] cursor-pointer"
                            >
                              {showRegisterPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            {language === 'fr' ? 'Téléphone' : 'Phone'}
                          </label>
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+237 600 000 000"
                            className="w-full px-3.5 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:border-[#1C295E] focus:ring-2 focus:ring-[#1C295E]/10 transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            {language === 'fr' ? 'Ville' : 'City'}
                          </label>
                          <input
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="Douala"
                            className="w-full px-3.5 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:border-[#1C295E] focus:ring-2 focus:ring-[#1C295E]/10 transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            {language === 'fr' ? 'Pays' : 'Country'}
                          </label>
                          <input
                            type="text"
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                            placeholder="Cameroun"
                            className="w-full px-3.5 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:border-[#1C295E] focus:ring-2 focus:ring-[#1C295E]/10 transition-all"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 pt-1 text-xs text-slate-600">
                        <input
                          type="checkbox"
                          id="charter-login"
                          checked={agreedToCharter}
                          onChange={(e) => setAgreedToCharter(e.target.checked)}
                          className="w-4 h-4 rounded-sm border-slate-300 text-[#1C295E] focus:ring-[#1C295E] cursor-pointer"
                        />
                        <label htmlFor="charter-login" className="cursor-pointer select-none">
                          {language === 'fr'
                            ? "J'accepte la charte chrétienne et fraternelle de l'association."
                            : 'I accept the Christian and fraternal charter of the association.'}
                        </label>
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={isSubmitting || !agreedToCharter}
                          className="w-full py-3.5 px-6 rounded-full bg-[#1C295E] hover:bg-[#15204B] text-white text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-50"
                        >
                          <UserPlus className="w-4 h-4" />
                          <span>
                            {isSubmitting
                              ? (language === 'fr' ? 'Création en cours...' : 'Creating...')
                              : (language === 'fr' ? 'Créer mon Compte Membre' : 'Create Member Account')}
                          </span>
                        </button>
                      </div>

                      <div className="text-center pt-1">
                        <button
                          type="button"
                          onClick={() => setMode('login')}
                          className="text-xs text-slate-500 hover:text-[#1C295E] cursor-pointer"
                        >
                          {language === 'fr'
                            ? 'Déjà membre ? Se connecter à votre compte'
                            : 'Already a member? Sign in to your account'}
                        </button>
                      </div>
                    </form>
                  )}

                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </div>
  );
};
