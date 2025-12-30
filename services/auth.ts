
import { User } from '../types';

const AUTH_KEY = 'scanmaster_auth_user';

export const loginWithGoogle = async (): Promise<User> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  const mockUser: User = {
    id: 'google-123',
    name: 'Alex Johnson',
    email: 'alex.j@gmail.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex'
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(mockUser));
  return mockUser;
};

export const loginWithPhone = async (phone: string): Promise<User> => {
  // Simulate API delay for OTP verification
  await new Promise(resolve => setTimeout(resolve, 1500));
  const mockUser: User = {
    id: `phone-${Date.now()}`,
    name: `User ${phone.slice(-4)}`,
    phone: phone,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${phone}`
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(mockUser));
  return mockUser;
};

export const logoutUser = () => {
  localStorage.removeItem(AUTH_KEY);
  window.location.href = '/';
};

export const getCurrentUser = (): User | null => {
  const saved = localStorage.getItem(AUTH_KEY);
  return saved ? JSON.parse(saved) : null;
};
