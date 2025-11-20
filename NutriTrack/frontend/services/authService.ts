import { supabase } from '../lib/supabase';

export interface AuthResult {
  success: boolean;
  message?: string;
  user?: {
    id: string;
    email: string;
    name: string;
    plan: 'free' | 'pro' | 'premium';
  };
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  subscription_plan: 'free' | 'pro' | 'premium';
}

export const authService = {
  // Sign up with Supabase
  async signUp(email: string, password: string, name: string, plan: 'free' | 'pro' | 'premium'): Promise<AuthResult> {
    try {
      // Sign up user with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            subscription_plan: plan,
          },
        },
      });

      if (authError) {
        return {
          success: false,
          message: authError.message || 'Failed to create account',
        };
      }

      if (!authData.user) {
        return {
          success: false,
          message: 'Failed to create account',
        };
      }

      return {
        success: true,
        user: {
          id: authData.user.id,
          email: authData.user.email || email,
          name: name,
          plan: plan,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'An error occurred during signup',
      };
    }
  },

  // Sign in with Supabase
  async signIn(email: string, password: string): Promise<AuthResult> {
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        return {
          success: false,
          message: authError.message || 'Invalid email or password',
        };
      }

      if (!authData.user) {
        return {
          success: false,
          message: 'Login failed',
        };
      }

      // Get user profile
      const profile = await this.getProfile(authData.user.id);

      return {
        success: true,
        user: {
          id: authData.user.id,
          email: authData.user.email || email,
          name: profile?.full_name || 'User',
          plan: (profile?.subscription_plan as 'free' | 'pro' | 'premium') || 'free',
        },
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'An error occurred during login',
      };
    }
  },

  // Get user profile from profiles table
  async getProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        return null;
      }

      return data as UserProfile;
    } catch (error) {
      console.error('Error getting profile:', error);
      return null;
    }
  },

  // Get current session
  async getSession() {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
  },

  // Get current user
  async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  // Sign out
  async signOut(): Promise<void> {
    await supabase.auth.signOut();
  },

  // Listen to auth state changes
  onAuthStateChange(callback: (user: any) => void) {
    return supabase.auth.onAuthStateChange((_event, session) => {
      callback(session?.user || null);
    });
  },
};

