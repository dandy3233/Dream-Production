import { recordActivity } from '../services/activityLog.service.js';

const MODULE_MAP = [
  ['/api/registrations', 'Registrations'],
  ['/api/payments', 'Payments'],
  ['/api/certificates', 'Certificates'],
  ['/api/news', 'News'],
  ['/api/announcements', 'Announcements'],
  ['/api/portfolio', 'Portfolio'],
  ['/api/team', 'Team'],
  ['/api/stats', 'Stats'],
  ['/api/testimonials', 'Testimonials'],
  ['/api/admin/users', 'Users & Staff'],
  ['/api/courses', 'Courses'],
  ['/api/payment-accounts', 'Settings'],
  ['/api/settings', 'Settings'],
  ['/api/contact', 'Contact Messages'],
];

function resolveModule(urlPath) {
  const match = MODULE_MAP.find(([prefix]) => urlPath.startsWith(prefix));
  return match ? match[1] : 'Admin';
}

function resolveAction(method, urlPath, body = {}) {
  if (urlPath.includes('/reset-password')) return 'RESET_PASSWORD';
  if (urlPath.includes('/toggle')) return 'TOGGLE_STATUS';
  if (urlPath.includes('/import')) return 'IMPORT';
  if (urlPath.startsWith('/api/registrations') && body?.approvalStatus === 'APPROVED') return 'APPROVE';
  if (urlPath.startsWith('/api/registrations') && body?.approvalStatus === 'REJECTED') return 'REJECT';
  if (urlPath.startsWith('/api/payments') && urlPath.endsWith('/review') && body?.status === 'APPROVED') return 'APPROVE';
  if (urlPath.startsWith('/api/payments') && urlPath.endsWith('/review') && body?.status === 'REJECTED') return 'REJECT';
  if (urlPath.startsWith('/api/certificates') && body?.status === 'VALID') return 'APPROVE';
  if (method === 'POST') return 'CREATE';
  if (method === 'DELETE') return 'DELETE';
  return 'UPDATE';
}

