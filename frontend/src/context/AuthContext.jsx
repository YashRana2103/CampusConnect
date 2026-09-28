import { createContext, useEffect, useState } from 'react';
import * as authApi from '../api/auth';
import { getAccessToken } from '../api/client';
import { getMyProfile } from '../api/profile';

const AuthContext = createContext(null);
export { AuthContext };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function bootstrap() {
      if (!getAccessToken()) {
        setIsLoading(false);
        return;
      }
      try {
        setUser(await getMyProfile());
      } catch {
        // Access token invalid and refresh failed (client.js already tried) --
        // treat as logged out rather than surfacing an error at startup.
      } finally {
        setIsLoading(false);
      }
    }
    bootstrap();
  }, []);

  async function login(credentials) {
    await authApi.login(credentials);
    setUser(await getMyProfile());
  }

  async function register(payload) {
    await authApi.register(payload);
  }

  function logout() {
    authApi.logout();
    setUser(null);
  }

  async function refreshProfile() {
    setUser(await getMyProfile());
  }

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, isLoading, login, register, logout, refreshProfile, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}
