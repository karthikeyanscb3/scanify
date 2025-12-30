
import { User } from '../types';

const AUTH_KEY = 'scanmaster_auth_v2';

export const loginWithGoogle = async (): Promise<User> => {
  await new Promise(r => setTimeout(r, 1200));
  const user: User = {
    id: 'g-1',
    name: 'Alex Johnson',
    email: 'alex@gmail.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex'
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  return user;
};

export const loginWithPhone = async (phone: string): Promise<User> => {
  await new Promise(r => setTimeout(r, 1200));
  const user: User = {
    id: 'p-1',
    name: 'User ' + phone.slice(-4),
    phone: phone,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Phone'
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  return user;
};

export const logoutUser = () => {
  localStorage.removeItem(AUTH_KEY);
  window.location.href = '#/';
};

export const getCurrentUser = (): User | null => {
  const saved = localStorage.getItem(AUTH_KEY);
  return saved ? JSON.parse(saved) : null;
};
