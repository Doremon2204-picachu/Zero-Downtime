const express = require('express');
const multer = require('multer');
const { query } = require('../db/pool');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB max
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new Error('Only PNG, JPEG, WEBP, and GIF images are allowed'));
    }
    return cb(null, true);
  },
});

// POST /api/users/avatar
router.post(
  '/avatar',
  authenticateToken,
  upload.single('avatar'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Please select an image file' });
      }

      const dataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;

      const updated = await query(
        `UPDATE users
         SET avatar_url = $1
         WHERE id = $2
         RETURNING id, name, email, avatar_url, created_at`,
        [dataUrl, req.user.id]
      );

      if (updated.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.status(200).json({ user: updated.rows[0] });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
