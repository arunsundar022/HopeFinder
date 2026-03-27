import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as profileApi from '../services/profileApi';
import { useAuth } from './AuthContext';

const ProfileContext = createContext(null);

export function ProfileProvider({ children }) {
  const { user, accessToken } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (!accessToken) return;
    try {
      const data = await profileApi.getProfile();
      setProfile(data);
      return data;
    } catch (err) {
      setProfile(null);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (!user || !accessToken) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchProfile();
  }, [user, accessToken, fetchProfile]);

  const updateProfile = async (body) => {
    const data = await profileApi.updateProfile(body);
    setProfile(data);
    return data;
  };

  const updateWeights = async (weights) => {
    const data = await profileApi.updateWeights(weights);
    setProfile(data);
    return data;
  };

  const refreshProfile = fetchProfile;

  return (
    <ProfileContext.Provider value={{
      profile,
      loading,
      updateProfile,
      updateWeights,
      refreshProfile,
    }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used within ProfileProvider');
  return ctx;
}
