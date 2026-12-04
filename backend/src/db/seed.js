import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

async function seed() {
  const adminPassword = await bcrypt.hash('Admin@1234', 10);
  const staffPassword = await bcrypt.hash('Staff@1234', 10);
  const studentPassword = await bcrypt.hash('Student@1234', 10);

  await pool.query(
    `INSERT INTO users (full_name, email, phone, password_hash, role)
     VALUES
       ('Dream Admin', 'admin@dreamproduction.com', '+251911000001', $1, 'ADMIN'),
       ('Registrar Staff', 'staff@dreamproduction.com', '+251911000002', $2, 'STAFF')
     ON CONFLICT (email) DO NOTHING`,
    [adminPassword, staffPassword]
  );

  const studentRes = await pool.query(
    `INSERT INTO users (full_name, email, phone, password_hash, role)
     VALUES ('Abebe Kebede', 'student@dreamproduction.com', '+251911000003', $1, 'STUDENT')
     ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
     RETURNING id`,
    [studentPassword]
  );
  const studentId = studentRes.rows[0].id;

  const cinemaRes = await pool.query(
    `INSERT INTO courses (title, slug, category, description, duration, fee, shifts)
     VALUES (
       'Cinematography & Film Production',
       'cinematography-masterclass',
       'CINEMATOGRAPHY',
       'Hands-on training in camera operation, lighting, directing, and post-production.',
       '6 Months',
       18000,
       ARRAY['Morning', 'Afternoon', 'Weekend']
     )
     ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title
     RETURNING id`
  );
  const cinemaCourseId = cinemaRes.rows[0].id;

  await pool.query(
    `INSERT INTO courses (title, slug, category, description, duration, fee, shifts)
     VALUES (
       'Professional Photography',
       'photography-fundamentals',
       'PHOTOGRAPHY',
       'Master studio lighting, portrait, commercial, and documentary photography.',
       '4 Months',
       12000,
       ARRAY['Morning', 'Afternoon', 'Evening', 'Weekend']
     )
     ON CONFLICT (slug) DO NOTHING`
  );

  const regRes = await pool.query(
    `INSERT INTO registrations (
       registration_no, user_id, course_id, shift, full_name, gender, dob,
       phone, email, address, city, education_level, emergency_name,
       emergency_relation, emergency_phone, declaration_accepted, signed_at,
       payment_status, approval_status
     )
     VALUES (
       'DP-2026-0001', $1, $2, 'Morning', 'Abebe Kebede', 'Male', '2001-05-14',
       '+251911000003', 'student@dreamproduction.com', 'Bole Subcity, Woreda 03',
       'Addis Ababa', 'BSc Graduate', 'Kebede Tadesse', 'Father', '+251911000099',
       TRUE, NOW(), 'PARTIAL', 'APPROVED'
     )
     ON CONFLICT (registration_no) DO NOTHING
     RETURNING id`,
    [studentId, cinemaCourseId]
  );

  if (regRes.rows[0]) {
    await pool.query(
      `INSERT INTO certificates (certificate_no, student_name, course_title, grade, registration_id)
       VALUES ('DP-CERT-2026-001', 'Abebe Kebede', 'Cinematography & Film Production', 'Distinction', $1)
       ON CONFLICT (certificate_no) DO NOTHING`,
      [regRes.rows[0].id]
    );
  }

  console.log('Seed completed successfully.');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
  })
  .finally(() => pool.end());
