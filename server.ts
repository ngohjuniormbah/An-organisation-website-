import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  ADMIN_SESSION_DURATION_SECONDS,
  createAdminSessionToken,
  getAdminAuthConfig,
  getAdminSessionToken,
  isAdminSessionTokenValid,
  serializeAdminSessionCookie,
  verifyAdminPassword
} from './src/server/adminAuth';
import { getPublicSiteOrigin } from './src/server/siteOrigin';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    const connectSources = isProd ? "'self'" : "'self' ws: wss:";
    res.setHeader(
      'Content-Security-Policy',
      `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src ${connectSources}; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (isProd) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    }
    next();
  });
  app.use(express.json({ limit: '32kb' }));

  const requireAdmin = (req: Request, res: Response, next: express.NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    const config = getAdminAuthConfig();
    if (!config) {
      res.status(503).json({ message: 'Admin authentication is not configured.' });
      return;
    }
    if (!isAdminSessionTokenValid(getAdminSessionToken(req.headers.cookie), config.secret)) {
      res.status(401).json({ message: 'Authentication required.' });
      return;
    }
    next();
  };

  // In-memory persistent storage for server routes
  let campaigns = [
    {
      id: 'camp-1',
      titleFr: "Secours Alimentaire & Abri pour Chrétiens Déplacés",
      titleEn: "Emergency Food & Shelter for Displaced Christians",
      descriptionFr: "Fourniture de kits alimentaires d'urgence, tentes résistantes et eau potable pour plus de 800 familles chrétiennes déplacées dans les zones de crise.",
      descriptionEn: "Emergency food rations, weather-resistant tents, and safe drinking water for 800+ displaced Christian families in crisis corridors.",
      category: 'urgent',
      targetAmount: 50000,
      currentAmount: 38750,
      donorsCount: 412,
      urgent: true,
      location: "Sahel & RDC"
    },
    {
      id: 'camp-2',
      titleFr: "Distribution de Bibles & Littérature dans les Villages Isolés",
      titleEn: "Bible Distribution & Literature in Remote Villages",
      descriptionFr: "Impression et acheminement de 15 000 Bibles complètes en langues locales, et kits d'études bibliques pour les jeunes assemblées pionnières.",
      descriptionEn: "Printing and distribution of 15,000 full Bibles in indigenous languages and study materials for pioneer village congregations.",
      category: 'bibles',
      targetAmount: 25000,
      currentAmount: 19800,
      donorsCount: 230,
      urgent: false,
      location: "Afrique de l'Ouest & Madagascar"
    },
    {
      id: 'camp-3',
      titleFr: "Construction de Chapelles Communautaires & Puits d'Eau",
      titleEn: "Community Chapels & Freshwater Boreholes Construction",
      descriptionFr: "Financement de la construction de 6 chapelles avec toitures durables et forage solaire d'eau potable ouvert gratuitement à toute la communauté villageoise.",
      descriptionEn: "Building 6 sturdy brick chapels equipped with solar freshwater wells accessible free of charge to all nearby villagers.",
      category: 'church-building',
      targetAmount: 80000,
      currentAmount: 52400,
      donorsCount: 318,
      urgent: false,
      location: "Bénin, Togo, Tchad"
    },
    {
      id: 'camp-4',
      titleFr: "Bourses Scolaires & Soutien aux Orphelins Chrétiens",
      titleEn: "School Scholarships & Care for Christian Orphans",
      descriptionFr: "Prise en charge intégrale des frais de scolarité, cantine, uniformes et suivi médical pour 250 enfants orphelins pris en charge par nos églises partenaires.",
      descriptionEn: "Full sponsorship covering school fees, warm daily meals, school supplies, and pediatric care for 250 orphans under partner church care.",
      category: 'education',
      targetAmount: 35000,
      currentAmount: 28900,
      donorsCount: 195,
      urgent: true,
      location: "Cameroun & Haïti"
    }
  ];

  let donations: any[] = [];
  let members: any[] = [];
  let prayers: any[] = [];

  // REST API Routes
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', server: 'Node.js Express TypeScript', church: 'La Gloire de Dieu' });
  });

  app.get('/robots.txt', (req: Request, res: Response) => {
    const origin = getPublicSiteOrigin(
      req.get('x-forwarded-host') || req.get('host'),
      req.get('x-forwarded-proto')
    );
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.type('text/plain').send(`User-agent: *
Allow: /
Disallow: /api/
Sitemap: ${origin}/sitemap.xml
`);
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const origin = getPublicSiteOrigin(
      req.get('x-forwarded-host') || req.get('host'),
      req.get('x-forwarded-proto')
    );
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${origin}/</loc>
  </url>
</urlset>
`);
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const config = getAdminAuthConfig();
    if (!config) {
      res.status(503).json({ message: 'Admin authentication is not configured.' });
      return;
    }

    const password = req.body?.password;
    if (typeof password !== 'string' || password.length > 1024) {
      res.status(400).json({ message: 'A password of at most 1,024 characters is required.' });
      return;
    }

    if (!verifyAdminPassword(password, config.password)) {
      res.status(401).json({ message: 'Invalid credentials.' });
      return;
    }

    res.setHeader(
      'Set-Cookie',
      serializeAdminSessionCookie(
        createAdminSessionToken(config.secret),
        ADMIN_SESSION_DURATION_SECONDS,
        isProd
      )
    );
    res.json({ authenticated: true });
  });

  app.get('/api/admin/session', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const config = getAdminAuthConfig();
    if (!config) {
      res.status(503).json({ message: 'Admin authentication is not configured.' });
      return;
    }

    if (!isAdminSessionTokenValid(getAdminSessionToken(req.headers.cookie), config.secret)) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true });
  });

  app.post('/api/admin/logout', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Set-Cookie', serializeAdminSessionCookie('', 0, isProd));
    res.status(204).end();
  });

  app.get('/api/campaigns', (_req: Request, res: Response) => {
    res.json(campaigns);
  });

  app.post('/api/campaigns', requireAdmin, (req: Request, res: Response) => {
    const newCamp = { ...req.body, id: 'camp-' + Date.now(), currentAmount: 0, donorsCount: 0 };
    campaigns.unshift(newCamp);
    res.status(201).json(newCamp);
  });

  app.get('/api/donations', requireAdmin, (_req: Request, res: Response) => {
    res.json(donations);
  });

  app.post('/api/donations', (req: Request, res: Response) => {
    const donation = {
      ...req.body,
      id: 'don-' + Date.now(),
      receiptNumber: `LGD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      status: 'completed'
    };
    donations.unshift(donation);

    // Update campaign balance
    const camp = campaigns.find(c => c.id === donation.campaignId);
    if (camp) {
      camp.currentAmount += Number(donation.amount);
      camp.donorsCount += 1;
    }

    res.status(201).json(donation);
  });

  app.get('/api/members', requireAdmin, (_req: Request, res: Response) => {
    res.json(members);
  });

  app.post('/api/members', (req: Request, res: Response) => {
    const membershipType =
      typeof req.body?.membershipType === 'string' ? req.body.membershipType : 'REG';
    const tierCode = membershipType.slice(0, 3).toUpperCase();
    const newMember = {
      ...req.body,
      id: 'mem-' + Date.now(),
      membershipNumber: `LGD-${tierCode}-${Math.floor(100 + Math.random() * 900)}`,
      joinedDate: new Date().toISOString().split('T')[0],
      status: 'active'
    };
    members.unshift(newMember);
    res.status(201).json(newMember);
  });

  app.get('/api/prayers', requireAdmin, (_req: Request, res: Response) => {
    res.json(prayers);
  });

  app.post('/api/prayers', (req: Request, res: Response) => {
    const newPrayer = {
      ...req.body,
      id: 'pr-' + Date.now(),
      prayedCount: 1,
      isAnswered: false,
      date: 'À l\'instant'
    };
    prayers.unshift(newPrayer);
    res.status(201).json(newPrayer);
  });

  // Mount Vite development middlewares or static files in production
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Node.js Server] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
