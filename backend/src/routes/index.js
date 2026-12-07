import { Router } from 'express';
import authRoutes from './auth.routes.js';
import registrationRoutes from './registration.routes.js';
import portalRoutes from './portal.routes.js';
import portfolioRoutes from './portfolio.routes.js';
import newsRoutes from './news.routes.js';
import certificateRoutes from './certificate.routes.js';
import contactRoutes from './contact.routes.js';
import teamRoutes from './team.routes.js';
import testimonialRoutes from './testimonial.routes.js';
import paymentRoutes from './payment.routes.js';
import courseRoutes from './course.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import adminRoutes from './admin.routes.js';
import statsRoutes from './stats.routes.js';
import paymentAccountRoutes from './paymentAccount.routes.js';
import settingsRoutes from './settings.routes.js';
import announcementRoutes from './announcement.routes.js';

const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok', service: 'Dream Production API' }));

router.use('/auth', authRoutes);
router.use('/registrations', registrationRoutes);
router.use('/portal', portalRoutes);
router.use('/portfolio', portfolioRoutes);
router.use('/news', newsRoutes);
router.use('/certificates', certificateRoutes);
router.use('/contact', contactRoutes);
router.use('/team', teamRoutes);
router.use('/testimonials', testimonialRoutes);
router.use('/payments', paymentRoutes);
router.use('/courses', courseRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/admin', adminRoutes);
router.use('/stats', statsRoutes);
router.use('/payment-accounts', paymentAccountRoutes);
router.use('/settings', settingsRoutes);
router.use('/announcements', announcementRoutes);

export default router;
