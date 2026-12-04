import multer from 'multer';
import path from 'path';
import fs from 'fs';

const createStorage = (folder) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.resolve('uploads', folder);
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, unique);
    },
  });

const imageFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|gif/;
  const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimeOk = allowed.test(file.mimetype);
  if (extOk && mimeOk) return cb(null, true);
  cb(new Error('Only image files are allowed'));
};

export const uploadTo = (folder, maxMb = 10) =>
  multer({
    storage: createStorage(folder),
    limits: { fileSize: maxMb * 1024 * 1024 },
    fileFilter: imageFilter,
  });

export const uploadRegistrationFiles = () =>
  multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => {
        const folder = file.fieldname === 'receipt' ? 'receipts' : 'signatures';
        const dir = path.resolve('uploads', folder);
        fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
      },
      filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        cb(null, unique);
      },
    }),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const allowed = file.fieldname === 'receipt' ? /jpeg|jpg|png|webp|gif|pdf/ : /jpeg|jpg|png|webp|gif/;
      const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
      const mimeOk = allowed.test(file.mimetype);
      if (extOk && mimeOk) return cb(null, true);
      cb(new Error(file.fieldname === 'receipt' ? 'Receipt must be an image or PDF' : 'Only image files are allowed'));
    },
  }).fields([
    { name: 'photo', maxCount: 1 },
    { name: 'receipt', maxCount: 1 },
  ]);
