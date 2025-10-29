/**
 * Configuration and environment variable helpers
 */

/**
 * Safely get environment variable
 */
export function getEnvVar(key: string, defaultValue: string = ''): string {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      return import.meta.env[key] || defaultValue;
    }
    return defaultValue;
  } catch (error) {
    return defaultValue;
  }
}

/**
 * Check if Supabase is configured
 */
export function isSupabaseConfigured(): boolean {
  const url = getEnvVar('VITE_SUPABASE_URL');
  const key = getEnvVar('VITE_SUPABASE_ANON_KEY');
  
  return !!(
    url && 
    key && 
    url !== 'https://placeholder.supabase.co' && 
    key !== 'placeholder-key'
  );
}

/**
 * Get app configuration
 */
export const config = {
  supabase: {
    url: getEnvVar('VITE_SUPABASE_URL', 'https://placeholder.supabase.co'),
    anonKey: getEnvVar('VITE_SUPABASE_ANON_KEY', 'placeholder-key'),
    isConfigured: isSupabaseConfigured(),
  },
  app: {
    name: 'FinGlass',
    version: '1.0.0',
  },
};
