const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const User = require('../models/User');
const redis = require('../utils/redisClient');

const ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY || '15m';
const REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY || '7d';

function signAccessToken(user) {
  const payload = {
    sub: user._id.toString(),
    role: user.role,
  };
  const key = process.env.JWT_ACCESS_PRIVATE_KEY || process.env.JWT_ACCESS_SECRET;
  const algorithm = process.env.JWT_ACCESS_PRIVATE_KEY ? 'RS256' : 'HS256';
  return jwt.sign(payload, key, { expiresIn: ACCESS_EXPIRY, algorithm });
}

function signRefreshToken(user, jti) {
  const payload = {
    sub: user._id.toString(),
    role: user.role,
    jti,
  };
  const key = process.env.JWT_REFRESH_PRIVATE_KEY || process.env.JWT_REFRESH_SECRET;
  const algorithm = process.env.JWT_REFRESH_PRIVATE_KEY ? 'RS256' : 'HS256';
  return jwt.sign(payload, key, { expiresIn: REFRESH_EXPIRY, algorithm });
}

async function storeRefreshToken(userId, jti) {
  const key = `rt:${userId}:${jti}`;
  const ttlSeconds = 7 * 24 * 60 * 60;
  await redis.set(key, 'valid', 'EX', ttlSeconds);
  return key;
}

async function revokeRefreshToken(userId, jti) {
  const key = `rt:${userId}:${jti}`;
  await redis.del(key);
}

function setRefreshCookie(res, token) {
  res.cookie('jid', token, {
    httpOnly: true,
    secure: process.env.SECURE_COOKIES === 'true',
    sameSite: 'lax',
    path: '/api/auth',
  });
}

function clearRefreshCookie(res) {
  res.clearCookie('jid', {
    httpOnly: true,
    secure: process.env.SECURE_COOKIES === 'true',
    sameSite: 'lax',
    path: '/api/auth',
  });
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'Email already in use' });
    }

    const hash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hash,
    });

    return res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const jti = uuidv4();
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user, jti);

    await storeRefreshToken(user._id.toString(), jti);
    setRefreshCookie(res, refreshToken);

    return res.json({
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const token = req.cookies?.jid;
    if (!token) {
      return res.status(401).json({ error: 'No refresh token' });
    }

    let decoded;
    try {
      const key =
        process.env.JWT_REFRESH_PUBLIC_KEY || process.env.JWT_REFRESH_SECRET;
      decoded = jwt.verify(token, key);
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    const key = `rt:${decoded.sub}:${decoded.jti}`;
    const status = await redis.get(key);
    if (status !== 'valid') {
      return res.status(401).json({ error: 'Refresh token revoked' });
    }

    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'User not found or inactive' });
    }

    await revokeRefreshToken(decoded.sub, decoded.jti);

    const newJti = uuidv4();
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user, newJti);
    await storeRefreshToken(decoded.sub, newJti);

    setRefreshCookie(res, refreshToken);

    return res.json({
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    const token = req.cookies?.jid;
    if (token) {
      try {
        const key =
          process.env.JWT_REFRESH_PUBLIC_KEY || process.env.JWT_REFRESH_SECRET;
        const decoded = jwt.verify(token, key);
        await revokeRefreshToken(decoded.sub, decoded.jti);
      } catch {
        // ignore
      }
    }

    clearRefreshCookie(res);
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}

async function me(req, res) {
  const user = await User.findById(req.user.id).select('name email role isActive');
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  });
}

async function listUsers(req, res, next) {
  try {
    const users = await User.find({})
      .select('name email role isActive createdAt')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    res.json(users);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
  listUsers,
};