function buildDescription(action, module, body = {}, resData = {}, urlPath = '') {
  const data = resData && typeof resData === 'object' ? resData : {};
  const label =
    body?.studentName ||
    data?.studentName ||
    body?.fullName ||
    data?.fullName ||
    body?.title ||
    data?.title ||
    body?.name ||
    data?.name ||
    body?.label ||
    data?.label ||
    body?.email ||
    data?.email ||
    '';
  const refNo =
    body?.registrationNo ||
    data?.registrationNo ||
    body?.certificateNo ||
    data?.certificateNo ||
    '';

  const quoted = label ? ` "${String(label).slice(0, 60)}"` : '';
  const refPart = refNo ? ` (${refNo})` : '';

  if (module === 'Registrations') {
    if (body?.approvalStatus === 'APPROVED') {
      return `Approved student registration${quoted}${refPart}${
        body?.resetStudentPassword ? ' & reset portal password' : ''
      }`;
    }
    if (body?.approvalStatus === 'REJECTED') {
      return `Rejected student registration${quoted}${refPart}`;
    }
    if (body?.paymentStatus) {
      return `Updated registration payment status to ${body.paymentStatus}${quoted}${refPart}`;
    }
    if (action === 'DELETE') return `Deleted student registration${quoted}${refPart}`;
    if (action === 'CREATE') return `Created student registration${quoted}${refPart}`;
    return `Updated student registration${quoted}${refPart}`;
  }

  if (module === 'Payments') {
    const amount = body?.amount ?? data?.amount;
    const method = body?.method ?? data?.method;
    const amountText = amount ? `${amount} ETB` : '';
    const methodText = method ? ` via ${method}` : '';
    if (urlPath.endsWith('/review')) {
      return `${body?.status === 'APPROVED' ? 'Approved' : 'Rejected'} payment ${amountText}${methodText}`.trim();
    }
    if (action === 'CREATE') return `Recorded payment ${amountText}${methodText}`.trim();
    if (action === 'DELETE') return 'Deleted payment record';
    return `Updated payment record ${amountText}${methodText}`.trim();
  }

  if (module === 'Certificates') {
    if (action === 'IMPORT') {
      const count = data?.importedCount ?? '';
      return `Imported ${count ? `${count} ` : ''}student certificates from Excel (XLSX)`;
    }
    if (body?.status === 'VALID') return `Approved / validated certificate${quoted}${refPart}`;
    if (body?.status === 'REVOKED') return `Revoked certificate${quoted}${refPart}`;
    if (action === 'CREATE') return `Issued certificate${quoted}${refPart}`;
    if (action === 'DELETE') return `Deleted certificate${quoted}${refPart}`;
    const batch = body?.batchName || data?.batchName;
    return `Updated certificate${quoted}${refPart}${batch ? ` (Batch: ${batch})` : ''}`;
  }

  if (module === 'Users & Staff') {
    if (action === 'RESET_PASSWORD') return `Reset password for user${quoted}`;
    if (action === 'TOGGLE_STATUS') {
      const nextState = data?.isActive === false ? 'Suspended' : data?.isActive === true ? 'Activated' : 'Toggled status for';
      return `${nextState} user${quoted}`;
    }
    if (body?.status === 'SUSPENDED') return `Suspended user${quoted}`;
    if (body?.status === 'ACTIVE') return `Activated user${quoted}`;
    if (action === 'CREATE') return `Created ${body?.role || data?.role || 'STAFF'} account${quoted}`;
    if (action === 'DELETE') return `Deleted user account${quoted}`;
    return `Updated user account${quoted}`;
  }

  if (module === 'Contact Messages') {
    if (urlPath.endsWith('/read')) return 'Marked contact message as read';
    if (action === 'DELETE') return 'Deleted contact message';
  }

  if (module === 'Settings') {
    if (urlPath.includes('/socials')) return 'Updated social media links';
    if (action === 'TOGGLE_STATUS') return 'Toggled payment account visibility';
    if (action === 'CREATE') return `Added payment account${quoted}`;
    if (action === 'DELETE') return 'Deleted payment account';
    return `Updated settings${quoted}`;
  }

  const verbMap = {
    CREATE: 'Created',
    UPDATE: 'Updated',
    DELETE: 'Deleted',
    IMPORT: 'Imported',
    APPROVE: 'Approved',
    REJECT: 'Rejected',
    RESET_PASSWORD: 'Reset password for',
    TOGGLE_STATUS: 'Toggled status in',
  };
  const verb = verbMap[action] || action;
  return `${verb} ${module}${quoted}${refPart}`.trim();
}

export function activityLogger(req, res, next) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return next();
  }

  const originalJson = res.json.bind(res);
  res.json = (payload) => {
    if (payload && typeof payload === 'object' && payload.data !== undefined) {
      res.locals.responseData = payload.data;
    }
    return originalJson(payload);
  };

  res.on('finish', () => {
    if (res.statusCode >= 400) return;
    if (!req.user || !['ADMIN', 'STAFF'].includes(req.user.role)) return;

    const cleanPath = (req.originalUrl || req.url || '').split('?')[0];
    if (cleanPath.startsWith('/api/admin/activity-logs')) return;

    const module = resolveModule(cleanPath);
    const action = resolveAction(req.method, cleanPath, req.body);
    const description = buildDescription(
      action,
      module,
      req.body,
      res.locals.responseData,
      cleanPath
    );
    const ipAddress =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.ip ||
      req.socket?.remoteAddress ||
      null;

    recordActivity({
      userId: req.user.id,
      userName: req.user.fullName || req.user.email,
      userEmail: req.user.email,
      userRole: req.user.role,
      action,
      module,
      method: req.method,
      path: cleanPath,
      description,
      statusCode: res.statusCode,
      ipAddress,
    });
  });

  next();
}
