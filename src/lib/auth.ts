import { supabase } from './supabase';
import { config } from './config';

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials extends LoginCredentials {
  name?: string;
}

/**
 * Sign in with email and password
 */
export async function signIn(credentials: LoginCredentials) {
  if (!config.supabase.isConfigured) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

/**
 * Sign up with email and password
 */
export async function signUp(credentials: SignupCredentials) {
  if (!config.supabase.isConfigured) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }

  const { data, error } = await supabase.auth.signUp({
    email: credentials.email,
    password: credentials.password,
    options: {
      emailRedirectTo: undefined, // Não redirecionar para confirmação
      data: {
        name: credentials.name || '',
      },
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

/**
 * Sign out current user
 */
export async function signOut() {
  if (!config.supabase.isConfigured) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }

  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Get current authenticated user
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  if (!config.supabase.isConfigured) {
    return null;
  }

  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    // Get profile data
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return {
      id: user.id,
      email: user.email || '',
      name: profile?.name || '',
    };
  } catch (error) {
    // If Supabase is not configured, return null
    console.warn('Error getting current user:', error);
    return null;
  }
}

/**
 * Update user profile
 */
export async function updateUserProfile(updates: { name?: string }) {
  if (!config.supabase.isConfigured) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('No user logged in');
  }

  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id);

  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Reset password
 */
export async function resetPassword(email: string) {
  if (!config.supabase.isConfigured) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });

  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Update password
 */
export async function updatePassword(newPassword: string) {
  if (!config.supabase.isConfigured) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    throw new Error(error.message);
  }
}
