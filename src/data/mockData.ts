import { Campaign, MemberRecord, MediaItem, PrayerRequest, SiteSettings, ReviewRecord } from '../types';

export const INITIAL_CAMPAIGNS: Campaign[] = [];

export const INITIAL_MEMBERS: MemberRecord[] = [];

export const INITIAL_MEDIA: MediaItem[] = [];

export const INITIAL_PRAYERS: PrayerRequest[] = [];

export const INITIAL_REVIEWS: ReviewRecord[] = [];

export const INITIAL_SETTINGS: SiteSettings = {
  churchName: "Église & Association La Gloire de Dieu",
  motto: "Foi • Succès • Bonheur • Destinée — Tout pour Sa Gloire",
  address: "12 Avenue de la Grâce Céleste",
  cityCountry: "75019 Paris, France",
  phone: "+33 1 89 20 45 00",
  email: "contact@eglise-lagloire.org",
  prayerLine: "+33 1 89 20 45 01",
  bankName: "Banque Postale / BRED Solidarité",
  iban: "FR76 3000 4012 3456 7890 1234 567",
  bicSwift: "BPSTFR75XXX",
  orangeMoneyNumber: "+225 07 00 12 34 56",
  mtnMoneyNumber: "+229 97 12 34 56",
  waveNumber: "+221 77 12 34 56",
  paypalEmail: "dons@eglise-lagloire.org",
  announcementFr: "",
  announcementEn: ""
};
