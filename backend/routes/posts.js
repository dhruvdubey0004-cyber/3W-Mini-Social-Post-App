const express = require('express');
const { body, validationResult } = require('express-validator');
const Post = require('../models/Post');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

const cleanText = (str) => (typeof str === 'string' ? str.replace(/<[^>]*>?/gm, '').trim() : '');

// get all posts
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const posts = await Post.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean();
    const totalPosts = await Post.countDocuments();
    const totalPages = Math.ceil(totalPosts / limit) || 1;

    res.json({
      success: true,
      posts,
      pagination: { currentPage: page, totalPages, totalPosts, hasMore: page < totalPages },
    });
  } catch (err) {
    next(err);
  }
});

// create post
router.post('/', protect, upload.single('image'), async (req, res, next) => {
  try {
    const text = cleanText(req.body.text || '');
    const imageUrl = cleanText(req.body.imageUrl || '');

    let image = '';
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    } else if (imageUrl) {
      if (!/^https?:\/\/.+/i.test(imageUrl)) {
        return res.status(400).json({ success: false, message: 'Image URL must start with http:// or https://' });
      }
      image = imageUrl;
    }

    if (!text && !image) {
      return res.status(400).json({ success: false, message: 'Add some text or an image.' });
    }

    const post = await Post.create({
      userId: req.user._id,
      username: req.user.username,
      text,
      image,
    });

    res.status(201).json({ success: true, post });
  } catch (err) {
    next(err);
  }
});

// like handle
router.post('/:id/like', protect, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const idx = post.likes.findIndex((l) => l.userId.toString() === req.user._id.toString());
    if (idx > -1) {
      post.likes.splice(idx, 1);
    } else {
      post.likes.push({ userId: req.user._id, username: req.user.username });
    }

    await post.save();
    res.json({ success: true, post });
  } catch (err) {
    next(err);
  }
});

// add comment
router.post(
  '/:id/comment',
  protect,
  [body('text').trim().notEmpty().withMessage('Comment cannot be empty').isLength({ max: 500 })],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const text = cleanText(req.body.text);
      if (!text) {
        return res.status(400).json({ success: false, message: 'Comment cannot be empty.' });
      }

      const post = await Post.findById(req.params.id);
      if (!post) {
        return res.status(404).json({ success: false, message: 'Post not found.' });
      }

      post.comments.push({ userId: req.user._id, username: req.user.username, text });
      await post.save();

      res.status(201).json({ success: true, post });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
