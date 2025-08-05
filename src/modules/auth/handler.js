const Boom = require('@hapi/boom');
const userModel = require('./model');

/**
 * Register new user
 */
const register = async (request, h) => {
  try {
    const { name, email, password } = request.payload;
    
    // Check if user already exists
    const existingUser = await userModel.findByEmail(email);
    if (existingUser) {
      throw Boom.conflict('Email already registered');
    }
    
    // Create new user
    const user = await userModel.create({ name, email, password });
    
    // Generate token
    const token = userModel.generateToken(user);
    
    return h.response({
      message: 'User registered successfully',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email
        },
        token
      }
    }).code(201);
    
  } catch (error) {
    if (error.isBoom) throw error;
    throw Boom.internal('Registration failed');
  }
};

/**
 * Login user
 */
const login = async (request, h) => {
  try {
    const { email, password } = request.payload;
    
    // Find user by email
    const user = await userModel.findByEmail(email);
    if (!user) {
      throw Boom.unauthorized('Invalid email or password');
    }
    
    // Verify password
    const isValid = await userModel.verifyPassword(password, user.password);
    if (!isValid) {
      throw Boom.unauthorized('Invalid email or password');
    }
    
    // Generate token
    const token = userModel.generateToken(user);
    
    return {
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email
        },
        token
      }
    };
    
  } catch (error) {
    if (error.isBoom) throw error;
    throw Boom.internal('Login failed');
  }
};

/**
 * Get current user profile
 */
const getProfile = async (request, h) => {
  try {
    const userId = request.auth.credentials.id;
    const user = await userModel.findById(userId);
    
    if (!user) {
      throw Boom.notFound('User not found');
    }
    
    return {
      message: 'Profile retrieved successfully',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at
      }
    };
    
  } catch (error) {
    if (error.isBoom) throw error;
    throw Boom.internal('Failed to get profile');
  }
};

/**
 * Update user profile
 */
const updateProfile = async (request, h) => {
  try {
    const userId = request.auth.credentials.id;
    const { name, email } = request.payload;
    
    // Check if email already exists (for other users)
    if (email) {
      const existingUser = await userModel.findByEmail(email);
      if (existingUser && existingUser.id !== userId) {
        throw Boom.conflict('Email already registered');
      }
    }
    
    const updatedUser = await userModel.updateById(userId, { name, email });
    
    if (!updatedUser) {
      throw Boom.notFound('User not found');
    }
    
    return {
      message: 'Profile updated successfully',
      data: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email
      }
    };
    
  } catch (error) {
    if (error.isBoom) throw error;
    throw Boom.internal('Failed to update profile');
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile
};
