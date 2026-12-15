import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Lock,
  Plus,
  Trash2,
  ExternalLink,
  Video,
  BookOpen,
  Image as ImageIcon,
  Star,
  Mail,
  Download,
  LogOut,
  Heart,
  Link as LinkIcon,
  Upload,
  FileText,
  Check,
  ChevronRight,
  Bell,
  ShieldCheck
} from 'lucide-react';
import { Campaign, MediaItem } from '../types';
import { IMAGES } from '../assets/images';

type AdminTab = 'reviews' | 'gallery' | 'media' | 'campaigns' | 'forms';
type SourceMode = 'link' | 'device';

export const AdminView: React.FC = () => {
  const {
    campaigns,
    addCampaign,
    updateCampaign,
    deleteCampaign,
    donations,
    updateDonationStatus,
    deleteDonation,
    members,
    deleteMember,
    mediaList,
    addMedia,
    deleteMedia,
    reviews,
    addReview,
    deleteReview,
    toggleApproveReview,
    contactMessages,
    markContactMessageStatus,
    deleteContactMessage,
    gallery,
    addGalleryItem,
    deleteGalleryItem,
    isAdminLoggedIn,
    adminSessionChecked,
    adminAuthUnavailable,
    loginAdmin,
    logoutAdmin,
    language,
    setLanguage,
    setActivePage
  } = useApp();

  const isFr = language === 'fr';

  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<'invalid' | 'unavailable' | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('reviews');

  // Sub-tabs
  const [mediaType, setMediaType] = useState<'video' | 'book'>('video');
  const [formSubTab, setFormSubTab] = useState<'donations' | 'contacts' | 'members'>('donations');

  // Review Form state
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewCity, setNewReviewCity] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');

  // Gallery Form state (Link or Device)
  const [galSourceMode, setGalSourceMode] = useState<SourceMode>('device');
  const [newGalTitle, setNewGalTitle] = useState('');
  const [newGalCategory, setNewGalCategory] = useState('Culte & Louange');
  const [newGalSrc, setNewGalSrc] = useState('');
  const [newGalFileName, setNewGalFileName] = useState('');
  const [newGalDesc, setNewGalDesc] = useState('');

  // Video Form state (Link or Device)
  const [videoSourceMode, setVideoSourceMode] = useState<SourceMode>('link');
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoSpeaker, setNewVideoSpeaker] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoFileName, setNewVideoFileName] = useState('');
  const [newVideoCategory, setNewVideoCategory] = useState('Prédication');
  const [newVideoDesc, setNewVideoDesc] = useState('');

  // Book / Prayer PDF Form state (Link or Device)
  const [bookSourceMode, setBookSourceMode] = useState<SourceMode>('device');
  const [newBookTitle, setNewBookTitle] = useState('');
  const [newBookAuthor, setNewBookAuthor] = useState('');
  const [newBookDownloadUrl, setNewBookDownloadUrl] = useState('');
  const [newBookFileName, setNewBookFileName] = useState('');
  const [newBookPages, setNewBookPages] = useState('');
  const [newBookDesc, setNewBookDesc] = useState('');

  // Campaign / Fundraising Form state
  const [showAddCampaign, setShowAddCampaign] = useState(false);
  const [campSourceMode, setCampSourceMode] = useState<SourceMode>('link');
  const [newCampTitle, setNewCampTitle] = useState('');
  const [newCampDesc, setNewCampDesc] = useState('');
  const [newCampTarget, setNewCampTarget] = useState('10000');
  const [newCampLocation, setNewCampLocation] = useState('');
  const [newCampImage, setNewCampImage] = useState('');
  const [newCampImageName, setNewCampImageName] = useState('');

  // File import helper (Data URL for images/small PDFs, ObjectURL for large videos/PDFs)
  const handleFileImport = (
    file: File | undefined,
    onResult: (url: string, fileName: string) => void,
    preferObjectUrlForLarge = true
  ) => {
    if (!file) return;
    if (preferObjectUrlForLarge && file.size > 1_800_000) {
      const objectUrl = URL.createObjectURL(file);
      onResult(objectUrl, file.name);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onResult(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (await loginAdmin(passwordInput)) {
        setAuthError(null);
        setPasswordInput('');
      } else {
        setAuthError('invalid');
      }
    } catch {
      setAuthError('unavailable');
    }
  };

  const handleCreateReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewAuthor.trim() || !newReviewComment.trim()) return;
    addReview({
      name: newReviewAuthor.trim(),
      authorName: newReviewAuthor.trim(),
      roleOrCity: newReviewCity.trim() || undefined,
      rating: newReviewRating,
      comment: newReviewComment.trim(),
      approved: true
    });
    setNewReviewAuthor('');
    setNewReviewCity('');
    setNewReviewRating(5);
    setNewReviewComment('');
  };

  const handleCreateGalleryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGalTitle.trim() || !newGalSrc.trim()) return;
    addGalleryItem({
      titleFr: newGalTitle.trim(),
      titleEn: newGalTitle.trim(),
      category: newGalCategory,
      src: newGalSrc.trim(),
      descFr: newGalDesc.trim(),
      descEn: newGalDesc.trim()
    });
    setNewGalTitle('');
    setNewGalSrc('');
    setNewGalFileName('');
    setNewGalDesc('');
  };

  const handleCreateVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVideoTitle.trim() || !newVideoUrl.trim()) return;
    const item: MediaItem = {
      id: 'med-' + Date.now(),
      type: 'video',
      titleFr: newVideoTitle.trim(),
      titleEn: newVideoTitle.trim(),
      descriptionFr: newVideoDesc.trim(),
      descriptionEn: newVideoDesc.trim(),
      speakerOrAuthor: newVideoSpeaker.trim() || (isFr ? 'Direction Pastorale' : 'Pastoral Team'),
      date: new Date().toISOString().split('T')[0],
      videoUrl: newVideoUrl.trim(),
      sourceType: videoSourceMode === 'device' ? 'file' : 'link',
      fileName: newVideoFileName || undefined,
      categoryTag: newVideoCategory
    };
    addMedia(item);
    setNewVideoTitle('');
    setNewVideoSpeaker('');
    setNewVideoUrl('');
    setNewVideoFileName('');
    setNewVideoDesc('');
  };

  const handleCreateBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBookTitle.trim() || !newBookDownloadUrl.trim()) return;
    const item: MediaItem = {
      id: 'med-' + Date.now(),
      type: 'book',
      titleFr: newBookTitle.trim(),
      titleEn: newBookTitle.trim(),
      descriptionFr: newBookDesc.trim(),
      descriptionEn: newBookDesc.trim(),
      speakerOrAuthor: newBookAuthor.trim() || (isFr ? 'Collège Pastoral' : 'Pastoral Ministry'),
      date: new Date().toISOString().split('T')[0],
      downloadUrl: newBookDownloadUrl.trim(),
      sourceType: bookSourceMode === 'device' ? 'file' : 'link',
      fileName: newBookFileName || undefined,
      durationOrPages: newBookPages.trim() ? `${newBookPages.trim()} pages` : 'PDF',
      categoryTag: isFr ? 'Livre & Prière (PDF)' : 'Book & Prayer (PDF)'
    };
    addMedia(item);
    setNewBookTitle('');
    setNewBookAuthor('');
    setNewBookDownloadUrl('');
    setNewBookFileName('');
    setNewBookPages('');
    setNewBookDesc('');
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampTitle.trim()) return;
    const target = parseInt(newCampTarget, 10) || 10000;
    const created: Campaign = {
      id: 'camp-' + Date.now(),
      titleFr: newCampTitle.trim(),
      titleEn: newCampTitle.trim(),
      descriptionFr: newCampDesc.trim() || newCampTitle.trim(),
      descriptionEn: newCampDesc.trim() || newCampTitle.trim(),
      category: 'humanitarian',
      targetAmount: target,
      currentAmount: 0,
      donorsCount: 0,
      urgent: false,
      location: newCampLocation.trim() || (isFr ? 'International' : 'International'),
      imageUrl: newCampImage.trim() || undefined
    };
    addCampaign(created);
    setShowAddCampaign(false);
    setNewCampTitle('');
    setNewCampDesc('');
    setNewCampLocation('');
    setNewCampImage('');
    setNewCampImageName('');
  };

  const exportDonationsCsv = () => {
    const headers = ['Référence', 'Nom Donateur', 'Email', 'Téléphone', 'Ville', 'Pays', 'Projet', 'Date', 'Statut', 'Message'];
    const rows = donations.map(d => [
      d.receiptNumber,
      d.donorName,
      d.email,
      d.phone || '',
      d.city || '',
      d.country || '',
      d.campaignTitle || '',
      d.date,
      d.status,
      (d.message || '').replace(/"/g, '""')
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.map(f => `"${f}"`).join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `donations_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportContactsCsv = () => {
    const headers = ['Date', 'Nom', 'Email', 'Sujet', 'Message', 'Statut'];
    const rows = contactMessages.map(m => [
      m.date,
      m.name,
      m.email,
      m.subject,
      (m.message || '').replace(/"/g, '""'),
      m.status
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.map(f => `"${f}"`).join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `contacts_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportMembersCsv = () => {
    const headers = ['Matricule', 'Nom Complet', 'Email', 'Téléphone', 'Ville', 'Pays', 'Date Adhésion', 'Statut'];
    const rows = members.map(m => [
      m.membershipNumber,
      m.fullName,
      m.email,
      m.phone,
      m.city,
      m.country,
      m.joinedDate,
      m.status
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.map(f => `"${f}"`).join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `membres_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // Clean Login Gate (Website colors only)
  if (!isAdminLoggedIn && !adminSessionChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6FA] text-sm text-slate-500">
        {isFr ? 'Vérification de la session administrateur…' : 'Checking administrator session…'}
      </div>
    );
  }

  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen grid lg:grid-cols-[1.05fr_0.95fr] bg-[#F4F6FA]">
        <div className="hidden lg:flex relative overflow-hidden bg-[#10193E] text-white">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #8198E8 0, transparent 24%), radial-gradient(circle at 80% 70%, #8198E8 0, transparent 28%)' }} />
          <div className="relative z-10 flex flex-col justify-between w-full p-14">
            <div className="flex items-center gap-3">
              <img src={IMAGES.emblem} alt="La Gloire de Dieu" className="w-11 h-11 rounded-full border border-white/20 bg-white" />
              <div>
                <p className="font-cinzel font-bold">La Gloire de Dieu</p>
                <p className="text-xs text-white/60">{isFr ? 'Portail administratif' : 'Administration portal'}</p>
              </div>
            </div>
            <div className="max-w-md">
              <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h1 className="font-cinzel text-4xl font-bold leading-tight">
                {isFr ? 'Gestion centralisée de l’église' : 'Central church management'}
              </h1>
              <p className="mt-5 text-sm leading-7 text-white/65">
                {isFr
                  ? 'Administrez les contenus, les membres, les dons et les activités depuis un espace sécurisé.'
                  : 'Manage content, members, donations and ministry activity from one secure workspace.'}
              </p>
            </div>
            <p className="text-xs text-white/40">© 2026 La Gloire de Dieu</p>
          </div>
        </div>

        <div className="flex items-center justify-center px-5 py-10">
          <div className="w-full max-w-md">
            <div className="flex justify-between items-center mb-10">
              <div className="lg:hidden flex items-center gap-2">
                <img src={IMAGES.emblem} alt="Logo" className="w-9 h-9 rounded-full border border-slate-200 bg-white" />
                <span className="font-cinzel text-sm font-bold text-[#1C295E]">La Gloire de Dieu</span>
              </div>
              <div className="ml-auto inline-flex items-center border border-slate-200 rounded-lg overflow-hidden text-xs font-semibold bg-white">
                <button type="button" onClick={() => setLanguage('fr')} className={`px-3 py-2 ${isFr ? 'bg-[#1C295E] text-white' : 'text-slate-500'}`}>FR</button>
                <button type="button" onClick={() => setLanguage('en')} className={`px-3 py-2 ${!isFr ? 'bg-[#1C295E] text-white' : 'text-slate-500'}`}>EN</button>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-7 sm:p-8 shadow-[0_20px_60px_-30px_rgba(28,41,94,0.35)]">
              <div className="w-11 h-11 rounded-xl bg-[#1C295E]/8 text-[#1C295E] flex items-center justify-center mb-5">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="font-cinzel text-2xl font-bold text-[#1C295E]">{isFr ? 'Connexion administrateur' : 'Administrator sign in'}</h2>
              <p className="mt-2 text-sm text-slate-500">{isFr ? 'Accédez à votre espace de gestion.' : 'Access your management workspace.'}</p>

              <form onSubmit={handleLogin} className="mt-7 space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">{isFr ? 'Code d’accès' : 'Access code'}</label>
                  <input
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder={isFr ? 'Entrez votre code' : 'Enter your code'}
                    className="w-full h-12 px-4 text-sm border border-slate-200 rounded-xl bg-slate-50/60 focus:outline-none focus:ring-2 focus:ring-[#1C295E]/10 focus:border-[#1C295E]"
                  />
                </div>
                {(adminAuthUnavailable || authError === 'unavailable') && (
                  <p className="text-xs font-semibold text-[#1C295E]">
                    {isFr
                      ? 'Authentification indisponible. Configurez ADMIN_PASSWORD et ADMIN_SESSION_SECRET côté serveur.'
                      : 'Authentication unavailable. Configure ADMIN_PASSWORD and ADMIN_SESSION_SECRET on the server.'}
                  </p>
                )}
                {authError === 'invalid' && <p className="text-xs font-semibold text-[#1C295E]">{isFr ? 'Code incorrect. Veuillez réessayer.' : 'Incorrect code. Please try again.'}</p>}
                <button type="submit" className="w-full h-12 rounded-xl bg-[#1C295E] hover:bg-[#152048] text-white text-sm font-bold transition-colors cursor-pointer">
                  {isFr ? 'Accéder à l’administration' : 'Open administration'}
                </button>
              </form>
            </div>

            <button type="button" onClick={() => setActivePage('home')} className="mt-6 mx-auto flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-[#1C295E] cursor-pointer">
              <ChevronRight className="w-3.5 h-3.5 rotate-180" />
              {isFr ? 'Retour au site public' : 'Back to public site'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const videosList = mediaList.filter(m => m.type !== 'book');
  const booksList = mediaList.filter(m => m.type === 'book');

  const TABS: { id: AdminTab; label: string; count: number; icon: React.FC<{ className?: string }> }[] = [
    { id: 'reviews', label: isFr ? 'Avis & Témoignages' : 'Reviews', count: reviews.length, icon: Star },
    { id: 'gallery', label: isFr ? 'Galerie' : 'Gallery', count: gallery.length, icon: ImageIcon },
    { id: 'media', label: isFr ? 'Vidéos & Livres / PDF' : 'Videos & Books / PDF', count: mediaList.length, icon: Video },
    { id: 'campaigns', label: isFr ? 'Missions & Collecte' : 'Missions & Fundraising', count: campaigns.length, icon: Heart },
    { id: 'forms', label: isFr ? 'Formulaires reçus' : 'Submissions', count: donations.length + contactMessages.length + members.length, icon: Mail },
  ];

  return (
    <div className="min-h-screen bg-[#eef0f6] text-slate-700 lg:flex">
      <aside className="hidden lg:flex lg:flex-col lg:w-[190px] lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-50">
        <div className="h-[64px] px-4 flex items-center border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#1C295E] text-white flex items-center justify-center font-black text-xs">LG</div>
            <p className="text-sm font-bold text-slate-800">LGD Admin</p>
          </div>
        </div>

        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto" aria-label="Admin sections">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full h-9 px-2.5 rounded-md flex items-center gap-2.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  isActive ? 'bg-[#1C295E]/8 text-[#1C295E]' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate text-left">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-2 border-t border-slate-100">
          <button onClick={() => setActivePage('home')} className="w-full h-9 px-2.5 rounded-md flex items-center gap-2.5 text-[11px] font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800 cursor-pointer">
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{isFr ? 'Site public' : 'Public site'}</span>
          </button>
        </div>
      </aside>

      <div className="lg:ml-[190px] flex-1 min-w-0">
        <header className="h-[64px] px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200 sticky top-0 z-40 flex items-center justify-between gap-4">
          <div className="lg:hidden flex items-center gap-3">
            <div className="w-7 h-7 rounded-md bg-[#1C295E] text-white flex items-center justify-center font-black text-xs">LG</div>
            <span className="text-sm font-bold text-slate-800">LGD Admin</span>
          </div>

          <div className="hidden lg:block">
            <h1 className="text-[13px] font-bold text-slate-800">{TABS.find(tab => tab.id === activeTab)?.label}</h1>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <div className="inline-flex h-8 items-center rounded-md border border-slate-200 overflow-hidden text-[11px] font-semibold">
              <button type="button" onClick={() => setLanguage('fr')} className={`h-full px-2.5 cursor-pointer ${isFr ? 'bg-[#1C295E] text-white' : 'bg-white text-slate-500 hover:text-[#1C295E]'}`}>
                Français
              </button>
              <button type="button" onClick={() => setLanguage('en')} className={`h-full px-2.5 cursor-pointer ${!isFr ? 'bg-[#1C295E] text-white' : 'bg-white text-slate-500 hover:text-[#1C295E]'}`}>
                English
              </button>
            </div>
            <button type="button" className="w-8 h-8 flex items-center justify-center text-slate-400 cursor-pointer" aria-label="Notifications">
              <Bell className="w-4 h-4" />
            </button>
            <button onClick={logoutAdmin} className="hidden sm:flex w-8 h-8 items-center justify-center text-slate-400 hover:text-[#1C295E] cursor-pointer" title={isFr ? 'Déconnexion' : 'Sign Out'}>
              <LogOut className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => setLanguage(isFr ? 'en' : 'fr')} className="w-7 h-7 rounded-full overflow-hidden border border-slate-200 cursor-pointer" title={isFr ? 'Switch to English' : 'Passer en français'}>
              <img src={IMAGES.emblem} alt="Profile" className="w-full h-full object-cover" />
            </button>
          </div>
        </header>

        <nav className="lg:hidden flex overflow-x-auto border-b border-slate-200 bg-white px-3" aria-label="Admin sections">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`h-12 px-3 flex items-center gap-2 shrink-0 text-xs font-bold border-b-2 ${isActive ? 'border-[#1C295E] text-[#1C295E]' : 'border-transparent text-slate-500'}`}>
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <main className="px-4 sm:px-5 lg:px-6 py-5 sm:py-6 max-w-[1500px] mx-auto">

        {/* ========================================================= */}
        {/* TAB 1: REVIEWS                                            */}
        {/* ========================================================= */}
        {activeTab === 'reviews' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-[15px] sm:text-[17px] font-bold text-slate-800">
                {isFr ? 'Avis & Témoignages' : 'Reviews & Testimonials'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {isFr
                  ? 'Ajoutez et modérez les témoignages affichés sur la page d’accueil.'
                  : 'Add and manage testimonials displayed on the home page.'}
              </p>
            </div>

            {/* Add Review Form */}
            <form onSubmit={handleCreateReview} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <h3 className="text-sm font-bold text-[#1C295E]">
                {isFr ? 'Ajouter un témoignage' : 'Add a review'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isFr ? 'Nom complet *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newReviewAuthor}
                    onChange={(e) => setNewReviewAuthor(e.target.value)}
                    placeholder={isFr ? 'Ex: Frère Marc K.' : 'E.g. Mark K.'}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isFr ? 'Ville ou Rôle' : 'City or Role'}
                  </label>
                  <input
                    type="text"
                    value={newReviewCity}
                    onChange={(e) => setNewReviewCity(e.target.value)}
                    placeholder={isFr ? 'Ex: Douala / Membre' : 'E.g. Paris / Member'}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isFr ? 'Évaluation' : 'Rating'}
                  </label>
                  <div className="flex items-center gap-1 pt-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReviewRating(star)}
                        className="cursor-pointer p-0.5"
                        aria-label={`${star} stars`}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            star <= newReviewRating ? 'text-[#1C295E] fill-[#1C295E]' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs text-slate-500 ml-2 tabular-nums">{newReviewRating}/5</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isFr ? 'Témoignage *' : 'Review text *'}
                </label>
                <textarea
                  required
                  rows={3}
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  placeholder={isFr ? 'Écrivez le témoignage ici...' : 'Write the testimonial here...'}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1C295E] hover:bg-[#152048] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isFr ? 'Publier l’avis' : 'Publish Review'}</span>
                </button>
              </div>
            </form>

            {/* Reviews List */}
            {reviews.length === 0 ? (
              <div className="bg-white p-10 rounded-xl border border-slate-200 text-center space-y-1">
                <p className="text-sm font-medium text-slate-700">
                  {isFr ? 'Aucun avis enregistré pour le moment.' : 'No reviews published yet.'}
                </p>
                <p className="text-xs text-slate-500">
                  {isFr ? 'Utilisez le formulaire ci-dessus pour publier le premier témoignage.' : 'Use the form above to publish your first testimonial.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviews.map(rev => (
                  <div key={rev.id} className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h4 className="font-bold text-sm text-[#1C295E]">{rev.name || rev.authorName}</h4>
                          {rev.roleOrCity && <span className="text-xs text-slate-500">{rev.roleOrCity}</span>}
                        </div>
                        <div className="flex text-[#1C295E]">
                          {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-[#1C295E]" />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">"{rev.comment}"</p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <button
                        onClick={() => toggleApproveReview(rev.id)}
                        className="font-semibold text-[#1C295E] hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{rev.approved ? (isFr ? 'Visible sur le site' : 'Visible on site') : (isFr ? 'Masqué' : 'Hidden')}</span>
                      </button>
                      <button
                        onClick={() => deleteReview(rev.id)}
                        className="text-slate-400 hover:text-[#1C295E] cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{isFr ? 'Supprimer' : 'Delete'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: GALLERY (IMPORT FROM DEVICE OR LINK)               */}
        {/* ========================================================= */}
        {activeTab === 'gallery' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-[15px] sm:text-[17px] font-bold text-slate-800">
                {isFr ? 'Galerie Photos' : 'Photo Gallery'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {isFr
                  ? 'Importez des photos depuis votre appareil ou via un lien pour la galerie du site.'
                  : 'Import photos from your device or via URL for the website gallery.'}
              </p>
            </div>

            <form onSubmit={handleCreateGalleryItem} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-[#1C295E]">
                  {isFr ? 'Ajouter une photo' : 'Add a photo'}
                </h3>

                {/* Source Switch: Device vs Link */}
                <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setGalSourceMode('device')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 cursor-pointer transition-colors ${
                      galSourceMode === 'device' ? 'bg-[#1C295E] text-white' : 'bg-white text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Depuis l’appareil' : 'From Device'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGalSourceMode('link')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 cursor-pointer transition-colors ${
                      galSourceMode === 'link' ? 'bg-[#1C295E] text-white' : 'bg-white text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <LinkIcon className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Via un lien' : 'Via Link'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isFr ? 'Titre de la photo *' : 'Photo Title *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newGalTitle}
                    onChange={(e) => setNewGalTitle(e.target.value)}
                    placeholder={isFr ? 'Ex: Culte d’adoration' : 'E.g. Sunday Worship'}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isFr ? 'Catégorie' : 'Category'}
                  </label>
                  <select
                    value={newGalCategory}
                    onChange={(e) => setNewGalCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white cursor-pointer focus:outline-hidden focus:border-[#1C295E]"
                  >
                    <option value="Culte & Louange">{isFr ? 'Culte & Louange' : 'Worship & Praise'}</option>
                    <option value="Secours Humanitaire">{isFr ? 'Secours Humanitaire' : 'Humanitarian Relief'}</option>
                    <option value="Enseignement & Bible">{isFr ? 'Enseignement & Bible' : 'Bible & Teaching'}</option>
                    <option value="Construction & Mission">{isFr ? 'Construction & Mission' : 'Missions & Building'}</option>
                  </select>
                </div>
              </div>

              {galSourceMode === 'device' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isFr ? 'Importer une image depuis votre appareil *' : 'Import image from your device *'}
                  </label>
                  <label className="flex items-center justify-between px-4 py-3 border border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-[#1C295E] transition-colors bg-slate-50/50">
                    <span className="text-xs text-slate-600 truncate">
                      {newGalFileName || (isFr ? 'Choisir une image (JPG, PNG, WEBP)...' : 'Choose an image file (JPG, PNG, WEBP)...')}
                    </span>
                    <span className="text-xs font-semibold text-[#1C295E] shrink-0 ml-3">
                      {isFr ? 'Parcourir' : 'Browse'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileImport(e.target.files?.[0], (url, name) => {
                          setNewGalSrc(url);
                          setNewGalFileName(name);
                        }, false)
                      }
                    />
                  </label>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isFr ? 'Lien de l’image (URL) *' : 'Image Link (URL) *'}
                  </label>
                  <input
                    type="url"
                    required
                    value={newGalSrc}
                    onChange={(e) => setNewGalSrc(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isFr ? 'Description (optionnel)' : 'Description (optional)'}
                </label>
                <input
                  type="text"
                  value={newGalDesc}
                  onChange={(e) => setNewGalDesc(e.target.value)}
                  placeholder={isFr ? 'Brève légende...' : 'Short caption...'}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!newGalTitle.trim() || !newGalSrc.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1C295E] hover:bg-[#152048] disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isFr ? 'Ajouter à la galerie' : 'Add to Gallery'}</span>
                </button>
              </div>
            </form>

            {gallery.length === 0 ? (
              <div className="bg-white p-10 rounded-xl border border-slate-200 text-center space-y-1">
                <p className="text-sm font-medium text-slate-700">
                  {isFr ? 'Aucune photo dans la galerie.' : 'No photos in the gallery yet.'}
                </p>
                <p className="text-xs text-slate-500">
                  {isFr ? 'Importez une image depuis votre appareil ou collez un lien ci-dessus.' : 'Import a photo from your device or paste a link above.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {gallery.map(item => (
                  <div key={item.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="aspect-4/3 bg-slate-100 overflow-hidden">
                      <img src={item.src} alt={item.titleFr} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3 space-y-1">
                      <p className="text-[11px] text-slate-500">{item.category}</p>
                      <h4 className="font-bold text-xs text-[#1C295E] truncate">{item.titleFr}</h4>
                      <div className="pt-2 flex justify-end">
                        <button
                          onClick={() => deleteGalleryItem(item.id)}
                          className="text-xs text-slate-400 hover:text-[#1C295E] flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>{isFr ? 'Supprimer' : 'Delete'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: VIDEOS, PREACHING & BOOKS / PDF (LINK OR DEVICE)   */}
        {/* ========================================================= */}
        {activeTab === 'media' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-[15px] sm:text-[17px] font-bold text-slate-800">
                  {isFr ? 'Vidéos, Prédications & Livres / PDF' : 'Videos, Preaching & Books / PDF'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {isFr
                    ? 'Publiez via un lien externe ou importez directement un fichier depuis votre appareil.'
                    : 'Publish via external link or import files directly from your device.'}
                </p>
              </div>

              {/* Clean Sub-switcher (Flat, no shadows) */}
              <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden bg-white shrink-0">
                <button
                  onClick={() => setMediaType('video')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    mediaType === 'video' ? 'bg-[#1C295E] text-white' : 'text-slate-600 hover:text-[#1C295E]'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>{isFr ? `Vidéos (${videosList.length})` : `Videos (${videosList.length})`}</span>
                </button>
                <button
                  onClick={() => setMediaType('book')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    mediaType === 'book' ? 'bg-[#1C295E] text-white' : 'text-slate-600 hover:text-[#1C295E]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{isFr ? `Livres & PDF (${booksList.length})` : `Books & PDF (${booksList.length})`}</span>
                </button>
              </div>
            </div>

            {mediaType === 'video' ? (
              <div className="space-y-6">
                <form onSubmit={handleCreateVideo} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-sm font-bold text-[#1C295E]">
                      {isFr ? 'Publier une vidéo ou prédication' : 'Post a video or sermon'}
                    </h3>

                    <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => { setVideoSourceMode('link'); setNewVideoUrl(''); setNewVideoFileName(''); }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 cursor-pointer transition-colors ${
                          videoSourceMode === 'link' ? 'bg-[#1C295E] text-white' : 'bg-white text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <LinkIcon className="w-3.5 h-3.5" />
                        <span>{isFr ? 'Importer un lien' : 'Import Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => { setVideoSourceMode('device'); setNewVideoUrl(''); setNewVideoFileName(''); }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 cursor-pointer transition-colors ${
                          videoSourceMode === 'device' ? 'bg-[#1C295E] text-white' : 'bg-white text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isFr ? 'Depuis l’appareil' : 'From Device'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isFr ? 'Titre *' : 'Title *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={newVideoTitle}
                        onChange={(e) => setNewVideoTitle(e.target.value)}
                        placeholder={isFr ? 'Ex: La puissance de la foi' : 'E.g. The Power of Faith'}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isFr ? 'Prédicateur / Orateur' : 'Speaker'}
                      </label>
                      <input
                        type="text"
                        value={newVideoSpeaker}
                        onChange={(e) => setNewVideoSpeaker(e.target.value)}
                        placeholder={isFr ? 'Ex: Pasteur Principal' : 'E.g. Senior Pastor'}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isFr ? 'Catégorie' : 'Category'}
                      </label>
                      <select
                        value={newVideoCategory}
                        onChange={(e) => setNewVideoCategory(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white cursor-pointer focus:outline-hidden focus:border-[#1C295E]"
                      >
                        <option value="Prédication">{isFr ? 'Prédication' : 'Sermon'}</option>
                        <option value="Culte en Direct">{isFr ? 'Culte en Direct' : 'Live Service'}</option>
                        <option value="Étude Biblique">{isFr ? 'Étude Biblique' : 'Bible Study'}</option>
                        <option value="Prière">{isFr ? 'Prière' : 'Prayer'}</option>
                      </select>
                    </div>
                  </div>

                  {videoSourceMode === 'link' ? (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isFr ? 'Lien vidéo (YouTube, Vimeo, MP4) *' : 'Video URL (YouTube, Vimeo, MP4) *'}
                      </label>
                      <input
                        type="url"
                        required
                        value={newVideoUrl}
                        onChange={(e) => setNewVideoUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isFr ? 'Importer une vidéo depuis votre appareil *' : 'Import video file from device *'}
                      </label>
                      <label className="flex items-center justify-between px-4 py-3 border border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-[#1C295E] transition-colors bg-slate-50/50">
                        <span className="text-xs text-slate-600 truncate">
                          {newVideoFileName || (isFr ? 'Sélectionner un fichier vidéo (MP4, MOV, WebM)...' : 'Select video file (MP4, MOV, WebM)...')}
                        </span>
                        <span className="text-xs font-semibold text-[#1C295E] shrink-0 ml-3">
                          {isFr ? 'Parcourir' : 'Browse'}
                        </span>
                        <input
                          type="file"
                          accept="video/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileImport(e.target.files?.[0], (url, name) => {
                              setNewVideoUrl(url);
                              setNewVideoFileName(name);
                            }, true)
                          }
                        />
                      </label>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isFr ? 'Description / Passage biblique' : 'Description / Scripture'}
                    </label>
                    <input
                      type="text"
                      value={newVideoDesc}
                      onChange={(e) => setNewVideoDesc(e.target.value)}
                      placeholder={isFr ? 'Résumé du message...' : 'Message summary...'}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!newVideoTitle.trim() || !newVideoUrl.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1C295E] hover:bg-[#152048] disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isFr ? 'Publier la vidéo' : 'Publish Video'}</span>
                    </button>
                  </div>
                </form>

                {videosList.length === 0 ? (
                  <div className="bg-white p-10 rounded-xl border border-slate-200 text-center space-y-1">
                    <p className="text-sm font-medium text-slate-700">
                      {isFr ? 'Aucune vidéo publiée pour le moment.' : 'No videos published yet.'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {isFr ? 'Importez un lien ou un fichier vidéo ci-dessus.' : 'Import a link or a video file above.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {videosList.map(item => (
                      <div key={item.id} className="bg-white p-5 rounded-xl border border-slate-200 flex items-start justify-between gap-4">
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="text-[11px] text-slate-500 flex items-center gap-2">
                            <span className="font-semibold text-[#1C295E]">{item.categoryTag}</span>
                            <span>·</span>
                            <span>{item.date}</span>
                            {item.sourceType === 'file' && (
                              <>
                                <span>·</span>
                                <span>{isFr ? 'Fichier importé' : 'Uploaded file'}</span>
                              </>
                            )}
                          </div>
                          <h4 className="font-bold text-sm text-[#1C295E]">{item.titleFr}</h4>
                          <p className="text-xs text-slate-500">{item.speakerOrAuthor}</p>
                          {item.descriptionFr && (
                            <p className="text-xs text-slate-600 line-clamp-2">{item.descriptionFr}</p>
                          )}
                          {item.fileName && (
                            <p className="text-[11px] text-slate-400 truncate">{item.fileName}</p>
                          )}
                        </div>
                        <button
                          onClick={() => deleteMedia(item.id)}
                          className="p-1.5 text-slate-400 hover:text-[#1C295E] rounded-lg cursor-pointer shrink-0"
                          title={isFr ? 'Supprimer' : 'Delete'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <form onSubmit={handleCreateBook} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-sm font-bold text-[#1C295E]">
                      {isFr ? 'Publier un livre ou guide de prière (PDF)' : 'Post a book or prayer guide (PDF)'}
                    </h3>

                    <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => { setBookSourceMode('device'); setNewBookDownloadUrl(''); setNewBookFileName(''); }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 cursor-pointer transition-colors ${
                          bookSourceMode === 'device' ? 'bg-[#1C295E] text-white' : 'bg-white text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isFr ? 'Depuis l’appareil' : 'From Device'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => { setBookSourceMode('link'); setNewBookDownloadUrl(''); setNewBookFileName(''); }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 cursor-pointer transition-colors ${
                          bookSourceMode === 'link' ? 'bg-[#1C295E] text-white' : 'bg-white text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <LinkIcon className="w-3.5 h-3.5" />
                        <span>{isFr ? 'Importer un lien' : 'Import Link'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isFr ? 'Titre du livre / PDF *' : 'Book / PDF Title *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={newBookTitle}
                        onChange={(e) => setNewBookTitle(e.target.value)}
                        placeholder={isFr ? 'Ex: Manuel de Prière' : 'E.g. Prayer Guide'}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isFr ? 'Auteur' : 'Author'}
                      </label>
                      <input
                        type="text"
                        value={newBookAuthor}
                        onChange={(e) => setNewBookAuthor(e.target.value)}
                        placeholder={isFr ? 'Ex: Collège Pastoral' : 'E.g. Pastoral Team'}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isFr ? 'Nombre de pages' : 'Pages'}
                      </label>
                      <input
                        type="text"
                        value={newBookPages}
                        onChange={(e) => setNewBookPages(e.target.value)}
                        placeholder="Ex: 120"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>
                  </div>

                  {bookSourceMode === 'device' ? (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isFr ? 'Importer un document PDF depuis votre appareil *' : 'Import PDF document from device *'}
                      </label>
                      <label className="flex items-center justify-between px-4 py-3 border border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-[#1C295E] transition-colors bg-slate-50/50">
                        <span className="text-xs text-slate-600 truncate flex items-center gap-2">
                          <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="truncate">
                            {newBookFileName || (isFr ? 'Sélectionner un fichier PDF, DOC ou EPUB...' : 'Select a PDF, DOC, or EPUB file...')}
                          </span>
                        </span>
                        <span className="text-xs font-semibold text-[#1C295E] shrink-0 ml-3">
                          {isFr ? 'Parcourir' : 'Browse'}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.epub,application/pdf"
                          className="hidden"
                          onChange={(e) =>
                            handleFileImport(e.target.files?.[0], (url, name) => {
                              setNewBookDownloadUrl(url);
                              setNewBookFileName(name);
                            }, true)
                          }
                        />
                      </label>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {isFr ? 'Lien du document PDF *' : 'PDF Document Link *'}
                      </label>
                      <input
                        type="url"
                        required
                        value={newBookDownloadUrl}
                        onChange={(e) => setNewBookDownloadUrl(e.target.value)}
                        placeholder="https://.../document.pdf"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isFr ? 'Description' : 'Description'}
                    </label>
                    <input
                      type="text"
                      value={newBookDesc}
                      onChange={(e) => setNewBookDesc(e.target.value)}
                      placeholder={isFr ? 'Présentation de l’ouvrage...' : 'Book overview...'}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!newBookTitle.trim() || !newBookDownloadUrl.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1C295E] hover:bg-[#152048] disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isFr ? 'Publier le document' : 'Publish Document'}</span>
                    </button>
                  </div>
                </form>

                {booksList.length === 0 ? (
                  <div className="bg-white p-10 rounded-xl border border-slate-200 text-center space-y-1">
                    <p className="text-sm font-medium text-slate-700">
                      {isFr ? 'Aucun livre ou PDF publié pour le moment.' : 'No books or PDFs published yet.'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {isFr ? 'Importez un PDF depuis votre appareil ou collez un lien ci-dessus.' : 'Import a PDF from your device or paste a link above.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {booksList.map(item => (
                      <div key={item.id} className="bg-white p-5 rounded-xl border border-slate-200 flex items-start justify-between gap-4">
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="text-[11px] text-slate-500 flex items-center gap-2">
                            <span className="font-semibold text-[#1C295E]">{item.durationOrPages || 'PDF'}</span>
                            <span>·</span>
                            <span>{item.date}</span>
                          </div>
                          <h4 className="font-bold text-sm text-[#1C295E]">{item.titleFr}</h4>
                          <p className="text-xs text-slate-500">{item.speakerOrAuthor}</p>
                          {item.descriptionFr && (
                            <p className="text-xs text-slate-600 line-clamp-2">{item.descriptionFr}</p>
                          )}
                          {item.fileName && (
                            <p className="text-[11px] text-slate-400 truncate">{item.fileName}</p>
                          )}
                        </div>
                        <button
                          onClick={() => deleteMedia(item.id)}
                          className="p-1.5 text-slate-400 hover:text-[#1C295E] rounded-lg cursor-pointer shrink-0"
                          title={isFr ? 'Supprimer' : 'Delete'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: MISSIONS & FUNDRAISING                             */}
        {/* ========================================================= */}
        {activeTab === 'campaigns' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-[15px] sm:text-[17px] font-bold text-slate-800">
                  {isFr ? 'Missions & Levée de Fonds' : 'Missions & Fundraising'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {isFr
                    ? 'Créez et suivez les campagnes prioritaires affichées sur le site.'
                    : 'Create and track priority fundraising campaigns displayed on the website.'}
                </p>
              </div>

              <button
                onClick={() => setShowAddCampaign(!showAddCampaign)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1C295E] hover:bg-[#152048] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>
                  {showAddCampaign
                    ? (isFr ? 'Fermer' : 'Close')
                    : (isFr ? 'Nouvelle Mission' : 'New Mission')}
                </span>
              </button>
            </div>

            {showAddCampaign && (
              <form onSubmit={handleCreateCampaign} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <h3 className="text-sm font-bold text-[#1C295E]">
                  {isFr ? 'Créer une mission / campagne' : 'Create a mission / campaign'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isFr ? 'Titre de la mission *' : 'Mission Title *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={newCampTitle}
                      onChange={(e) => setNewCampTitle(e.target.value)}
                      placeholder={isFr ? 'Ex: Construction de Chapelle' : 'E.g. Chapel Construction'}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isFr ? 'Objectif (€) *' : 'Target Goal (€) *'}
                    </label>
                    <input
                      type="number"
                      required
                      min="100"
                      step="100"
                      value={newCampTarget}
                      onChange={(e) => setNewCampTarget(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isFr ? 'Lieu / Région' : 'Location'}
                    </label>
                    <input
                      type="text"
                      value={newCampLocation}
                      onChange={(e) => setNewCampLocation(e.target.value)}
                      placeholder={isFr ? 'Ex: Cameroun / RDC' : 'E.g. Cameroon / DRC'}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                    />
                  </div>
                </div>

                {/* Optional Photo via Link or Device */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700">
                      {isFr ? 'Image de la mission (optionnel)' : 'Mission image (optional)'}
                    </label>
                    <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setCampSourceMode('link')}
                        className={`px-2.5 py-1 cursor-pointer ${
                          campSourceMode === 'link' ? 'bg-[#1C295E] text-white' : 'bg-white text-slate-600'
                        }`}
                      >
                        {isFr ? 'Lien' : 'Link'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCampSourceMode('device')}
                        className={`px-2.5 py-1 cursor-pointer ${
                          campSourceMode === 'device' ? 'bg-[#1C295E] text-white' : 'bg-white text-slate-600'
                        }`}
                      >
                        {isFr ? 'Appareil' : 'Device'}
                      </button>
                    </div>
                  </div>

                  {campSourceMode === 'link' ? (
                    <input
                      type="url"
                      value={newCampImage}
                      onChange={(e) => setNewCampImage(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                    />
                  ) : (
                    <label className="flex items-center justify-between px-4 py-2.5 border border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-[#1C295E] bg-slate-50/50">
                      <span className="text-xs text-slate-600 truncate">
                        {newCampImageName || (isFr ? 'Choisir une photo...' : 'Choose an image...')}
                      </span>
                      <span className="text-xs font-semibold text-[#1C295E] shrink-0 ml-3">
                        {isFr ? 'Parcourir' : 'Browse'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileImport(e.target.files?.[0], (url, name) => {
                            setNewCampImage(url);
                            setNewCampImageName(name);
                          }, false)
                        }
                      />
                    </label>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isFr ? 'Description' : 'Description'}
                  </label>
                  <textarea
                    rows={2}
                    value={newCampDesc}
                    onChange={(e) => setNewCampDesc(e.target.value)}
                    placeholder={isFr ? 'Objectifs et détails de la mission...' : 'Mission details and impact...'}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1C295E]"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddCampaign(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    {isFr ? 'Annuler' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1C295E] hover:bg-[#152048] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Enregistrer' : 'Save Mission'}</span>
                  </button>
                </div>
              </form>
            )}

            {campaigns.length === 0 ? (
              <div className="bg-white p-10 rounded-xl border border-slate-200 text-center space-y-1">
                <p className="text-sm font-medium text-slate-700">
                  {isFr ? 'Aucune campagne de collecte active.' : 'No fundraising campaigns active yet.'}
                </p>
                <p className="text-xs text-slate-500">
                  {isFr ? 'Cliquez sur « Nouvelle Mission » pour publier un projet avec barre de progression.' : 'Click "New Mission" to publish a project with a progress bar.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {campaigns.map(camp => {
                  const percent = Math.min(
                    100,
                    Math.max(0, Math.round(((camp.currentAmount || 0) / (camp.targetAmount || 1)) * 100))
                  );
                  return (
                    <div key={camp.id} className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
                      <div className="flex justify-between items-start gap-3">
                        <div>
                          <span className="text-[11px] font-medium text-slate-500">{camp.location}</span>
                          <h4 className="font-bold text-base text-[#1C295E]">{camp.titleFr}</h4>
                        </div>
                        <button
                          onClick={() => deleteCampaign(camp.id)}
                          className="p-1.5 text-slate-400 hover:text-[#1C295E] rounded-lg cursor-pointer"
                          title={isFr ? 'Supprimer' : 'Delete'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2">{camp.descriptionFr}</p>

                      {/* Progress Bar (Strictly Website Navy Colors) */}
                      <div className="space-y-1.5 pt-3 border-t border-slate-100">
                        <div className="flex justify-between items-center text-xs tabular-nums">
                          <span className="font-bold text-[#1C295E]">
                            {percent}% {isFr ? 'collecté' : 'funded'}
                          </span>
                          <span className="text-slate-500">
                            {camp.donorsCount} {isFr ? 'donateurs' : 'donors'}
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1C295E] rounded-full transition-all duration-300"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <div className="flex justify-between items-center text-[11px] text-slate-500 tabular-nums">
                          <span>{camp.currentAmount.toLocaleString('fr-FR')} €</span>
                          <span>{isFr ? 'Objectif :' : 'Goal:'} {camp.targetAmount.toLocaleString('fr-FR')} €</span>
                        </div>

                        <div className="pt-2 flex items-center justify-end gap-1.5">
                          <button
                            onClick={() =>
                              updateCampaign({
                                ...camp,
                                currentAmount: (camp.currentAmount || 0) + 500,
                                donorsCount: (camp.donorsCount || 0) + 1
                              })
                            }
                            className="px-2.5 py-1 rounded border border-slate-200 hover:border-[#1C295E] text-[#1C295E] text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            + 500 €
                          </button>
                          <button
                            onClick={() =>
                              updateCampaign({
                                ...camp,
                                donorsCount: (camp.donorsCount || 0) + 1
                              })
                            }
                            className="px-2.5 py-1 rounded border border-slate-200 hover:border-[#1C295E] text-[#1C295E] text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            {isFr ? '+ 1 Donateur' : '+ 1 Donor'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: FORMS & SUBMISSIONS                                */}
        {/* ========================================================= */}
        {activeTab === 'forms' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-[15px] sm:text-[17px] font-bold text-slate-800">
                  {isFr ? 'Formulaires & Demandes Reçues' : 'Received Forms & Submissions'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {isFr
                    ? 'Consultez les intentions de dons, messages de contact et adhésions.'
                    : 'View incoming donation inquiries, contact messages, and member registrations.'}
                </p>
              </div>

              <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden bg-white shrink-0">
                <button
                  onClick={() => setFormSubTab('donations')}
                  className={`px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    formSubTab === 'donations' ? 'bg-[#1C295E] text-white' : 'text-slate-600 hover:text-[#1C295E]'
                  }`}
                >
                  {isFr ? `Dons (${donations.length})` : `Donations (${donations.length})`}
                </button>
                <button
                  onClick={() => setFormSubTab('contacts')}
                  className={`px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    formSubTab === 'contacts' ? 'bg-[#1C295E] text-white' : 'text-slate-600 hover:text-[#1C295E]'
                  }`}
                >
                  {isFr ? `Contacts (${contactMessages.length})` : `Contacts (${contactMessages.length})`}
                </button>
                <button
                  onClick={() => setFormSubTab('members')}
                  className={`px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    formSubTab === 'members' ? 'bg-[#1C295E] text-white' : 'text-slate-600 hover:text-[#1C295E]'
                  }`}
                >
                  {isFr ? `Membres (${members.length})` : `Members (${members.length})`}
                </button>
              </div>
            </div>

            {formSubTab === 'donations' && (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <button
                    onClick={exportDonationsCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1C295E] bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Exporter CSV' : 'Export CSV'}</span>
                  </button>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3">{isFr ? 'Référence / Date' : 'Ref / Date'}</th>
                          <th className="px-4 py-3">{isFr ? 'Donateur' : 'Donor'}</th>
                          <th className="px-4 py-3">{isFr ? 'Coordonnées' : 'Contact'}</th>
                          <th className="px-4 py-3">{isFr ? 'Projet' : 'Project'}</th>
                          <th className="px-4 py-3">{isFr ? 'Statut' : 'Status'}</th>
                          <th className="px-4 py-3 text-right">{isFr ? 'Action' : 'Action'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {donations.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                              {isFr ? 'Aucune demande de don reçue.' : 'No donation inquiries received yet.'}
                            </td>
                          </tr>
                        ) : (
                          donations.map(d => (
                            <tr key={d.id} className="hover:bg-slate-50/50">
                              <td className="px-4 py-3 font-mono text-slate-500 tabular-nums">
                                <div>{d.receiptNumber}</div>
                                <div className="text-[10px]">{d.date}</div>
                              </td>
                              <td className="px-4 py-3 font-semibold text-slate-800">{d.donorName}</td>
                              <td className="px-4 py-3">
                                <div>{d.email}</div>
                                {d.phone && <div className="text-[11px] text-slate-500">{d.phone}</div>}
                              </td>
                              <td className="px-4 py-3 text-[#1C295E] font-medium">{d.campaignTitle}</td>
                              <td className="px-4 py-3">
                                <select
                                  value={d.status}
                                  onChange={(e) => updateDonationStatus(d.id, e.target.value as any)}
                                  className="text-xs px-2 py-1 rounded border border-slate-200 bg-white cursor-pointer"
                                >
                                  <option value="pending_contact">{isFr ? 'À contacter' : 'Pending Contact'}</option>
                                  <option value="processing">{isFr ? 'En cours' : 'Processing'}</option>
                                  <option value="completed">{isFr ? 'Finalisé' : 'Completed'}</option>
                                </select>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  onClick={() => deleteDonation(d.id)}
                                  className="p-1 text-slate-400 hover:text-[#1C295E] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {formSubTab === 'contacts' && (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <button
                    onClick={exportContactsCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1C295E] bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Exporter CSV' : 'Export CSV'}</span>
                  </button>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3">{isFr ? 'Date' : 'Date'}</th>
                          <th className="px-4 py-3">{isFr ? 'Expéditeur' : 'Sender'}</th>
                          <th className="px-4 py-3">{isFr ? 'Sujet' : 'Subject'}</th>
                          <th className="px-4 py-3">{isFr ? 'Message' : 'Message'}</th>
                          <th className="px-4 py-3">{isFr ? 'Statut' : 'Status'}</th>
                          <th className="px-4 py-3 text-right">{isFr ? 'Action' : 'Action'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {contactMessages.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                              {isFr ? 'Aucun message reçu.' : 'No messages received yet.'}
                            </td>
                          </tr>
                        ) : (
                          contactMessages.map(msg => (
                            <tr key={msg.id} className="hover:bg-slate-50/50">
                              <td className="px-4 py-3 text-slate-500 tabular-nums whitespace-nowrap">{msg.date}</td>
                              <td className="px-4 py-3">
                                <div className="font-semibold text-slate-800">{msg.name}</div>
                                <div className="text-[11px] text-slate-500">{msg.email}</div>
                              </td>
                              <td className="px-4 py-3 font-medium text-[#1C295E]">{msg.subject}</td>
                              <td className="px-4 py-3 text-slate-600 max-w-sm">{msg.message}</td>
                              <td className="px-4 py-3">
                                <select
                                  value={msg.status}
                                  onChange={(e) => markContactMessageStatus(msg.id, e.target.value as any)}
                                  className="text-xs px-2 py-1 rounded border border-slate-200 bg-white cursor-pointer"
                                >
                                  <option value="new">{isFr ? 'Nouveau' : 'New'}</option>
                                  <option value="replied">{isFr ? 'Répondu' : 'Replied'}</option>
                                  <option value="archived">{isFr ? 'Archivé' : 'Archived'}</option>
                                </select>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  onClick={() => deleteContactMessage(msg.id)}
                                  className="p-1 text-slate-400 hover:text-[#1C295E] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {formSubTab === 'members' && (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <button
                    onClick={exportMembersCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1C295E] bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Exporter CSV' : 'Export CSV'}</span>
                  </button>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3">{isFr ? 'Matricule' : 'ID'}</th>
                          <th className="px-4 py-3">{isFr ? 'Nom Complet' : 'Full Name'}</th>
                          <th className="px-4 py-3">{isFr ? 'Contact' : 'Contact'}</th>
                          <th className="px-4 py-3">{isFr ? 'Localisation' : 'Location'}</th>
                          <th className="px-4 py-3">{isFr ? 'Date' : 'Joined'}</th>
                          <th className="px-4 py-3 text-right">{isFr ? 'Action' : 'Action'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {members.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                              {isFr ? 'Aucun membre inscrit pour le moment.' : 'No registered members yet.'}
                            </td>
                          </tr>
                        ) : (
                          members.map(m => (
                            <tr key={m.id} className="hover:bg-slate-50/50">
                              <td className="px-4 py-3 font-mono font-semibold text-[#1C295E]">{m.membershipNumber}</td>
                              <td className="px-4 py-3 font-semibold text-slate-800">{m.fullName}</td>
                              <td className="px-4 py-3">
                                <div>{m.email}</div>
                                <div className="text-[11px] text-slate-500">{m.phone}</div>
                              </td>
                              <td className="px-4 py-3">{m.city}, {m.country}</td>
                              <td className="px-4 py-3 text-slate-500 tabular-nums">{m.joinedDate}</td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  onClick={() => deleteMember(m.id)}
                                  className="p-1 text-slate-400 hover:text-[#1C295E] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </main>
    </div>
    </div>
  );
};
