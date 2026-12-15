import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './views/HomeView';
import { WhoWeAreView } from './views/WhoWeAreView';
import { FollowUsView } from './views/FollowUsView';
import { DonateView } from './views/DonateView';
import { MembershipView } from './views/MembershipView';
import { ContactView } from './views/ContactView';
import { AdminView } from './views/AdminView';
import { LoginView } from './views/LoginView';
import { motion, AnimatePresence } from 'motion/react';
import type { Language, PageId } from './types';

const pageMetadata: Record<PageId, Record<Language, { title: string; description: string }>> = {
  home: {
    fr: {
      title: 'Église La Gloire de Dieu | Foi, solidarité et mission',
      description: "Site officiel de l'Église La Gloire de Dieu : foi chrétienne, solidarité, soutien aux communautés et vie spirituelle."
    },
    en: {
      title: 'La Gloire de Dieu Church | Faith, compassion and mission',
      description: 'The official La Gloire de Dieu Church website: Christian faith, community support, outreach and spiritual life.'
    }
  },
  'who-we-are': {
    fr: {
      title: 'Qui sommes-nous | Église La Gloire de Dieu',
      description: "Découvrez la vision, la mission et la communauté de l'Église La Gloire de Dieu."
    },
    en: {
      title: 'Who We Are | La Gloire de Dieu Church',
      description: 'Discover the vision, mission and community of La Gloire de Dieu Church.'
    }
  },
  'follow-us': {
    fr: {
      title: 'Médias et enseignements | Église La Gloire de Dieu',
      description: "Retrouvez les enseignements, publications et ressources de l'Église La Gloire de Dieu."
    },
    en: {
      title: 'Media and teachings | La Gloire de Dieu Church',
      description: 'Explore teachings, publications and resources from La Gloire de Dieu Church.'
    }
  },
  donate: {
    fr: {
      title: 'Faire un don | Église La Gloire de Dieu',
      description: "Soutenez les actions et les projets de solidarité de l'Église La Gloire de Dieu."
    },
    en: {
      title: 'Donate | La Gloire de Dieu Church',
      description: 'Support the community and outreach initiatives of La Gloire de Dieu Church.'
    }
  },
  membership: {
    fr: {
      title: 'Devenir membre | Église La Gloire de Dieu',
      description: "Rejoignez la communauté de foi de l'Église La Gloire de Dieu."
    },
    en: {
      title: 'Become a member | La Gloire de Dieu Church',
      description: 'Join the faith community of La Gloire de Dieu Church.'
    }
  },
  contact: {
    fr: {
      title: 'Contact | Église La Gloire de Dieu',
      description: "Contactez l'Église La Gloire de Dieu pour toute question, demande de prière ou information."
    },
    en: {
      title: 'Contact | La Gloire de Dieu Church',
      description: 'Contact La Gloire de Dieu Church with questions, prayer requests or enquiries.'
    }
  },
  admin: {
    fr: {
      title: 'Administration | Église La Gloire de Dieu',
      description: "Espace d'administration de l'Église La Gloire de Dieu."
    },
    en: {
      title: 'Administration | La Gloire de Dieu Church',
      description: 'La Gloire de Dieu Church administration portal.'
    }
  },
  login: {
    fr: {
      title: 'Espace membre | Église La Gloire de Dieu',
      description: "Espace membre de l'Église La Gloire de Dieu."
    },
    en: {
      title: 'Member portal | La Gloire de Dieu Church',
      description: 'La Gloire de Dieu Church member portal.'
    }
  }
};

const AppContent: React.FC = () => {
  const { activePage, language } = useApp();
  const [scrollProgress, setScrollProgress] = React.useState(0);

  React.useEffect(() => {
    const metadata = pageMetadata[activePage][language];
    const noIndex = activePage === 'admin' || activePage === 'login';
    const origin = window.location.origin;
    const updateMeta = (attribute: 'name' | 'property', key: string, content: string) => {
      let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, key);
        document.head.appendChild(tag);
      }
      tag.content = content;
    };

    document.title = metadata.title;
    document.documentElement.lang = language;
    updateMeta('name', 'description', metadata.description);
    updateMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    updateMeta('property', 'og:title', metadata.title);
    updateMeta('property', 'og:description', metadata.description);
    updateMeta('property', 'og:url', `${origin}/`);
    updateMeta('property', 'og:locale', language === 'fr' ? 'fr_FR' : 'en_US');
    updateMeta('property', 'og:locale:alternate', language === 'fr' ? 'en_US' : 'fr_FR');
    updateMeta('name', 'twitter:title', metadata.title);
    updateMeta('name', 'twitter:description', metadata.description);

    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = `${origin}/`;

    let structuredData = document.head.querySelector<HTMLScriptElement>(
      'script[data-site-structured-data]'
    );
    if (!structuredData) {
      structuredData = document.createElement('script');
      structuredData.type = 'application/ld+json';
      structuredData.dataset.siteStructuredData = 'true';
      document.head.appendChild(structuredData);
    }
    structuredData.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Église La Gloire de Dieu',
      alternateName: 'La Gloire de Dieu',
      description: metadata.description,
      url: `${origin}/`,
      inLanguage: language
    });
  }, [activePage, language]);

  React.useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100)));
      } else {
        setScrollProgress(0);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activePage]);

  const renderActiveView = () => {
    switch (activePage) {
      case 'home':
        return <HomeView />;
      case 'who-we-are':
        return <WhoWeAreView />;
      case 'follow-us':
        return <FollowUsView />;
      case 'donate':
        return <DonateView />;
      case 'membership':
        return <MembershipView />;
      case 'contact':
        return <ContactView />;
      case 'admin':
        return <AdminView />;
      case 'login':
        return <LoginView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 relative">
      {/* Dynamic Scroll Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 z-50 bg-slate-200/40 pointer-events-none">
        <div
          className="h-full bg-[#1C295E] transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Navbar rendered on public pages */}
      {activePage !== 'admin' && <Navbar />}

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
          >
            {renderActiveView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer rendered on public pages */}
      {activePage !== 'admin' && <Footer />}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
