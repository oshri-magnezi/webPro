const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('./User');

const googleClient = new OAuth2Client();

// ---------- helpers ----------

function signToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// Emails listed in ADMIN_EMAILS (comma separated) become admins automatically.
// This replaces the old hard-coded "ariel@gmail.com" check in the browser.
function isAdminEmail(email) {
  return (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(String(email).toLowerCase());
}

function authResponse(res, status, user) {
  res.status(status).json({ token: signToken(user), user: user.toPublic() });
}

async function uniqueUsername(base) {
  const clean = (base || 'user').replace(/\s+/g, '').slice(0, 20) || 'user';
  let name = clean;
  let i = 1;
  while (await User.exists({ username: name })) {
    name = `${clean}${i++}`;
  }
  return name;
}

// ---------- auth ----------

// POST /api/users  (sign up with email + password)
exports.createUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    if (await User.exists({ email: email.toLowerCase() })) {
      return res.status(409).json({ message: 'Email is already registered' });
    }
    if (await User.exists({ username })) {
      return res.status(409).json({ message: 'Username is already taken' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      email,
      password: hashed,
      authProvider: 'local',
      isAdmin: isAdminEmail(email),
    });

    authResponse(res, 201, user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// POST /api/users/sign-in
exports.signIn = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (!user.password) {
      return res.status(400).json({ message: 'This account was created with Google. Use "Sign in with Google".' });
    }

    // Users created by the old version of the app have a plain-text password.
    // Accept it once and immediately replace it with a bcrypt hash.
    const isHashed = user.password.startsWith('$2');
    const ok = isHashed ? await bcrypt.compare(password, user.password) : password === user.password;
    if (!ok) {
      return res.status(401).json({ message: 'Incorrect password' });
    }
    if (!isHashed) {
      user.password = await bcrypt.hash(password, 10);
      await user.save();
    }

    if (isAdminEmail(user.email) && !user.isAdmin) {
      user.isAdmin = true;
      await user.save();
    }

    authResponse(res, 200, user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/users/google  { credential }
// The client gets a Google ID token (credential) from the Google button,
// we verify it with Google and then sign in / sign up the user.
exports.googleAuth = async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ message: 'Missing Google credential' });
    }
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({ message: 'GOOGLE_CLIENT_ID is not configured on the server' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const { sub: googleId, email, email_verified, name, picture } = ticket.getPayload();

    if (!email_verified) {
      return res.status(401).json({ message: 'Google email is not verified' });
    }

    let user = await User.findOne({ $or: [{ googleId }, { email: email.toLowerCase() }] });
    let status = 200;

    if (!user) {
      // First time -> sign up
      user = await User.create({
        username: await uniqueUsername(name || email.split('@')[0]),
        email,
        googleId,
        avatar: picture,
        authProvider: 'google',
        isAdmin: isAdminEmail(email),
      });
      status = 201;
    } else {
      // Existing user -> link Google account if needed
      let changed = false;
      if (!user.googleId) { user.googleId = googleId; changed = true; }
      if (!user.avatar && picture) { user.avatar = picture; changed = true; }
      if (isAdminEmail(user.email) && !user.isAdmin) { user.isAdmin = true; changed = true; }
      if (changed) await user.save();
    }

    authResponse(res, status, user);
  } catch (error) {
    res.status(401).json({ message: 'Google sign in failed: ' + error.message });
  }
};

// GET /api/users/me
exports.getMe = async (req, res) => {
  res.status(200).json({ user: req.user.toPublic() });
};

// ---------- admin CRUD ----------

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json(users.map((u) => u.toPublic()));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json(user.toPublic());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { username, email, isAdmin } = req.body; // never allow raw password updates here
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { username, email, isAdmin },
      { new: true, runValidators: true }
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json(user.toPublic());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
