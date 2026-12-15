import 'dotenv/config';
import express, { Request, Response } from 'express';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminSessionSecret = process.env.ADMIN_SESSION_SECRET;
  const isAdminAuthConfigured = Boolean(
    adminPassword &&
    adminSessionSecret &&
    Buffer.byteLength(adminSessionSecret, 'utf8') >= 32
  );
  const adminCookieName = 'lgd_admin_session';
  const adminSessionDurationSeconds = 8 * 60 * 60;

  app.use(express.json());

  const setAdminCookie = (res: Response, value: string, maxAge: number) => {
    const secure = isProd ? '; Secure' : '';
    res.setHeader(
      'Set-Cookie',
      `${adminCookieName}=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`
    );
  };

  const createAdminSession = (secret: string) => {
    const expiresAt = Date.now() + adminSessionDurationSeconds * 1000;
    const payload = String(expiresAt);
    const signature = createHmac('sha256', secret)
      .update(payload)
      .digest('hex');
    return `${payload}.${signature}`;
  };

  const hasValidAdminSession = (req: Request) => {
    if (!adminSessionSecret) return false;
    const cookieHeader = req.headers.cookie || '';
    const cookie = cookieHeader
      .split(';')
      .map(value => value.trim())
      .find(value => value.startsWith(`${adminCookieName}=`));
    const token = cookie?.slice(adminCookieName.length + 1);
    const match = token?.match(/^(\d+)\.([a-f0-9]{64})$/);
    if (!match) return false;

    const [, expiresAt, signature] = match;
    if (Number(expiresAt) <= Date.now()) return false;

    const expectedSignature = createHmac('sha256', adminSessionSecret)
      .update(expiresAt)
      .digest('hex');
    return timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(expectedSignature, 'hex'));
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

  app.post('/api/admin/login', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isAdminAuthConfigured || !adminPassword || !adminSessionSecret) {
      res.status(503).json({ message: 'Admin authentication is not configured.' });
      return;
    }

    const password = req.body?.password;
    if (typeof password !== 'string') {
      res.status(400).json({ message: 'A password is required.' });
      return;
    }

    const submittedHash = createHash('sha256').update(password).digest();
    const configuredHash = createHash('sha256').update(adminPassword).digest();
    if (!timingSafeEqual(submittedHash, configuredHash)) {
      res.status(401).json({ message: 'Invalid credentials.' });
      return;
    }

    setAdminCookie(res, createAdminSession(adminSessionSecret), adminSessionDurationSeconds);
    res.json({ authenticated: true });
  });

  app.get('/api/admin/session', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isAdminAuthConfigured) {
      res.status(503).json({ message: 'Admin authentication is not configured.' });
      return;
    }

    if (!hasValidAdminSession(req)) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true });
  });

  app.post('/api/admin/logout', (_req: Request, res: Response) => {
    setAdminCookie(res, '', 0);
    res.status(204).end();
  });

  app.get('/api/campaigns', (_req: Request, res: Response) => {
    res.json(campaigns);
  });

  app.post('/api/campaigns', (req: Request, res: Response) => {
    const newCamp = { id: 'camp-' + Date.now(), currentAmount: 0, donorsCount: 0, ...req.body };
    campaigns.unshift(newCamp);
    res.status(201).json(newCamp);
  });

  app.get('/api/donations', (_req: Request, res: Response) => {
    res.json(donations);
  });

  app.post('/api/donations', (req: Request, res: Response) => {
    const donation = {
      id: 'don-' + Date.now(),
      receiptNumber: `LGD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      status: 'completed',
      ...req.body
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

  app.get('/api/members', (_req: Request, res: Response) => {
    res.json(members);
  });

  app.post('/api/members', (req: Request, res: Response) => {
    const tierCode = (req.body.membershipType || 'REG').substring(0, 3).toUpperCase();
    const newMember = {
      id: 'mem-' + Date.now(),
      membershipNumber: `LGD-${tierCode}-${Math.floor(100 + Math.random() * 900)}`,
      joinedDate: new Date().toISOString().split('T')[0],
      status: 'active',
      ...req.body
    };
    members.unshift(newMember);
    res.status(201).json(newMember);
  });

  app.get('/api/prayers', (_req: Request, res: Response) => {
    res.json(prayers);
  });

  app.post('/api/prayers', (req: Request, res: Response) => {
    const newPrayer = {
      id: 'pr-' + Date.now(),
      prayedCount: 1,
      isAnswered: false,
      date: 'À l\'instant',
      ...req.body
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
