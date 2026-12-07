const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const signToken = (admin) => {
  return jwt.sign(
    { id: admin._id, role: admin.role, username: admin.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
};

const formatAdminResponse = (admin) => ({
  id: admin._id,
  username: admin.username,
  email: admin.email,
  fullName: admin.fullName,
  role: admin.role,
  depotName: admin.depotName,
  phone: admin.phone,
  lastLogin: admin.lastLogin,
});

// POST /api/auth/register
const registerUser = async (req, res, next) => {
  try {
    const { fullName, username, email, password, role, depotName, phone } = req.body;

    const normalizedUsername = username.trim().toLowerCase();
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await Admin.findOne({
      $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this username or email already exists.',
      });
    }

    const allowedRoles = ['super_admin', 'depot_manager', 'maintenance_officer', 'user'];
    const assignedRole = allowedRoles.includes(role) ? role : 'depot_manager';

    const newUser = await Admin.create({
      fullName: fullName.trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      password,
      role: assignedRole,
      depotName: depotName?.trim() || 'Polepalli Rural Sub-Depot (APSRTC)',
      phone: phone?.trim() || '',
      isActive: true,
      lastLogin: new Date(),
    });

    const token = signToken(newUser);

    return res.status(201).json({
      success: true,
      message: 'Account created and signed in successfully.',
      token,
      admin: formatAdminResponse(newUser),
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/auth/login
const loginAdmin = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username/Email and password are required.',
      });
    }

    const normalized = identifier.trim().toLowerCase();
    const admin = await Admin.findOne({
      $or: [{ username: normalized }, { email: normalized }],
    }).select('+password');

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials or inactive staff account.',
      });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.',
      });
    }

    admin.lastLogin = new Date();
    await admin.save();

    const token = signToken(admin);

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      admin: formatAdminResponse(admin),
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/auth/demo-login
const demoLogin = async (req, res, next) => {
  try {
    const admin = await Admin.findOne({ isActive: true }).sort({ createdAt: 1 });
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'No active demonstration account found.',
      });
    }

    admin.lastLogin = new Date();
    await admin.save();

    const token = signToken(admin);

    return res.json({
      success: true,
      message: `Signed in with demonstration access (${admin.username}).`,
      token,
      admin: formatAdminResponse(admin),
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  return res.json({
    success: true,
    admin: req.admin,
  });
};

// PUT /api/auth/settings
const updateSettings = async (req, res, next) => {
  try {
    const { fullName, phone, depotName, currentPassword, newPassword } = req.body;
    const admin = await Admin.findById(req.admin._id).select('+password');

    if (!admin) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }

    if (fullName) admin.fullName = fullName.trim();
    if (phone !== undefined) admin.phone = phone.trim();
    if (depotName) admin.depotName = depotName.trim();

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Current password is required to set a new password.',
        });
      }
      const isValid = await admin.comparePassword(currentPassword);
      if (!isValid) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect.',
        });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters.',
        });
      }
      admin.password = newPassword;
    }

    await admin.save();

    return res.json({
      success: true,
      message: 'Account settings updated successfully.',
      admin: formatAdminResponse(admin),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { registerUser, loginAdmin, demoLogin, getMe, updateSettings };
