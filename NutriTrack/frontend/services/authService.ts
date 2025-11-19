// Hardcoded authentication for testing (remove when implementing database)

interface HardcodedUser {
  email: string;
  password: string;
  name: string;
  plan: 'free' | 'pro' | 'premium';
}

// Hardcoded users for testing
const HARDCODED_USERS: HardcodedUser[] = [
  {
    email: 'test@nutritrack.com',
    password: 'password123',
    name: 'Test User',
    plan: 'free',
  },
  {
    email: 'demo@nutritrack.com',
    password: 'demo123',
    name: 'Demo User',
    plan: 'pro',
  },
  {
    email: 'admin@nutritrack.com',
    password: 'admin123',
    name: 'Admin User',
    plan: 'premium',
  },
];

export interface AuthResult {
  success: boolean;
  message?: string;
  user?: {
    email: string;
    name: string;
    plan: 'free' | 'pro' | 'premium';
  };
}

export const authService = {
  // Login with hardcoded validation
  login(email: string, password: string): AuthResult {
    const user = HARDCODED_USERS.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!user) {
      return {
        success: false,
        message: 'Invalid email or password. Try: test@nutritrack.com / password123',
      };
    }

    return {
      success: true,
      user: {
        email: user.email,
        name: user.name,
        plan: user.plan,
      },
    };
  },

  // Signup - accept any credentials and create a "session"
  signup(email: string, password: string, name: string, plan: 'free' | 'pro' | 'premium'): AuthResult {
    // Check if email already exists
    const existingUser = HARDCODED_USERS.find(
      u => u.email.toLowerCase() === email.toLowerCase()
    );

    if (existingUser) {
      return {
        success: false,
        message: 'An account with this email already exists. Please login instead.',
      };
    }

    // Accept any new signup
    return {
      success: true,
      user: {
        email,
        name,
        plan,
      },
    };
  },

  // Get hardcoded users (for testing)
  getHardcodedUsers() {
    return HARDCODED_USERS;
  },
};

