import React from 'react';
import { useApp } from '../context/AppContext';

export const FollowUsView: React.FC = () => {
  const { setActivePage, language, mediaList } = useApp();

  const editorialSections = [
    {
      titleFr: "Directs & Rassemblements en Ligne",
      titleEn: "Live Broadcasts & Online Services",
      descFr: "Diffusion en direct des cultes d'action de grâce, des veillées d'intercession, des conventions spirituelles et des temps de prière communautaire. Ces retransmissions permettent aux fidèles et aux membres de la diaspora de demeurer unis dans la communion fraternelle, où qu'ils se trouvent dans le monde.",
      descEn: "Live broadcasts of thanksgiving services, intercessory vigils, spiritual conferences, and fellowship prayer gatherings, allowing believers and diaspora members to remain united in fraternal communion worldwide.",
      tagFr: "Diffusion Directe",
      tagEn: "Live Streaming"
    },
    {
      titleFr: "Vidéos, Prédications & Enseignements Bibliques",
      titleEn: "Videos, Sermons & Biblical Teachings",
      descFr: "Archives vidéo et enregistrements thématiques guidés par les Saintes Écritures : prédications dominicales, études bibliques approfondies, exhortations pastorales et séries d'édification spirituelle destinées à fortifier chaque croyant dans la saine doctrine du Christ.",
      descEn: "Video archives and scripture-grounded teachings: Sunday sermons, in-depth biblical studies, pastoral exhortations, and discipleship series designed to strengthen believers in the sound doctrine of Christ.",
      tagFr: "Médiathèque Pastorale",
      tagEn: "Video Library"
    },
    {
      titleFr: "Livres Clés & Publications Chrétiennes",
      titleEn: "Key Books & Spiritual Publications",
      descFr: "Ouvrages théologiques, manuels de prière et de délivrance, guides de croissance spirituelle et publications d'édification rédigés par la direction de l'église. Ces écrits fournissent des repères bibliques solides face aux défis contemporains de la vie chrétienne.",
      descEn: "Theological volumes, prayer and deliverance manuals, spiritual growth guides, and Christian discipleship literature authored by pastoral leadership to provide solid biblical compasses for contemporary Christian life.",
      tagFr: "Littérature Chrétienne",
      tagEn: "Books & Literature"
    },
    {
      titleFr: "Conférences, Séminaires & Agenda d'Événements",
      titleEn: "Conferences, Seminars & Events Schedule",
      descFr: "Calendrier officiel des grands rendez-vous annuels : séminaires de formation des serviteurs et ouvriers du Seigneur, retraites spirituelles de jeûne et prière, conventions internationales et ateliers thématiques pour l'affermissement des familles.",
      descEn: "Official calendar of key ministry gatherings: leadership training seminars for church workers, fasting and prayer spiritual retreats, international conventions, and family discipleship workshops.",
      tagFr: "Calendrier Ministériel",
      tagEn: "Events Schedule"
    }
  ];

  return (
    <div className="space-y-16 py-8 pb-24 text-slate-800 bg-white">
      
      {/* 1. Header Banner (Clean, Minimal, Pure White) */}
      <section className="bg-white py-12 lg:py-16 text-center space-y-3">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs uppercase font-semibold text-slate-500 tracking-wider">
            {language === 'fr'
              ? 'Ressources Spirituelles & Médias'
              : 'Spiritual Resources & Media'}
          </p>
          <h1 className="font-cinzel text-3xl sm:text-5xl font-bold text-[#1C295E]">
            {language === 'fr' ? 'Suivez-Nous' : 'Follow Us'}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {language === 'fr'
              ? "Accédez aux prédications, enseignements bibliques, livres clés, cultes en direct et conférences de l'association 'La Gloire de Dieu'."
              : "Access sermons, biblical teachings, key books, live services, and ministry conferences from the 'La Gloire de Dieu' association."}
          </p>
        </div>
      </section>

      {/* 2. Editorial Introduction (Clean, Simple, No Icons) */}
      <section className="bg-white max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="text-center space-y-3">
          <h2 className="font-cinzel text-2xl sm:text-3xl font-bold text-[#1C295E]">
            {language === 'fr' ? 'Espace Multimédia & Diffusion' : 'Multimedia & Media Channels'}
          </h2>
          <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-3xl mx-auto">
            {language === 'fr'
              ? "Notre mission s'étend au-delà des sanctuaires physiques. À travers nos canaux de diffusion, nous mettons la Parole vivante de Dieu et la louange chrétienne à la portée de chaque âme, chaque foyer et chaque communauté à travers le monde."
              : "Our divine commission extends beyond physical church walls. Through our media channels, we bring God’s living Word, solid discipleship, and prayer to every heart, home, and community across the globe."}
          </p>
          <p className="text-sm text-slate-500 leading-relaxed max-w-2xl mx-auto italic">
            {language === 'fr'
              ? "Les prochains directs, vidéos d'enseignements, ouvrages pastoraux et programmes de conférences sont continuellement mis à jour par le secrétariat pastoral."
              : "Upcoming live broadcasts, video sermons, pastoral literature, and conference programs are updated continuously by the ministry coordination team."}
          </p>
        </div>
      </section>

      {/* 3. Media Sections in Clean, Dignified Blocks (NO Icons) */}
      <section className="bg-white max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-10">
          {editorialSections.map((item, idx) => (
            <div key={idx} className="space-y-2 border-b border-slate-100 pb-8 last:border-b-0">
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <h3 className="font-cinzel text-xl sm:text-2xl font-bold text-[#1C295E]">
                  {item.titleFr ? (language === 'fr' ? item.titleFr : item.titleEn) : ''}
                </h3>
                <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">
                  {language === 'fr' ? item.tagFr : item.tagEn}
                </span>
              </div>
              <p className="text-base text-slate-700 leading-relaxed pt-1">
                {language === 'fr' ? item.descFr : item.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Display published media items if any exist */}
      {mediaList && mediaList.length > 0 && (
        <section className="bg-white max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="font-cinzel text-2xl font-bold text-[#1C295E] text-center">
            {language === 'fr' ? 'Publications Récemment Partagées' : 'Recently Published Resources'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {mediaList.map((item) => {
              const title = language === 'fr' ? item.titleFr : item.titleEn;
              const desc = language === 'fr' ? item.descriptionFr : item.descriptionEn;
              const isLocalVideo = Boolean(item.videoUrl && (item.videoUrl.startsWith('blob:') || item.videoUrl.startsWith('data:video')));

              return (
                <div key={item.id} className="p-5 rounded-xl bg-white border border-slate-200 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {item.categoryTag}
                      </span>
                      {item.date && (
                        <span className="text-[11px] text-slate-400">
                          {item.date}
                        </span>
                      )}
                    </div>
                    <h3 className="font-cinzel text-lg font-bold text-[#1C295E]">
                      {title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {desc}
                    </p>
                    {item.speakerOrAuthor && (
                      <p className="text-xs text-slate-500 font-medium">
                        {item.speakerOrAuthor}
                      </p>
                    )}

                    {isLocalVideo && item.videoUrl && (
                      <div className="pt-2">
                        <video
                          src={item.videoUrl}
                          controls
                          className="w-full rounded-lg bg-slate-900 max-h-52"
                        />
                      </div>
                    )}
                  </div>

                  {(item.videoUrl || item.downloadUrl) && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {item.videoUrl && !isLocalVideo && (
                        <a
                          href={item.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-translucent-hero px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center"
                        >
                          {language === 'fr' ? 'Regarder / Ouvrir le lien' : 'Watch / Open Link'}
                        </a>
                      )}
                      {item.downloadUrl && (
                        <a
                          href={item.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={item.fileName || `${title.replace(/\s+/g, '_')}.pdf`}
                          className="px-4 py-2 rounded-full text-xs font-semibold bg-[#1C295E] text-white hover:bg-[#152048] transition-colors inline-flex items-center justify-center"
                        >
                          {language === 'fr' ? 'Télécharger / Ouvrir le PDF' : 'Download / Open PDF'}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. Centered Translucent Navigation Buttons */}
      <section className="bg-white max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-4">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => setActivePage('home')}
            className="btn-translucent-hero px-8 py-3 rounded-full text-sm font-semibold cursor-pointer inline-flex items-center justify-center"
          >
            {language === 'fr' ? 'Retour à l’Accueil' : 'Return to Home'}
          </button>
          <button
            onClick={() => setActivePage('who-we-are')}
            className="btn-translucent-hero px-8 py-3 rounded-full text-sm font-semibold cursor-pointer inline-flex items-center justify-center"
          >
            {language === 'fr' ? 'Qui Sommes-Nous' : 'Who We Are'}
          </button>
          <button
            onClick={() => setActivePage('donate')}
            className="btn-translucent-hero px-8 py-3 rounded-full text-sm font-semibold cursor-pointer inline-flex items-center justify-center"
          >
            {language === 'fr' ? 'Faire un Don' : 'Make a Donation'}
          </button>
          <button
            onClick={() => setActivePage('contact')}
            className="btn-translucent-hero px-8 py-3 rounded-full text-sm font-semibold cursor-pointer inline-flex items-center justify-center"
          >
            {language === 'fr' ? 'Nous Contacter' : 'Contact Us'}
          </button>
        </div>
      </section>

    </div>
  );
};
