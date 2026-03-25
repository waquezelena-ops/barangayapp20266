// This file is deprecated. All data is now handled via Supabase cloud.
export const initDb = async () => {
  console.log('Local SQLite initialization skipped. Using Supabase.');
};

export const dumpProfiles = () => {
  console.log('dumpProfiles is disabled. Synchronizing with Supabase...');
};

export const db = {
  // Mocking the db object to prevent crashes in any legacy code
  getFirstAsync: async () => null,
  runAsync: async () => {},
  execAsync: async () => {},
};
