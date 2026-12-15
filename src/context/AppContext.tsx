import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Campaign,
  DonationRecord,
  MemberRecord,
  MediaItem,
  PrayerRequest,
  Review,
  SiteSettings,
  Language,
  PageId,
  ContactMessage,
  GalleryItem
} from '../types';
import { INITIAL_SETTINGS } from '../data/mockData';
import { translations } from '../i18n/translations';

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  campaigns: Campaign[];
  addCampaign: (campaign: Campaign) => void;
  updateCampaign: (campaign: Campaign) => void;
  deleteCampaign: (id: string) => void;
  donations: DonationRecord[];
  processDonation: (donation: Omit<DonationRecord, 'id' | 'receiptNumber' | 'date' | 'status'>) => DonationRecord;
  updateDonationStatus: (id: string, status: 'completed' | 'processing' | 'pending_contact') => void;
  deleteDonation: (id: string) => void;
  members: MemberRecord[];
  registerMember: (member: Omit<MemberRecord, 'id' | 'membershipNumber' | 'joinedDate' | 'status'>) => MemberRecord;
  deleteMember: (id: string) => void;
  mediaList: MediaItem[];
  addMedia: (item: MediaItem) => void;
  deleteMedia: (id: string) => void;
  prayers: PrayerRequest[];
  addPrayer: (name: string, request: string, city?: string, isPublic?: boolean) => void;
  incrementPrayerCount: (id: string) => void;
  markPrayerAnswered: (id: string) => void;
  deletePrayer: (id: string) => void;
  reviews: Review[];
  addReview: (review: Omit<Review, 'id' | 'date'>) => void;
  deleteReview: (id: string) => void;
  toggleApproveReview: (id: string) => void;
  contactMessages: ContactMessage[];
  addContactMessage: (msg: Omit<ContactMessage, 'id' | 'date' | 'status'>) => void;
  markContactMessageStatus: (id: string, status: 'new' | 'replied' | 'archived') => void;
  deleteContactMessage: (id: string) => void;
  gallery: GalleryItem[];
  addGalleryItem: (item: Omit<GalleryItem, 'id' | 'date'>) => void;
  deleteGalleryItem: (id: string) => void;
  settings: SiteSettings;
  updateSettings: (settings: SiteSettings) => void;
  isAdminLoggedIn: boolean;
  adminSessionChecked: boolean;
  adminAuthUnavailable: boolean;
  loginAdmin: (password: string) => Promise<boolean>;
  logoutAdmin: () => void;
  t: typeof translations.fr;
  selectedCampaignForDonation: Campaign | null;
  setSelectedCampaignForDonation: (c: Campaign | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_VERSION_KEY = 'lgd_deploy_clean_v1';
const HOME_RESET_KEY = 'lgd_home_default_v2';

// One-time cleanup of legacy demo data from localStorage on clean deployment
if (typeof window !== 'undefined') {
  const hadPriorSession = Boolean(
    localStorage.getItem(STORAGE_VERSION_KEY) ||
    localStorage.getItem('lgd_lang') ||
    localStorage.getItem('lgd_settings') ||
    localStorage.getItem('lgd_campaigns')
  );

  if (!localStorage.getItem(STORAGE_VERSION_KEY)) {
    [
      'lgd_campaigns',
      'lgd_donations',
      'lgd_members',
      'lgd_media',
      'lgd_prayers',
      'lgd_reviews',
      'lgd_contact_messages',
      'lgd_gallery',
    ].forEach((key) => localStorage.removeItem(key));
    localStorage.setItem(STORAGE_VERSION_KEY, '1');
  }

  if (hadPriorSession && !localStorage.getItem(HOME_RESET_KEY)) {
    // Clear stale #admin hash carried over from earlier preview sessions so the home page opens
    if (window.location.hash.replace(/^#\/?/, '').trim().toLowerCase() === 'admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }
  localStorage.setItem(HOME_RESET_KEY, '1');
}

const safeGetStored = <T,>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
};

const safeSetStored = (key: string, value: unknown) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors (e.g., large device-imported media)
  }
};

const getPageFromUrl = (): PageId => {
  if (typeof window === 'undefined') return 'home';

  const validPages: PageId[] = ['home', 'who-we-are', 'follow-us', 'donate', 'membership', 'contact', 'admin', 'login'];

  // 1. Check hash: #admin, #/admin, #home, etc.
  const hash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (validPages.includes(hash as PageId)) return hash as PageId;

  // 2. Check query parameter: ?page=admin, ?admin=true
  const params = new URLSearchParams(window.location.search);
  const pageParam = params.get('page')?.toLowerCase();
  if (pageParam && validPages.includes(pageParam as PageId)) return pageParam as PageId;
  if (params.get('admin') === 'true' || params.get('admin') === '1') return 'admin';

  // 3. Check path: /admin, etc.
  const path = window.location.pathname.replace(/^\//, '').trim().toLowerCase();
  if (validPages.includes(path as PageId)) return path as PageId;

  // Default: open home page
  return 'home';
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'fr';
    const saved = localStorage.getItem('lgd_lang');
    return (saved === 'en' || saved === 'fr') ? saved : 'fr';
  });

  const [activePage, setActivePageState] = useState<PageId>(getPageFromUrl);
  const [selectedCampaignForDonation, setSelectedCampaignForDonation] = useState<Campaign | null>(null);

  const setActivePage = (page: PageId) => {
    setActivePageState(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.location.hash = `#${page}`;
  };

  useEffect(() => {
    const handleUrlChange = () => {
      const page = getPageFromUrl();
      setActivePageState(page);
    };

    window.addEventListener('hashchange', handleUrlChange);
    window.addEventListener('popstate', handleUrlChange);
    return () => {
      window.removeEventListener('hashchange', handleUrlChange);
      window.removeEventListener('popstate', handleUrlChange);
    };
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('lgd_lang', lang);
  };

  const [campaigns, setCampaigns] = useState<Campaign[]>(() => safeGetStored('lgd_campaigns', []));
  const [donations, setDonations] = useState<DonationRecord[]>(() => safeGetStored('lgd_donations', []));
  const [members, setMembers] = useState<MemberRecord[]>(() => safeGetStored('lgd_members', []));
  const [mediaList, setMediaList] = useState<MediaItem[]>(() => safeGetStored('lgd_media', []));
  const [prayers, setPrayers] = useState<PrayerRequest[]>(() => safeGetStored('lgd_prayers', []));
  const [reviews, setReviews] = useState<Review[]>(() => safeGetStored('lgd_reviews', []));
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() => safeGetStored('lgd_contact_messages', []));
  const [gallery, setGallery] = useState<GalleryItem[]>(() => safeGetStored('lgd_gallery', []));
  const [settings, setSettings] = useState<SiteSettings>(() => safeGetStored('lgd_settings', INITIAL_SETTINGS));

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminSessionChecked, setAdminSessionChecked] = useState(false);
  const [adminAuthUnavailable, setAdminAuthUnavailable] = useState(false);

  useEffect(() => {
    if (activePage !== 'admin') return;

    let cancelled = false;
    setAdminSessionChecked(false);
    fetch('/api/admin/session')
      .then((response) => {
        if (cancelled) return;
        setIsAdminLoggedIn(response.ok);
        setAdminAuthUnavailable(response.status !== 401 && !response.ok);
        setAdminSessionChecked(true);
      })
      .catch(() => {
        if (cancelled) return;
        setIsAdminLoggedIn(false);
        setAdminAuthUnavailable(true);
        setAdminSessionChecked(true);
      });

    return () => {
      cancelled = true;
    };
  }, [activePage]);

  // Sync to localStorage safely
  useEffect(() => { safeSetStored('lgd_campaigns', campaigns); }, [campaigns]);
  useEffect(() => { safeSetStored('lgd_donations', donations); }, [donations]);
  useEffect(() => { safeSetStored('lgd_members', members); }, [members]);
  useEffect(() => { safeSetStored('lgd_media', mediaList); }, [mediaList]);
  useEffect(() => { safeSetStored('lgd_prayers', prayers); }, [prayers]);
  useEffect(() => { safeSetStored('lgd_reviews', reviews); }, [reviews]);
  useEffect(() => { safeSetStored('lgd_contact_messages', contactMessages); }, [contactMessages]);
  useEffect(() => { safeSetStored('lgd_gallery', gallery); }, [gallery]);
  useEffect(() => { safeSetStored('lgd_settings', settings); }, [settings]);

  // Operations
  const addCampaign = (campaign: Campaign) => setCampaigns(prev => [campaign, ...prev]);
  const updateCampaign = (updated: Campaign) => setCampaigns(prev => prev.map(c => c.id === updated.id ? updated : c));
  const deleteCampaign = (id: string) => setCampaigns(prev => prev.filter(c => c.id !== id));

  const processDonation = (donationData: Omit<DonationRecord, 'id' | 'receiptNumber' | 'date' | 'status'>): DonationRecord => {
    const receiptNum = `LGD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRecord: DonationRecord = {
      ...donationData,
      id: 'don-' + Date.now(),
      receiptNumber: receiptNum,
      date: new Date().toISOString().split('T')[0],
      status: 'pending_contact'
    };

    setDonations(prev => [newRecord, ...prev]);

    if (donationData.campaignId) {
      setCampaigns(prev => prev.map(c => {
        if (c.id === donationData.campaignId) {
          return {
            ...c,
            currentAmount: c.currentAmount + (donationData.amount || 0),
            donorsCount: c.donorsCount + 1
          };
        }
        return c;
      }));
    }

    return newRecord;
  };

  const updateDonationStatus = (id: string, status: 'completed' | 'processing' | 'pending_contact') => {
    setDonations(prev => prev.map(d => d.id === id ? { ...d, status } : d));
  };

  const deleteDonation = (id: string) => {
    setDonations(prev => prev.filter(d => d.id !== id));
  };

  const registerMember = (memberData: Omit<MemberRecord, 'id' | 'membershipNumber' | 'joinedDate' | 'status'>): MemberRecord => {
    const tierCode = (memberData.membershipType || 'reg').substring(0, 3).toUpperCase();
    const memNumber = `LGD-${tierCode}-${Math.floor(100 + Math.random() * 900)}`;
    const newMember: MemberRecord = {
      ...memberData,
      id: 'mem-' + Date.now(),
      membershipNumber: memNumber,
      joinedDate: new Date().toISOString().split('T')[0],
      status: 'active'
    };

    setMembers(prev => [newMember, ...prev]);
    return newMember;
  };

  const deleteMember = (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  const addMedia = (item: MediaItem) => setMediaList(prev => [item, ...prev]);
  const deleteMedia = (id: string) => setMediaList(prev => prev.filter(m => m.id !== id));

  const addPrayer = (name: string, request: string, city?: string, isPublic: boolean = true) => {
    const newPrayer: PrayerRequest = {
      id: 'pray-' + Date.now(),
      name: name.trim() || 'Anonyme',
      request: request.trim(),
      city: city?.trim() || '',
      date: new Date().toISOString().split('T')[0],
      isPublic,
      prayedCount: 1,
      isAnswered: false
    };
    setPrayers(prev => [newPrayer, ...prev]);
  };

  const incrementPrayerCount = (id: string) => {
    setPrayers(prev => prev.map(p => p.id === id ? { ...p, prayedCount: p.prayedCount + 1 } : p));
  };

  const markPrayerAnswered = (id: string) => {
    setPrayers(prev => prev.map(p => p.id === id ? { ...p, isAnswered: true } : p));
  };

  const deletePrayer = (id: string) => {
    setPrayers(prev => prev.filter(p => p.id !== id));
  };

  const addReview = (reviewData: Omit<Review, 'id' | 'date'>) => {
    const newRev: Review = {
      ...reviewData,
      id: 'rev-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      approved: reviewData.approved ?? true
    };
    setReviews(prev => [newRev, ...prev]);
  };

  const deleteReview = (id: string) => {
    setReviews(prev => prev.filter(r => r.id !== id));
  };

  const toggleApproveReview = (id: string) => {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, approved: !r.approved } : r));
  };

  const addContactMessage = (msgData: Omit<ContactMessage, 'id' | 'date' | 'status'>) => {
    const newMsg: ContactMessage = {
      ...msgData,
      id: 'msg-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      status: 'new'
    };
    setContactMessages(prev => [newMsg, ...prev]);
  };

  const markContactMessageStatus = (id: string, status: 'new' | 'replied' | 'archived') => {
    setContactMessages(prev => prev.map(m => m.id === id ? { ...m, status } : m));
  };

  const deleteContactMessage = (id: string) => {
    setContactMessages(prev => prev.filter(m => m.id !== id));
  };

  const addGalleryItem = (itemData: Omit<GalleryItem, 'id' | 'date'>) => {
    const newGal: GalleryItem = {
      ...itemData,
      id: 'gal-' + Date.now(),
      date: new Date().toISOString().split('T')[0]
    };
    setGallery(prev => [newGal, ...prev]);
  };

  const deleteGalleryItem = (id: string) => {
    setGallery(prev => prev.filter(g => g.id !== id));
  };

  const updateSettings = (newSettings: SiteSettings) => setSettings(newSettings);

  const loginAdmin = async (password: string): Promise<boolean> => {
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });

    if (response.status === 401) return false;
    if (!response.ok) {
      setAdminAuthUnavailable(true);
      throw new Error('Admin authentication is unavailable.');
    }

    setIsAdminLoggedIn(true);
    setAdminAuthUnavailable(false);
    setAdminSessionChecked(true);
    return true;
  };

  const logoutAdmin = () => {
    setIsAdminLoggedIn(false);
    fetch('/api/admin/logout', { method: 'POST' })
      .then((response) => {
        if (!response.ok) throw new Error('Admin logout failed.');
        setAdminAuthUnavailable(false);
      })
      .catch(() => setAdminAuthUnavailable(true));
  };

  const t = translations[language];

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        activePage,
        setActivePage,
        campaigns,
        addCampaign,
        updateCampaign,
        deleteCampaign,
        donations,
        processDonation,
        updateDonationStatus,
        deleteDonation,
        members,
        registerMember,
        deleteMember,
        mediaList,
        addMedia,
        deleteMedia,
        prayers,
        addPrayer,
        incrementPrayerCount,
        markPrayerAnswered,
        deletePrayer,
        reviews,
        addReview,
        deleteReview,
        toggleApproveReview,
        contactMessages,
        addContactMessage,
        markContactMessageStatus,
        deleteContactMessage,
        gallery,
        addGalleryItem,
        deleteGalleryItem,
        settings,
        updateSettings,
        isAdminLoggedIn,
        adminSessionChecked,
        adminAuthUnavailable,
        loginAdmin,
        logoutAdmin,
        t,
        selectedCampaignForDonation,
        setSelectedCampaignForDonation
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
