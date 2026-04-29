import axios from 'axios';
import { Platform } from 'react-native';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://aaa2a8ffe.na105.preview.abacusai.app';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
  transformRequest: [
    (data, headers) => {
      if (data && typeof data === 'object' && !(data instanceof FormData)) {
        return JSON.stringify(data);
      }
      return data;
    },
  ],
});

let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message = error?.response?.data?.message ?? error?.message ?? 'Network error';
    return Promise.reject(new Error(Array.isArray(message) ? message.join(', ') : message));
  },
);

// Auth
export const signup = (email: string, password: string, name: string) =>
  api.post('/api/signup', { email, password, name });

export const login = (email: string, password: string) =>
  api.post('/api/auth/login', { email, password });

export const getMe = () => api.get('/api/auth/me');

// Kid Profiles
export const createKidProfile = (name: string, age: number, avatar: string) =>
  api.post('/api/kid-profiles', { name, age, avatar });

export const getKidProfiles = () => api.get('/api/kid-profiles');

export const updateKidProfile = (id: string, data: { name?: string; age?: number; avatar?: string }) =>
  api.patch(`/api/kid-profiles/${id}`, data);

// Chat
export const sendChat = (kidProfileId: string, message: string, options?: { webSearch?: boolean; language?: string }) =>
  api.post('/api/chat', { kidProfileId, message, webSearch: options?.webSearch ?? false, language: options?.language ?? 'en' });

export const getChatHistory = (kidProfileId: string, conversationId?: string, limit = 50, offset = 0) => {
  const params: Record<string, string | number> = { limit, offset };
  if (conversationId) params.conversationId = conversationId;
  return api.get(`/api/chat/history/${kidProfileId}`, { params });
};

// Stories
export const generateStory = (kidProfileId: string, topic: string, language?: string) =>
  api.post('/api/stories/generate', { kidProfileId, topic, language: language ?? 'en' });

export const getStories = (kidProfileId: string, limit = 20, offset = 0) =>
  api.get(`/api/stories/${kidProfileId}`, { params: { limit, offset } });

// Sessions
export const sendHeartbeat = (kidProfileId: string) =>
  api.post('/api/sessions/heartbeat', { kidProfileId });

export const getSessionUsage = (kidProfileId: string, date?: string) => {
  const params: Record<string, string> = {};
  if (date) params.date = date;
  return api.get(`/api/sessions/usage/${kidProfileId}`, { params });
};

// Parent
export const verifyPin = (pin: string) =>
  api.post('/api/parent/verify-pin', { pin });

export const getParentSettings = () => api.get('/api/parent/settings');

export const updateParentSettings = (data: { dailyLimitMinutes?: number; pin?: string; timeLimitEnabled?: boolean }) =>
  api.patch('/api/parent/settings', data);

export const getRecentTopics = (kidProfileId: string, limit = 20) =>
  api.get(`/api/parent/recent-topics/${kidProfileId}`, { params: { limit } });

export default api;
