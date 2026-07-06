import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { signToken, requireAuth } from '../middleware/auth';
import { registerSchema, loginSchema } from '../utils/validate';
import { HttpError } from '../middleware/error';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) throw new HttpError(409, 'An account with this email already exists');
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await User.create({
      email: data.email,
      passwordHash,
      displayName: data.displayName,
      acceptedTermsAt: new Date(),
    });
    const token = signToken({ id: user._id.toString(), role: user.role });
    res.status(201).json({
      token,
      user: { id: user._id, email: user.email, displayName: user.displayName, role: user.role },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email.toLowerCase() });
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
      throw new HttpError(401, 'Invalid email or password');
    }
    const token = signToken({ id: user._id.toString(), role: user.role });
    res.json({
      token,
      user: { id: user._id, email: user.email, displayName: user.displayName, role: user.role },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user!.id).select('email displayName role');
    if (!user) throw new HttpError(404, 'User not found');
    res.json({
      user: { id: user._id, email: user.email, displayName: user.displayName, role: user.role },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
