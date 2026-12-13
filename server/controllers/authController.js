import {
  User,
  StudentProfile,
  CompanyProfile,
  AlumniProfile,
} from '../models/index.js';
import generateToken from '../utils/generateToken.js';

const PROFILE_MODELS = {
  student: StudentProfile,
  company: CompanyProfile,
  alumni: AlumniProfile,
};

/**
 * Loads the role-specific profile document linked to a User ID.
 */
const loadProfileByRole = async (userId, role) => {
  const ProfileModel = PROFILE_MODELS[role];
  if (!ProfileModel) return null;
  return ProfileModel.findOne({ user: userId });
};

/**
 * Builds and validates role-specific profile payload before creating a User
 * so invalid submissions never leave behind an orphaned User record.
 */
const buildRoleProfileData = (role, body) => {
  if (role === 'student') {
    const { collegeName, degree, graduationYear } = body;
    if (!collegeName?.trim() || !degree?.trim()) {
      return { error: 'College name and degree are required for students.' };
    }
    return {
      data: {
        collegeName: collegeName.trim(),
        degree: degree.trim(),
        graduationYear: Number(graduationYear) || new Date().getFullYear(),
      },
    };
  }

  if (role === 'company') {
    const { companyName, industry, companySize, website, location } = body;
    if (!companyName?.trim() || !website?.trim()) {
      return { error: 'Company name and website are required for companies.' };
    }
    return {
      data: {
        companyName: companyName.trim(),
        industry: industry?.trim() || 'Software / IT',
        companySize: companySize || '51-200',
        website: website.trim(),
        location: location?.trim() || '',
      },
    };
  }

  if (role === 'alumni') {
    const collegeName = body.collegeName || body.alumniCollege;
    const graduationYear = body.graduationYear || body.alumniGradYear;
    const { currentCompany, designation } = body;

    if (!collegeName?.trim() || !currentCompany?.trim() || !designation?.trim()) {
      return {
        error: 'College name, current company, and designation are required for alumni.',
      };
    }
    return {
      data: {
        collegeName: collegeName.trim(),
        graduationYear: Number(graduationYear) || new Date().getFullYear() - 2,
        currentCompany: currentCompany.trim(),
        designation: designation.trim(),
      },
    };
  }

  return { error: 'Role must be student, company, or alumni.' };
};

/**
 * Shapes safe user fields to return in API responses (never includes password).
 */
const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  createdAt: user.createdAt,
});

/**
 * @desc    Register a new Student, Company, or Alumni account
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name?.trim() || !email?.trim() || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, password, and role are required.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    if (!PROFILE_MODELS[role]) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Allowed roles: student, company, alumni.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const { data: profileData, error: profileError } = buildRoleProfileData(role, req.body);
    if (profileError) {
      return res.status(400).json({
        success: false,
        message: profileError,
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role,
    });

    let profile;
    try {
      const ProfileModel = PROFILE_MODELS[role];
      profile = await ProfileModel.create({
        user: user._id,
        ...profileData,
      });
    } catch (profileCreateErr) {
      // Roll back the User record so we do not leave an account without a profile
      await User.deleteOne({ _id: user._id });
      throw profileCreateErr;
    }

    const token = generateToken(user._id, user.role);

    return res.status(201).json({
      success: true,
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully.`,
      token,
      user: formatUserResponse(user),
      profile,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstError = Object.values(error.errors)[0]?.message || 'Validation failed.';
      return res.status(400).json({ success: false, message: firstError });
    }
    console.error('Register error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while registering user.',
    });
  }
};

/**
 * @desc    Authenticate user & issue JWT token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is deactivated. Please contact support.',
      });
    }

    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `This email is registered as '${user.role}', not '${role}'. Please select the ${user.role} tab.`,
      });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const profile = await loadProfileByRole(user._id, user.role);
    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: formatUserResponse(user),
      profile,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while logging in.',
    });
  }
};

/**
 * @desc    Get currently logged-in user and their role profile
 * @route   GET /api/auth/me
 * @access  Private (requires valid JWT)
 */
export const getCurrentUser = async (req, res) => {
  try {
    const profile = await loadProfileByRole(req.user._id, req.user.role);

    return res.status(200).json({
      success: true,
      user: req.user,
      profile,
    });
  } catch (error) {
    console.error('Get current user error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load current user profile.',
    });
  }
};

