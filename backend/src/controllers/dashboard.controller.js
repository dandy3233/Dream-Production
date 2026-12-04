import { query } from '../config/db.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const [countsRes, revenueRes, recentRes] = await Promise.all([
      query(`
        SELECT
          COUNT(*)::int AS "totalRegistrations",
          COUNT(*) FILTER (WHERE approval_status = 'PENDING')::int AS "pendingCount",
          COUNT(*) FILTER (WHERE approval_status = 'APPROVED')::int AS "approvedCount",
          COUNT(*) FILTER (WHERE payment_status = 'UNPAID')::int AS "unpaidCount"
        FROM registrations
      `),
      query(`SELECT COALESCE(SUM(amount), 0)::float AS "totalRevenue" FROM payments`),
      query(`
        SELECT r.id, r.registration_no AS "registrationNo", r.full_name AS "fullName",
               r.shift, r.approval_status AS "approvalStatus", r.payment_status AS "paymentStatus",
               r.created_at AS "createdAt",
               json_build_object('id', c.id, 'title', c.title) AS course
        FROM registrations r
        LEFT JOIN courses c ON r.course_id = c.id
        ORDER BY r.created_at DESC
        LIMIT 5
      `),
    ]);

    return sendSuccess(res, {
      ...countsRes.rows[0],
      totalRevenue: revenueRes.rows[0]?.totalRevenue || 0,
      recentRegistrations: recentRes.rows,
    });
  } catch (err) {
    next(err);
  }
};
