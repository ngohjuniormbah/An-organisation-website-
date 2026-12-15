import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../assets/images';
import { Campaign, MembershipTier } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Star, ChevronLeft, ChevronRight, CheckCircle2, MapPin, Phone, Mail, Plus, Minus, MessageSquare, Image as ImageIcon, User } from 'lucide-react';

export const HomeView: React.FC = () => {
  const { setActivePage, campaigns, setSelectedCampaignForDonation, language, reviews, addReview, addContactMessage, registerMember, gallery, settings } = useApp();

  // Animated mosaic gallery state
  const [galleryPage, setGalleryPage] = useState(0);
  const [galleryCategory, setGalleryCategory] = useState<string>('all');
  const [galleryPaused, setGalleryPaused] = useState(false);

  // Review form & slideshow state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewSlide, setReviewSlide] = useState(0);
  const [reviewPaused, setReviewPaused] = useState(false);
  const [revName, setRevName] = useState('');
  const [revRole, setRevRole] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revSuccess, setRevSuccess] = useState(false);

  // Contact form & location map state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSuccess, setContactSuccess] = useState(false);
  const [mapZoom, setMapZoom] = useState<number>(1);
  const [showMapPinInfo, setShowMapPinInfo] = useState(true);

  // Become a member registration form state
  const [memType, setMemType] = useState<string>('');
  const [memFirstName, setMemFirstName] = useState('');
  const [memLastName, setMemLastName] = useState('');
  const [memEmail, setMemEmail] = useState('');
  const [memPhone, setMemPhone] = useState('');
  const [memCity, setMemCity] = useState('');
  const [memSuccessNumber, setMemSuccessNumber] = useState<string | null>(null);

  const filteredGallery = galleryCategory === 'all'
    ? gallery
    : gallery.filter((g) => g.category === galleryCategory);

  const galleryTotalPages = filteredGallery.length > 0
    ? Math.max(1, Math.ceil(filteredGallery.length / 6))
    : 3;

  useEffect(() => {
    if (galleryPaused || galleryTotalPages <= 1) return;
    const timer = setInterval(() => {
      setGalleryPage((prev) => (prev + 1) % galleryTotalPages);
    }, 5500);
    return () => clearInterval(timer);
  }, [galleryPaused, galleryTotalPages]);

  useEffect(() => {
    setGalleryPage(0);
  }, [galleryCategory, filteredGallery.length]);

  const handleDonateToCampaign = (campaign: Campaign) => {
    setSelectedCampaignForDonation(campaign);
    setActivePage('donate');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    addReview({
      name: revName.trim(),
      roleOrCity: revRole.trim() || undefined,
      rating: revRating,
      comment: revComment.trim(),
      approved: true
    });
    setRevName('');
    setRevRole('');
    setRevComment('');
    setRevRating(5);
    setRevSuccess(true);
    setTimeout(() => {
      setRevSuccess(false);
      setShowReviewForm(false);
    }, 3500);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMsg.trim()) return;
    const phoneNote = contactPhone.trim()
      ? `\n[${language === 'fr' ? 'Téléphone' : 'Phone'}: ${contactPhone.trim()}]`
      : '';
    addContactMessage({
      name: contactName.trim(),
      email: contactEmail.trim(),
      subject: language === 'fr' ? 'Message depuis l’accueil' : 'Message from Home',
      message: `${contactMsg.trim()}${phoneNote}`
    });
    setContactSuccess(true);
    setContactName('');
    setContactEmail('');
    setContactPhone('');
    setContactMsg('');
    setTimeout(() => setContactSuccess(false), 5000);
  };

  const handleMemberRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memType || !memFirstName.trim() || !memLastName.trim() || !memEmail.trim()) return;
    const created = registerMember({
      fullName: `${memFirstName.trim()} ${memLastName.trim()}`,
      email: memEmail.trim(),
      phone: memPhone.trim() || '',
      membershipType: memType as MembershipTier,
      city: memCity.trim() || '',
      country: language === 'fr' ? 'Cameroun' : 'Cameroon'
    });
    setMemSuccessNumber(created.membershipNumber);
    setMemType('');
    setMemFirstName('');
    setMemLastName('');
    setMemEmail('');
    setMemPhone('');
    setMemCity('');
  };

  const approvedReviews = reviews.filter(r => r.approved !== false);
  const reviewSlides = approvedReviews.length > 0
    ? approvedReviews.map((r) => ({
        id: r.id,
        comment: r.comment,
        name: r.name,
        roleOrCity: r.roleOrCity || r.date,
        rating: r.rating || 5,
        isPlaceholder: false
      }))
    : [
        {
          id: 'rev-placeholder-1',
          comment: language === 'fr'
            ? 'Les témoignages des membres, fidèles et partenaires touchés par le ministère apparaîtront ici dès leur publication.'
            : 'Testimonials from members, believers, and partners touched by this ministry will appear here once published.',
          name: language === 'fr' ? 'Communauté La Gloire de Dieu' : 'La Gloire de Dieu Community',
          roleOrCity: language === 'fr' ? 'Espace Témoignage' : 'Testimonial Slot',
          rating: 5,
          isPlaceholder: true
        },
        {
          id: 'rev-placeholder-2',
          comment: language === 'fr'
            ? 'Partagez comment la Parole de Dieu, la prière ou nos actions de solidarité ont fortifié votre foyer.'
            : 'Share how God’s Word, intercessory prayer, or our compassionate outreach has strengthened your life and family.',
          name: language === 'fr' ? 'Partager votre Avis' : 'Share Your Story',
          roleOrCity: language === 'fr' ? 'Membre ou Partenaire' : 'Member or Partner',
          rating: 5,
          isPlaceholder: true
        },
        {
          id: 'rev-placeholder-3',
          comment: language === 'fr'
            ? 'Chaque témoignage publié édifie l’assemblée et rend gloire au Seigneur Jésus-Christ.'
            : 'Every published testimony encourages fellow believers and gives glory to our Lord Jesus Christ.',
          name: language === 'fr' ? 'Parole & Foi' : 'Word & Faith',
          roleOrCity: language === 'fr' ? 'Témoignage Fidèle' : 'Faith Testimony',
          rating: 5,
          isPlaceholder: true
        },
        {
          id: 'rev-placeholder-4',
          comment: language === 'fr'
            ? 'Ajoutez un nouveau témoignage directement depuis le formulaire ci-dessus ou depuis l’espace d’administration.'
            : 'Add a new testimonial directly using the form above or from the administration dashboard.',
          name: language === 'fr' ? 'Nouveau Témoignage' : 'New Testimonial',
          roleOrCity: language === 'fr' ? 'La Gloire de Dieu' : 'La Gloire de Dieu',
          rating: 5,
          isPlaceholder: true
        }
      ];

  const safeReviewSlide = reviewSlide % reviewSlides.length;

  useEffect(() => {
    if (reviewPaused || reviewSlides.length <= 1) return;
    const timer = setInterval(() => {
      setReviewSlide((prev) => (prev + 1) % reviewSlides.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [reviewPaused, reviewSlides.length]);

  const safeGalleryPage = galleryPage % galleryTotalPages;
  const galleryCategories = Array.from(new Set(gallery.map((g) => g.category).filter(Boolean)));

  const mosaicSpansByLayout: string[][] = [
    [
      'sm:col-span-1 sm:row-span-2',
      'sm:col-span-2 sm:row-span-1',
      'sm:col-span-1 sm:row-span-1',
      'sm:col-span-1 sm:row-span-2',
      'sm:col-span-1 sm:row-span-1',
      'sm:col-span-1 sm:row-span-1',
    ],
    [
      'sm:col-span-2 sm:row-span-1',
      'sm:col-span-1 sm:row-span-1',
      'sm:col-span-1 sm:row-span-2',
      'sm:col-span-1 sm:row-span-2',
      'sm:col-span-1 sm:row-span-1',
      'sm:col-span-1 sm:row-span-1',
    ],
    [
      'sm:col-span-1 sm:row-span-1',
      'sm:col-span-1 sm:row-span-2',
      'sm:col-span-1 sm:row-span-1',
      'sm:col-span-1 sm:row-span-1',
      'sm:col-span-1 sm:row-span-2',
      'sm:col-span-2 sm:row-span-1',
    ],
  ];

  const activeMosaicSpans = mosaicSpansByLayout[safeGalleryPage % mosaicSpansByLayout.length];
  const visibleGalleryItems = filteredGallery.length > 0
    ? filteredGallery.slice(safeGalleryPage * 6, safeGalleryPage * 6 + 6)
    : Array.from({ length: 6 }, (_, idx) => ({
        id: `placeholder-${safeGalleryPage}-${idx}`,
        titleFr: [
          'Culte d’Adoration',
          'Évangélisation',
          'Distribution de Bibles',
          'Secours Fraternel',
          'Construction de Sanctuaire',
          'Prière & Communion'
        ][idx],
        titleEn: [
          'Worship Gathering',
          'Gospel Outreach',
          'Bible Distribution',
          'Fraternal Relief',
          'Sanctuary Building',
          'Prayer & Fellowship'
        ][idx],
        category: language === 'fr' ? 'Emplacement Photo' : 'Photo Placeholder',
        src: ''
      }));

  return (
    <div className="space-y-20 pb-24 text-slate-800 bg-white">
      
      {/* HERO SECTION: A QUIET, IMAGE-FREE WELCOME */}
      <section className="relative min-h-[520px] sm:min-h-[580px] flex items-center justify-center overflow-hidden bg-[#000328]">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at 75% 15%, rgba(84, 108, 190, 0.22), transparent 50%), linear-gradient(135deg, #000328 0%, #10193E 58%, #1C295E 100%)'
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
          <h1 className="font-cinzel text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            {language === 'fr'
              ? "Bienvenue à La Gloire de Dieu"
              : "Welcome to La Gloire de Dieu"}
          </h1>

          <p className="mt-4 text-sm sm:text-base lg:text-lg text-slate-200 leading-relaxed max-w-2xl mx-auto font-normal">
            {language === 'fr'
              ? "Une association chrétienne engagée pour lever des fonds et apporter un secours direct, spirituel et matériel aux communautés chrétiennes démunies et persécutées dans le monde."
              : "A Christian association committed to raising funds and delivering tangible spiritual and humanitarian relief to vulnerable and persecuted Christian communities worldwide."}
          </p>

          {/* 2 CTA Buttons: Qui Sommes-Nous & Contact */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              onClick={() => setActivePage('who-we-are')}
              className="w-full sm:w-auto px-8 py-3 rounded-full text-sm font-semibold text-[#000328] bg-white hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {language === 'fr' ? 'Qui Sommes-Nous' : 'Who We Are'}
            </button>

            <button
              onClick={() => setActivePage('contact')}
              className="w-full sm:w-auto px-8 py-3 rounded-full text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/30 transition-colors cursor-pointer"
            >
              {language === 'fr' ? 'Contact' : 'Contact Us'}
            </button>
          </div>

        </div>
      </section>

      {/* SECTION: QUI SOMMES-NOUS ? (ASIDE WITH IMAGE PLACEHOLDER LEFT & CONTENT RIGHT + BLUE SEE MORE BUTTON) */}
      <aside className="bg-white max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          
          {/* Left: Empty Image Placeholder (No Image) */}
          <div className="lg:col-span-5">
            <div className="h-full min-h-[300px] sm:min-h-[380px] w-full rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-8 text-center">
              <ImageIcon className="w-10 h-10 text-slate-300 mb-3" />
              <p className="text-xs uppercase tracking-wider font-semibold text-slate-400">
                {language === 'fr' ? 'Emplacement Image' : 'Image Placeholder'}
              </p>
            </div>
          </div>

          {/* Right: Who We Are Content & Blue See More Button */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div className="space-y-2">
              <h2 className="font-cinzel text-2xl sm:text-4xl font-bold text-[#1C295E]">
                {language === 'fr' ? 'Qui Sommes-Nous ?' : 'Who We Are'}
              </h2>
              <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                {language === 'fr'
                  ? 'Une organisation chrétienne dédiée à la prédication de la Parole et à la solidarité'
                  : 'A Christian organization dedicated to preaching God’s Word and compassionate action'}
              </p>
            </div>

            <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
              <p>
                {language === 'fr'
                  ? "L'association 'La Gloire de Dieu' est une communauté chrétienne évangélique vouée corps et âme à prêcher la Parole vivante, inaltérable et souveraine de Dieu. Fondés sur la foi en notre Seigneur Jésus-Christ et conduits par le Saint-Esprit, nous proclamons le message du salut, de la vérité et de la grâce aux nations pour transformer les vies et enraciner les croyants dans la saine doctrine biblique."
                  : "The 'La Gloire de Dieu' association is a Bible-believing Christian ministry wholeheartedly dedicated to preaching the living, unchanging Word of God. Grounded in faith in our Lord Jesus Christ and led by the Holy Spirit, we proclaim the Gospel of salvation, truth, and grace across the nations to transform lives and establish believers in sound biblical doctrine."}
              </p>

              <p>
                {language === 'fr'
                  ? "Notre mission première est la proclamation inlassable des Saintes Écritures. Par l'organisation de campagnes d'évangélisation, la formation théologique approfondie de pasteurs et serviteurs de Dieu, et la distribution gratuite de Bibles complètes en langues locales, nous veillons à ce que la lumière de l'Évangile brille avec puissance dans les zones les plus isolées."
                  : "Our central mission is the faithful proclamation of Holy Scripture. Through evangelistic crusades, thorough biblical training for pastors and Christian workers, and the free distribution of complete Bibles in native tongues, we ensure that the light of the Gospel shines brightly even in the most remote areas."}
              </p>

              <p>
                {language === 'fr'
                  ? "Cette vocation spirituelle s'accompagne d'une solidarité active sans frontières. Nous apportons un secours d'urgence vital—denrées alimentaires, vêtements, soins médicaux et abris—aux communautés chrétiennes persécutées, aux réfugiés et aux familles éprouvées, manifestant ainsi de manière tangible la miséricorde vivante du Christ."
                  : "This spiritual calling is matched by compassionate global solidarity. We provide vital emergency relief—nutritional supplies, clothing, urgent medical assistance, and shelter—to persecuted Christian communities, displaced refugees, and suffering families, demonstrating the living compassion of Christ."}
              </p>

              <p>
                {language === 'fr'
                  ? "Enfin, nous bâtissons des sanctuaires solides où les fidèles peuvent s'assembler en paix pour louer et entendre la Parole, nous forons des puits d'eau potable durables offerts gratuitement aux populations avoisinantes, et nous prenons en charge de manière holistique les orphelins (scolarité, repas, santé et suivi spirituel) pour leur offrir une espérance certaine en Jésus-Christ."
                  : "Furthermore, we construct sturdy sanctuaries where believers gather peacefully to worship, drill long-lasting solar freshwater wells provided freely to neighboring villages, and provide holistic orphan sponsorship (schooling, balanced meals, medical care, and discipleship) ensuring a hopeful future in Jesus Christ."}
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setActivePage('who-we-are')}
                className="w-full sm:w-auto px-8 py-3 rounded-full text-sm font-semibold text-white bg-[#1C295E] hover:bg-[#152048] transition-colors cursor-pointer inline-flex items-center justify-center"
              >
                {language === 'fr' ? 'Voir plus' : 'See More'}
              </button>
            </div>
          </div>

        </div>
      </aside>

      {/* SECTION: NOUS SUIVRE (ASIDE WITH 3 SHORT PARAGRAPHS LEFT & IMAGE PLACEHOLDER RIGHT + BLUE BUTTON) */}
      <aside className="bg-white max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          
          {/* Left: 3 Short Paragraphs & Blue Follow Us Button */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6 order-2 lg:order-1">
            <div className="space-y-2">
              <h2 className="font-cinzel text-2xl sm:text-4xl font-bold text-[#1C295E]">
                {language === 'fr' ? 'Nous Suivre' : 'Follow Us'}
              </h2>
              <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                {language === 'fr'
                  ? 'Vidéos, livres clefs, directs, conférences, séminaires, prières et enseignements'
                  : 'Videos, key books, live broadcasts, conferences, seminars, prayers, and teachings'}
              </p>
            </div>

            <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
              <p>
                {language === 'fr'
                  ? "Restez connectés à la vie spirituelle de l'église grâce à nos cultes en direct, veillées d'intercession et rassemblements diffusés en ligne. Où que vous soyez dans le monde, prenez part aux temps de louange, de prière et d'exhortation avec toute la communauté."
                  : "Stay connected to the spiritual life of the ministry through our live worship services, intercessory vigils, and online gatherings. Wherever you are in the world, join our fellowship for times of praise, prayer, and encouragement."}
              </p>

              <p>
                {language === 'fr'
                  ? "Explorez notre médiathèque composée de prédications vidéo, d'études bibliques approfondies, de conférences et de séminaires de formation conçus pour fortifier votre foi et vous enraciner chaque jour dans les Saintes Écritures."
                  : "Explore our growing media library featuring video sermons, in-depth biblical teachings, conferences, and leadership seminars designed to strengthen your faith and ground you daily in Holy Scripture."}
              </p>

              <p>
                {language === 'fr'
                  ? "Accédez également à nos livres clefs, manuels de prière et publications chrétiennes disponibles en lecture ou téléchargement, ainsi qu'au programme complet des prochains événements du ministère."
                  : "Access our key books, prayer manuals, and Christian publications available to read or download, along with the full schedule of upcoming ministry conferences and spiritual gatherings."}
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setActivePage('follow-us')}
                className="w-full sm:w-auto px-8 py-3 rounded-full text-sm font-semibold text-white bg-[#1C295E] hover:bg-[#152048] transition-colors cursor-pointer inline-flex items-center justify-center"
              >
                {language === 'fr' ? 'Nous Suivre' : 'Follow Us'}
              </button>
            </div>
          </div>

          {/* Right: Empty Image Placeholder (No Image) */}
          <div className="lg:col-span-5 order-1 lg:order-2">
            <div className="h-full min-h-[300px] sm:min-h-[380px] w-full rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-8 text-center">
              <ImageIcon className="w-10 h-10 text-slate-300 mb-3" />
              <p className="text-xs uppercase tracking-wider font-semibold text-slate-400">
                {language === 'fr' ? 'Emplacement Image' : 'Image Placeholder'}
              </p>
            </div>
          </div>

        </div>
      </aside>

      {/* SECTION: FAIRE UN DON (2 COLUMNS, 4 ROWS OF CARDS WITH IMAGE PLACEHOLDER, DESCRIPTION & PROGRESS BAR) */}
      <section className="bg-white max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-8">
          
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <h2 className="font-cinzel text-2xl sm:text-4xl font-bold text-[#1C295E]">
              {language === 'fr' ? 'Faire un Don' : 'Make a Donation'}
            </h2>
            <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
              {language === 'fr'
                ? 'Soutenez concrètement les œuvres d’évangélisation et de miséricorde'
                : 'Directly support active evangelism and compassion works'}
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed pt-1">
              {language === 'fr'
                ? "Chaque contribution soutient directement la prédication de la Parole, la distribution de Bibles, l'aide humanitaire d'urgence et la prise en charge des plus vulnérables."
                : "Every contribution directly supports preaching the Word, Bible distribution, emergency humanitarian relief, and caring for the most vulnerable."}
            </p>
          </div>

          {/* 1 Row of 4 Columns Card Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(campaigns.length > 0
              ? campaigns.slice(0, 4)
              : [
                  {
                    id: 'slot-1',
                    titleFr: 'Évangélisation & Bibles',
                    titleEn: 'Evangelism & Bibles',
                    descFr: 'Soutien aux campagnes d’évangélisation et distribution gratuite de Bibles en langues locales.',
                    descEn: 'Supporting evangelistic outreach and free distribution of Bibles in native languages.',
                    currentAmount: 0,
                    targetAmount: 100,
                    donorsCount: 0,
                    imageUrl: ''
                  },
                  {
                    id: 'slot-2',
                    titleFr: 'Secours d’Urgence',
                    titleEn: 'Emergency Relief',
                    descFr: 'Acheminement de vivres et soins médicaux aux familles déplacées et communautés éprouvées.',
                    descEn: 'Delivering food staples and urgent medical care to displaced families and communities in hardship.',
                    currentAmount: 0,
                    targetAmount: 100,
                    donorsCount: 0,
                    imageUrl: ''
                  },
                  {
                    id: 'slot-3',
                    titleFr: 'Sanctuaires & Eau Potable',
                    titleEn: 'Sanctuaries & Clean Water',
                    descFr: 'Construction de lieux de culte durables et réalisation de puits d’eau potable gratuits.',
                    descEn: 'Building durable sanctuaries for worship and drilling clean freshwater wells freely.',
                    currentAmount: 0,
                    targetAmount: 100,
                    donorsCount: 0,
                    imageUrl: ''
                  },
                  {
                    id: 'slot-4',
                    titleFr: 'Parrainage des Orphelins',
                    titleEn: 'Orphan Sponsorship',
                    descFr: 'Prise en charge de la scolarité, des repas quotidiens, de la santé et du suivi spirituel.',
                    descEn: 'Covering school tuition, daily meals, healthcare, and spiritual discipleship for orphans.',
                    currentAmount: 0,
                    targetAmount: 100,
                    donorsCount: 0,
                    imageUrl: ''
                  }
                ]
            ).map((item) => {
              const title = language === 'fr' ? item.titleFr : item.titleEn;
              const desc = language === 'fr'
                ? ('descriptionFr' in item ? item.descriptionFr : item.descFr)
                : ('descriptionEn' in item ? item.descriptionEn : item.descEn);
              const target = item.targetAmount || 1;
              const current = item.currentAmount || 0;
              const percentage = Math.min(100, Math.max(0, Math.round((current / target) * 100)));
              const isRealCampaign = 'location' in item;

              return (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    {/* Card Image Placeholder on Top (or Campaign Image if published in Admin) */}
                    {item.imageUrl ? (
                      <div className="h-36 w-full overflow-hidden rounded-xl bg-slate-100">
                        <img
                          src={item.imageUrl}
                          alt={title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="h-36 w-full rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-4 text-center">
                        <ImageIcon className="w-7 h-7 text-slate-300 mb-1.5" />
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                          {language === 'fr' ? 'Emplacement Image' : 'Image Placeholder'}
                        </span>
                      </div>
                    )}

                    {/* Clean Title & Description */}
                    <div className="space-y-1.5">
                      <h3 className="font-cinzel text-base font-bold text-[#1C295E] leading-snug">
                        {title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </div>

                  {/* Loading Bar Showing Donation Contributed + Button */}
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="font-semibold text-[#1C295E]">
                          {percentage}% {language === 'fr' ? 'contribué' : 'contributed'}
                        </span>
                        <span className="text-slate-500 text-[11px] font-medium">
                          {item.donorsCount} {language === 'fr' ? 'donateurs' : 'donors'}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-[#1C295E] h-full rounded-full transition-all duration-500 ease-out"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => isRealCampaign ? handleDonateToCampaign(item as Campaign) : setActivePage('donate')}
                      className="w-full px-6 py-2.5 rounded-full text-xs font-semibold text-white bg-[#1C295E] hover:bg-[#152048] transition-colors cursor-pointer inline-flex items-center justify-center"
                    >
                      {language === 'fr' ? 'Faire un Don' : 'Make a Donation'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-2">
            <button
              onClick={() => setActivePage('donate')}
              className="btn-translucent-hero w-full sm:w-auto px-8 py-3 rounded-full text-sm font-semibold cursor-pointer inline-flex items-center justify-center"
            >
              {language === 'fr' ? 'Accéder au Formulaire de Don' : 'Go to Donation Form'}
            </button>
          </div>

        </div>
      </section>

      {/* SECTION: DEVENIR MEMBRE (INSPIRED SPLIT SIDEBAR + FORM DESIGN IN WEBSITE NAVY) */}
      <section className="bg-white max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
          
          {/* Top Navy Banner matching Website #1C295E */}
          <div className="h-24 sm:h-32 w-full bg-[#1C295E] px-6 sm:px-10 flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-white/70 font-semibold">
                {language === 'fr' ? 'La Gloire de Dieu • Communauté' : 'La Gloire de Dieu • Fellowship'}
              </p>
              <h2 className="font-cinzel text-xl sm:text-3xl font-bold text-white mt-1">
                {language === 'fr' ? 'Devenir Membre' : 'Become a Member'}
              </h2>
            </div>
          </div>

          {/* Two-Column Split Body: Left Sidebar + Right Registration Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            
            {/* Left Column: About Being a Member (3 Paragraphs) */}
            <aside className="lg:col-span-4 bg-slate-50 p-6 sm:p-8 lg:p-10 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-center space-y-4">
              <h3 className="font-cinzel text-lg sm:text-xl font-bold text-[#1C295E]">
                {language === 'fr' ? 'Être Membre de l’Association' : 'Being a Member'}
              </h3>
              <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
                <p>
                  {language === 'fr'
                    ? "Devenir membre de l'association La Gloire de Dieu, c'est s'unir à une communauté chrétienne engagée dans une foi vivante, la communion fraternelle et la proclamation fidèle de l'Évangile."
                    : "Becoming a member of the La Gloire de Dieu association means uniting with a Christian community devoted to living faith, fraternal fellowship, and faithfully proclaiming the Gospel."}
                </p>
                <p>
                  {language === 'fr'
                    ? "Chaque membre prend une part active à notre vie spirituelle à travers la prière d'intercession, l'étude des Saintes Écritures et l'encouragement mutuel au sein de notre famille d'alliance."
                    : "Every member takes an active part in our spiritual life through intercessory prayer, studying Holy Scripture, and encouraging one another within our covenant family."}
                </p>
                <p>
                  {language === 'fr'
                    ? "Ensemble, nous étendons également notre compassion vers le monde entier par l'entraide concrète, le secours d'urgence et le soutien durable aux communautés chrétiennes vulnérables."
                    : "Together, we also extend compassionate relief worldwide through practical support, emergency aid, and lasting care for vulnerable Christian communities."}
                </p>
              </div>
            </aside>

            {/* Right Main Form Area */}
            <div className="lg:col-span-8 bg-white p-6 sm:p-10 lg:p-12 space-y-6">
              <div className="space-y-4">
                <h3 className="font-cinzel text-xl sm:text-3xl font-bold text-[#1C295E] leading-snug">
                  {language === 'fr'
                    ? "Vous souhaitez devenir membre ? Enregistrez votre demande dès aujourd'hui."
                    : 'Interested in becoming a member? Register your interest today.'}
                </h3>
                <div className="border-b border-slate-200" />
                <p className="text-sm text-slate-600 leading-relaxed">
                  {language === 'fr'
                    ? "Si vous souhaitez rejoindre la famille spirituelle de La Gloire de Dieu, veuillez vous inscrire ci-dessous pour recevoir les informations de suivi et officialiser votre appartenance auprès du secrétariat pastoral."
                    : "If you're interested in joining La Gloire de Dieu, please register below to receive updates and connect with our pastoral secretariat to complete your membership welcome."}
                </p>
              </div>

              {memSuccessNumber ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h4 className="font-cinzel text-base font-bold text-[#1C295E]">
                        {language === 'fr' ? 'Demande d’adhésion enregistrée' : 'Membership Registration Received'}
                      </h4>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {language === 'fr'
                          ? `Votre inscription a bien été transmise (${memSuccessNumber}). Notre équipe pastorale vous contactera prochainement.`
                          : `Your registration has been submitted (${memSuccessNumber}). Our pastoral team will reach out to you shortly.`}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setMemSuccessNumber(null)}
                      className="px-6 py-2 rounded-full text-xs font-semibold text-white bg-[#1C295E] hover:bg-[#152048] transition-colors cursor-pointer"
                    >
                      {language === 'fr' ? 'Nouvelle inscription' : 'Register Another Member'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePage('login')}
                      className="btn-translucent-hero px-6 py-2 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      {language === 'fr' ? 'Espace Membre' : 'Member Portal'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleMemberRegisterSubmit} className="space-y-5">
                  <div className="text-right">
                    <span className="text-xs font-medium text-rose-600">
                      {language === 'fr' ? 'Champs obligatoires *' : 'Required fields *'}
                    </span>
                  </div>

                  {/* Membership Category Select */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
                    <label className="sm:col-span-4 text-xs sm:text-sm font-medium text-slate-600">
                      {language === 'fr' ? 'Engagement' : 'Membership'} <span className="text-rose-600">*</span>
                    </label>
                    <div className="sm:col-span-8">
                      <select
                        required
                        value={memType}
                        onChange={(e) => setMemType(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-medium text-[#1C295E] bg-white border border-slate-300 border-l-4 border-l-[#1C295E] focus:outline-hidden focus:border-[#1C295E] cursor-pointer"
                      >
                        <option value="">{language === 'fr' ? 'Veuillez sélectionner' : 'Please select'}</option>
                        <option value="regular">{language === 'fr' ? 'Membre Fidèle' : 'Regular Member'}</option>
                        <option value="benefactor">{language === 'fr' ? 'Membre Bienfaiteur' : 'Benefactor Member'}</option>
                        <option value="youth">{language === 'fr' ? 'Membre Jeunesse' : 'Youth Member'}</option>
                        <option value="honorary">{language === 'fr' ? 'Membre d’Honneur' : 'Honorary Member'}</option>
                      </select>
                    </div>
                  </div>

                  {/* First Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
                    <label className="sm:col-span-4 text-xs sm:text-sm font-medium text-slate-600">
                      {language === 'fr' ? 'Prénom' : 'First name'} <span className="text-rose-600">*</span>
                    </label>
                    <div className="sm:col-span-8">
                      <input
                        type="text"
                        required
                        value={memFirstName}
                        onChange={(e) => setMemFirstName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-300 border-l-4 border-l-[#1C295E] focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>
                  </div>

                  {/* Last Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
                    <label className="sm:col-span-4 text-xs sm:text-sm font-medium text-slate-600">
                      {language === 'fr' ? 'Nom' : 'Last name'} <span className="text-rose-600">*</span>
                    </label>
                    <div className="sm:col-span-8">
                      <input
                        type="text"
                        required
                        value={memLastName}
                        onChange={(e) => setMemLastName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-300 border-l-4 border-l-[#1C295E] focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
                    <label className="sm:col-span-4 text-xs sm:text-sm font-medium text-slate-600">
                      {language === 'fr' ? 'Adresse Email' : 'Email address'} <span className="text-rose-600">*</span>
                    </label>
                    <div className="sm:col-span-8">
                      <input
                        type="email"
                        required
                        value={memEmail}
                        onChange={(e) => setMemEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-300 border-l-4 border-l-[#1C295E] focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>
                  </div>

                  {/* Phone & City */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
                    <label className="sm:col-span-4 text-xs sm:text-sm font-medium text-slate-600">
                      {language === 'fr' ? 'Téléphone & Ville' : 'Phone & City'}
                    </label>
                    <div className="sm:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="tel"
                        value={memPhone}
                        onChange={(e) => setMemPhone(e.target.value)}
                        placeholder={language === 'fr' ? 'Téléphone' : 'Phone'}
                        className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-300 border-l-4 border-l-[#1C295E] focus:outline-hidden focus:border-[#1C295E]"
                      />
                      <input
                        type="text"
                        value={memCity}
                        onChange={(e) => setMemCity(e.target.value)}
                        placeholder={language === 'fr' ? 'Ville' : 'City'}
                        className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-300 border-l-4 border-l-[#1C295E] focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>
                  </div>

                  {/* Submit Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4 pt-2">
                    <div className="sm:col-start-5 sm:col-span-8 flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        className="px-8 py-3 rounded-full text-sm font-semibold text-white bg-[#1C295E] hover:bg-[#152048] transition-colors cursor-pointer"
                      >
                        {language === 'fr' ? 'Enregistrer ma Demande' : 'Register Interest'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePage('membership')}
                        className="btn-translucent-hero px-6 py-3 rounded-full text-xs font-semibold cursor-pointer"
                      >
                        {language === 'fr' ? 'En savoir plus' : 'Learn More'}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* SECTION: GALERIE PHOTOS & MISSIONS (ANIMATED 3-COLUMN MOSAIC GALLERY) */}
      <section
        className="bg-white max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
        onMouseEnter={() => setGalleryPaused(true)}
        onMouseLeave={() => setGalleryPaused(false)}
      >
        <div className="space-y-8">
          
          {/* Top Header Row: Title & Subtitle Left + Category Filter Right */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-cinzel text-2xl sm:text-4xl font-bold text-[#1C295E]">
                {language === 'fr' ? 'Galerie Photos & Missions' : 'Photo Gallery & Missions'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                {language === 'fr'
                  ? 'Nos rassemblements, cultes, chantiers et actions de solidarité en images'
                  : 'Our fellowship, worship, relief missions, and church planting in pictures'}
              </p>
            </div>

            <div>
              <select
                value={galleryCategory}
                onChange={(e) => setGalleryCategory(e.target.value)}
                aria-label={language === 'fr' ? 'Filtrer par catégorie' : 'Filter by category'}
                className="px-4 py-2 rounded-full text-xs font-semibold text-[#1C295E] bg-white border border-slate-200 focus:outline-hidden focus:border-[#1C295E] cursor-pointer"
              >
                <option value="all">
                  {language === 'fr' ? 'Toutes les catégories' : 'All Categories'}
                </option>
                {galleryCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Animated Asymmetric 3-Column Bento Mosaic */}
          <div className="min-h-[500px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={`gallery-page-${safeGalleryPage}-${galleryCategory}`}
                className="grid grid-cols-1 sm:grid-cols-3 sm:auto-rows-[165px] gap-4"
              >
                {visibleGalleryItems.map((item, idx) => {
                  const spanClass = filteredGallery.length > 0 && visibleGalleryItems.length < 6
                    ? (idx === 0 ? 'sm:col-span-2 sm:row-span-2' : 'sm:col-span-1 sm:row-span-1')
                    : (activeMosaicSpans[idx] || 'sm:col-span-1 sm:row-span-1');
                  const title = language === 'fr' ? item.titleFr : item.titleEn;

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.92, clipPath: 'inset(10% 0% 10% 0%)' }}
                      animate={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
                      exit={{ opacity: 0, scale: 0.94, clipPath: 'inset(0% 10% 0% 10%)' }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.055,
                        ease: [0.22, 1, 0.36, 1]
                      }}
                      className={`relative overflow-hidden rounded-xl min-h-[180px] sm:min-h-0 group ${spanClass} ${
                        item.src
                          ? 'bg-slate-900'
                          : 'bg-slate-50 border-2 border-dashed border-slate-200'
                      }`}
                    >
                      {item.src ? (
                        <>
                          <img
                            src={item.src}
                            alt={title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                          <div className="absolute bottom-3.5 left-4 right-4 text-white">
                            <p className="text-[11px] uppercase tracking-wider text-white/75 font-semibold">
                              {item.category}
                            </p>
                            <h3 className="font-cinzel text-sm sm:text-base font-bold leading-snug">
                              {title}
                            </h3>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                          <ImageIcon className="w-7 h-7 text-slate-300 mb-2" />
                          <p className="font-cinzel text-xs sm:text-sm font-bold text-[#1C295E]/70">
                            {title}
                          </p>
                          <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 mt-0.5">
                            {item.category}
                          </span>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Pagination Bar: Large Page Numeral + < > Arrows */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-4">
              <span className="font-cinzel text-3xl sm:text-4xl font-bold text-[#1C295E] tabular-nums leading-none">
                {safeGalleryPage + 1}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setGalleryPage((prev) => (prev - 1 + galleryTotalPages) % galleryTotalPages)}
                  className="w-9 h-9 rounded-full border border-slate-200 text-[#1C295E] hover:bg-[#1C295E] hover:text-white hover:border-[#1C295E] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Previous gallery page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryPage((prev) => (prev + 1) % galleryTotalPages)}
                  className="w-9 h-9 rounded-full border border-slate-200 text-[#1C295E] hover:bg-[#1C295E] hover:text-white hover:border-[#1C295E] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Next gallery page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {Array.from({ length: galleryTotalPages }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setGalleryPage(idx)}
                  aria-label={`Gallery page ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === safeGalleryPage ? 'w-6 bg-[#1C295E]' : 'w-2 bg-slate-200 hover:bg-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* SECTION: TÉMOIGNAGES & AVIS */}
      <section className="bg-white max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-8">
          
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <h2 className="font-cinzel text-2xl sm:text-3xl font-bold text-[#1C295E]">
              {language === 'fr' ? 'Témoignages & Avis' : 'Testimonials & Reviews'}
            </h2>
            <p className="text-xs uppercase tracking-wider text-slate-500 font-medium">
              {language === 'fr'
                ? 'L’impact de l’œuvre de Dieu dans la vie des fidèles et des partenaires'
                : 'The impact of God’s work in the lives of believers and partners'}
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed pt-1">
              {language === 'fr'
                ? 'Découvrez ce que disent les membres et soutiens de La Gloire de Dieu, ou laissez votre propre témoignage.'
                : 'Discover reflections from members and supporters of La Gloire de Dieu, or leave your own review.'}
            </p>
          </div>

          {/* Action button to open review form */}
          <div className="text-center">
            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="btn-translucent-hero px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer inline-flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              <span>
                {showReviewForm
                  ? (language === 'fr' ? 'Fermer le formulaire' : 'Close Form')
                  : (language === 'fr' ? 'Laisser un Avis / Témoignage' : 'Leave a Review')}
              </span>
            </button>
          </div>

          {/* Interactive Review Form */}
          {showReviewForm && (
            <div className="bg-white p-6 sm:p-8 rounded-2xl max-w-2xl mx-auto space-y-4">
              <h3 className="font-cinzel text-lg font-bold text-[#1C295E]">
                {language === 'fr' ? 'Partager votre Témoignage' : 'Share Your Testimonial'}
              </h3>
              {revSuccess ? (
                <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    {language === 'fr'
                      ? 'Merci ! Votre témoignage a été publié avec succès.'
                      : 'Thank you! Your review has been published successfully.'}
                  </span>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {language === 'fr' ? 'Votre Nom & Prénom' : 'Your Name'} *
                      </label>
                      <input
                        type="text"
                        value={revName}
                        onChange={(e) => setRevName(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {language === 'fr' ? 'Ville ou Rôle' : 'City or Role'}
                      </label>
                      <input
                        type="text"
                        value={revRole}
                        onChange={(e) => setRevRole(e.target.value)}
                        placeholder="ex. Paris, France"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {language === 'fr' ? 'Votre Note' : 'Your Rating'}
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setRevRating(star)}
                          className="cursor-pointer p-1"
                          aria-label={`${star} stars`}
                        >
                          <Star
                            className={`w-6 h-6 ${
                              star <= revRating ? 'text-[#1C295E] fill-[#1C295E]' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {language === 'fr' ? 'Votre Témoignage' : 'Your Testimonial'} *
                    </label>
                    <textarea
                      rows={3}
                      value={revComment}
                      onChange={(e) => setRevComment(e.target.value)}
                      required
                      placeholder={language === 'fr' ? 'Partagez comment l’œuvre de Dieu vous a touché...' : 'Share how God’s ministry has impacted you...'}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm focus:outline-hidden focus:border-[#1C295E]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-translucent-hero px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
                  >
                    {language === 'fr' ? 'Publier le Témoignage' : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Centered Elevated Card Slideshow with Side Peek */}
          <div
            className="relative overflow-hidden py-6"
            onMouseEnter={() => setReviewPaused(true)}
            onMouseLeave={() => setReviewPaused(false)}
          >
            <div className="relative flex items-center justify-center">
              
              {/* Left Peek Card (Desktop) */}
              {reviewSlides.length > 1 && (
                <div className="hidden lg:flex w-72 shrink-0 -mr-10 opacity-40 scale-90 pointer-events-none select-none">
                  <div className="w-full bg-white border border-slate-100 rounded-2xl shadow-lg p-8 text-center space-y-4">
                    <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">
                      “{reviewSlides[(safeReviewSlide - 1 + reviewSlides.length) % reviewSlides.length].comment}”
                    </p>
                    <div className="w-10 h-10 rounded-full bg-slate-100 mx-auto flex items-center justify-center text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              )}

              {/* Active Center Testimonial Card */}
              <div className="w-full max-w-3xl mx-auto px-2 sm:px-6 z-10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={reviewSlides[safeReviewSlide].id}
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="bg-white border border-slate-100 rounded-2xl shadow-[0_24px_60px_-15px_rgba(28,41,94,0.12)] px-6 py-10 sm:px-14 sm:py-14 text-center space-y-8"
                  >
                    {/* Quote */}
                    <p className="text-base sm:text-xl text-slate-500 leading-relaxed max-w-2xl mx-auto">
                      “{reviewSlides[safeReviewSlide].comment}”
                    </p>

                    {/* Avatar Placeholder + Author Details */}
                    <div className="space-y-3">
                      <div className="w-14 h-14 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-[#1C295E]">
                        {reviewSlides[safeReviewSlide].isPlaceholder ? (
                          <User className="w-6 h-6 text-slate-400" />
                        ) : (
                          <span className="font-cinzel text-base font-bold text-[#1C295E]">
                            {reviewSlides[safeReviewSlide].name
                              .split(' ')
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join('')
                              .toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <p className="text-sm sm:text-base font-semibold text-[#1C295E]">
                          {reviewSlides[safeReviewSlide].name}
                        </p>
                        {reviewSlides[safeReviewSlide].roleOrCity && (
                          <p className="text-xs sm:text-sm text-slate-400">
                            {reviewSlides[safeReviewSlide].roleOrCity}
                          </p>
                        )}
                      </div>

                      {!reviewSlides[safeReviewSlide].isPlaceholder && (
                        <div className="flex items-center justify-center gap-1 text-[#1C295E] pt-1">
                          {[...Array(reviewSlides[safeReviewSlide].rating)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-[#1C295E]" />
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right Peek Card (Desktop) */}
              {reviewSlides.length > 1 && (
                <div className="hidden lg:flex w-72 shrink-0 -ml-10 opacity-40 scale-90 pointer-events-none select-none">
                  <div className="w-full bg-white border border-slate-100 rounded-2xl shadow-lg p-8 text-center space-y-4">
                    <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">
                      “{reviewSlides[(safeReviewSlide + 1) % reviewSlides.length].comment}”
                    </p>
                    <div className="w-10 h-10 rounded-full bg-slate-100 mx-auto flex items-center justify-center text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Bottom Controls: Arrows + Centered Dots */}
            {reviewSlides.length > 1 && (
              <div className="flex items-center justify-center gap-5 pt-8">
                <button
                  type="button"
                  onClick={() => setReviewSlide((prev) => (prev - 1 + reviewSlides.length) % reviewSlides.length)}
                  className="w-8 h-8 rounded-full border border-slate-200 text-[#1C295E] hover:bg-[#1C295E] hover:text-white hover:border-[#1C295E] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-2.5">
                  {reviewSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setReviewSlide(idx)}
                      aria-label={`Testimonial slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === safeReviewSlide
                          ? 'w-2.5 bg-[#1C295E]'
                          : 'w-2 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setReviewSlide((prev) => (prev + 1) % reviewSlides.length)}
                  className="w-8 h-8 rounded-full border border-slate-200 text-[#1C295E] hover:bg-[#1C295E] hover:text-white hover:border-[#1C295E] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* SECTION: CONTACTEZ-NOUS */}
      {/* SECTION: CONTACTEZ-NOUS */}
      <section className="bg-white max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-8">

          {/* Top Header Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-[#1C295E] uppercase tracking-tight">
              {language === 'fr' ? 'CONTACTEZ-NOUS' : 'CONTACT US'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-md">
              {language === 'fr'
                ? 'Pour toute question, demande de prière ou information sur nos activités, contactez-nous par téléphone, par email ou via le formulaire ci-dessous.'
                : 'If you have any questions, please feel free to get in touch with us via phone, email, the form below, or by visiting our sanctuary.'}
            </p>
          </div>

          {/* Middle Bento Grid: Left Form Card + Right Stacked Info & Hours Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

            {/* Left Card: GET IN TOUCH */}
            <div className="lg:col-span-6 bg-slate-50 border border-slate-100 rounded-xl p-6 sm:p-8 flex flex-col">
              <div className="pb-4 mb-6 border-b border-slate-200">
                <h3 className="text-sm sm:text-base font-bold uppercase tracking-wide text-[#1C295E]">
                  {language === 'fr' ? 'ÉCRIVEZ-NOUS' : 'GET IN TOUCH'}
                </h3>
              </div>

              {contactSuccess ? (
                <div className="flex-1 flex items-center justify-center p-6 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#1C295E] shrink-0" />
                  <span>
                    {language === 'fr'
                      ? 'Votre message a été transmis avec succès ! Notre secrétariat vous répondra rapidement.'
                      : 'Your message has been sent successfully! Our team will get back to you shortly.'}
                  </span>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1C295E] mb-1.5">
                          {language === 'fr' ? 'NOM' : 'NAME'}
                        </label>
                        <input
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          required
                          placeholder={language === 'fr' ? 'Votre nom*' : 'Enter your name*'}
                          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-md text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:border-[#1C295E]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1C295E] mb-1.5">
                          {language === 'fr' ? 'TÉLÉPHONE' : 'PHONE NUMBER'}
                        </label>
                        <input
                          type="tel"
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder={language === 'fr' ? 'Votre numéro' : 'Enter your phone number'}
                          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-md text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:border-[#1C295E]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1C295E] mb-1.5">
                        {language === 'fr' ? 'EMAIL' : 'EMAIL'}
                      </label>
                      <input
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        required
                        placeholder={language === 'fr' ? 'Votre adresse email*' : 'Enter your email*'}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-md text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:border-[#1C295E]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1C295E] mb-1.5">
                        {language === 'fr' ? 'VOTRE MESSAGE' : 'YOUR MESSAGE'}
                      </label>
                      <textarea
                        rows={4}
                        value={contactMsg}
                        onChange={(e) => setContactMsg(e.target.value)}
                        required
                        placeholder={language === 'fr' ? 'Écrivez votre message ici...' : 'Write your message here...'}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-md text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:border-[#1C295E] resize-none"
                      />
                    </div>
                  </div>

                  <div className="pt-1">
                    <button
                      type="submit"
                      className="btn-translucent-hero px-8 py-3 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer w-full sm:w-auto min-w-[200px]"
                    >
                      {language === 'fr' ? 'ENVOYER LE MESSAGE' : 'SEND MESSAGE'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Right Column: Two Stacked Cards */}
            <div className="lg:col-span-6 flex flex-col gap-6">

              {/* Top Right Card: CONTACT INFORMATION */}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-6 sm:p-7 flex-1">
                <div className="pb-4 border-b border-slate-200">
                  <h3 className="text-sm sm:text-base font-bold uppercase tracking-wide text-[#1C295E]">
                    {language === 'fr' ? 'COORDONNÉES' : 'CONTACT INFORMATION'}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6">
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#1C295E] shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C295E]">
                        {language === 'fr' ? 'TÉLÉPHONE' : 'PHONE'}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 tabular-nums">
                        {settings.phone}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#1C295E] shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C295E]">
                        {language === 'fr' ? 'ADRESSE' : 'ADDRESS'}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600">
                        {settings.address}, {settings.cityCountry}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 sm:col-span-2">
                    <Mail className="w-4 h-4 text-[#1C295E] shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C295E]">
                        {language === 'fr' ? 'EMAIL' : 'EMAIL'}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 break-all">
                        {settings.email}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Right Card: WORSHIP & OFFICE HOURS */}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-6 sm:p-7 flex-1 flex flex-col justify-between">
                <div className="pb-4 border-b border-slate-200">
                  <h3 className="text-sm sm:text-base font-bold uppercase tracking-wide text-[#1C295E]">
                    {language === 'fr' ? 'HORAIRES & CULTES' : 'SERVICE & OFFICE HOURS'}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C295E]">
                      {language === 'fr' ? 'MERCREDI' : 'WEDNESDAY'}
                    </p>
                    <p className="text-xs text-slate-600 tabular-nums">
                      19:00 - 20:30
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C295E]">
                      {language === 'fr' ? 'VENDREDI' : 'FRIDAY'}
                    </p>
                    <p className="text-xs text-slate-600 tabular-nums">
                      22:00 - 02:00
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C295E]">
                      {language === 'fr' ? 'DIMANCHE' : 'SUNDAY'}
                    </p>
                    <p className="text-xs text-slate-600 tabular-nums">
                      10:00 - 13:00
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Bottom Full-Width Street Map Container */}
          <div className="relative w-full h-64 sm:h-72 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            <div
              className="w-full h-full transition-transform duration-300 ease-out origin-center"
              style={{ transform: `scale(${mapZoom})` }}
            >
              <svg
                viewBox="0 0 1000 320"
                preserveAspectRatio="xMidYMid slice"
                className="w-full h-full select-none"
                role="img"
                aria-label={`${settings.churchName} — ${settings.address}, ${settings.cityCountry}`}
              >
                {/* Map Land & Subtle Park Blocks */}
                <rect width="1000" height="320" fill="#F4F5F7" />
                <polygon points="80,20 220,20 200,115 65,110" fill="#EAECEF" />
                <polygon points="690,45 870,35 895,140 715,155" fill="#EAECEF" />
                <polygon points="270,195 430,185 445,295 280,300" fill="#EAECEF" />
                <polygon points="560,210 735,195 755,290 570,295" fill="#EAECEF" />

                {/* Minor Streets Grid */}
                <g stroke="#FFFFFF" strokeWidth="5" fill="none">
                  <path d="M0,70 Q250,82 500,68 T1000,76" />
                  <path d="M0,145 Q280,130 560,152 T1000,140" />
                  <path d="M0,225 Q320,242 640,216 T1000,235" />
                  <path d="M120,0 Q135,160 110,320" />
                  <path d="M245,0 Q262,155 240,320" />
                  <path d="M365,0 Q345,160 375,320" />
                  <path d="M635,0 Q618,160 650,320" />
                  <path d="M775,0 Q795,150 765,320" />
                  <path d="M900,0 Q885,165 915,320" />
                </g>

                {/* Primary Boulevards */}
                <g stroke="#FFFFFF" strokeWidth="10" fill="none">
                  <path d="M0,45 C240,50 380,108 500,160 C630,215 790,110 1000,90" />
                  <path d="M475,0 L515,320" />
                  <path d="M0,195 L1000,175" />
                </g>
                <g stroke="#DDE2EC" strokeWidth="2" fill="none">
                  <path d="M475,0 L515,320" />
                  <path d="M0,195 L1000,175" />
                </g>
              </svg>
            </div>

            {/* Centered Sanctuary Pin + Interactive Popup */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center">
              {showMapPinInfo && (
                <div className="mb-2 bg-white border border-slate-200 rounded-lg shadow-md px-3.5 py-2 text-center max-w-[260px]">
                  <p className="text-[11px] font-bold text-[#1C295E] truncate">
                    {settings.churchName}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {settings.address}, {settings.cityCountry}
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={() => setShowMapPinInfo((prev) => !prev)}
                aria-label={language === 'fr' ? 'Afficher l’adresse sur la carte' : 'Toggle location address'}
                className="w-10 h-10 rounded-full bg-[#1C295E] text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform cursor-pointer border-2 border-white"
              >
                <MapPin className="w-5 h-5" />
              </button>
            </div>

            {/* Map Zoom Controls */}
            <div className="absolute right-3 bottom-3 z-10 flex flex-col bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
              <button
                type="button"
                onClick={() => setMapZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                aria-label="Zoom in"
                className="p-2 text-[#1C295E] hover:bg-slate-50 border-b border-slate-200 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setMapZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
                aria-label="Zoom out"
                className="p-2 text-[#1C295E] hover:bg-slate-50 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
};
