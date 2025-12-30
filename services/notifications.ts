
import { differenceInDays, parseISO } from 'date-fns';
import { getHistory } from './mockDatabase';

export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    console.warn('This browser does not support desktop notification');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

export const checkAndNotifyExpiries = async () => {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return;
  }

  const history = getHistory();
  const now = new Date();
  
  // Find products expiring within the next 30 days
  const nearingExpiry = history.filter(item => {
    if (!item.product) return false;
    const expiryDate = parseISO(item.product.expiryDate);
    const daysLeft = differenceInDays(expiryDate, now);
    
    // Notify if between 0 and 30 days left
    return daysLeft >= 0 && daysLeft <= 30;
  });

  if (nearingExpiry.length > 0) {
    // Only notify for the most critical one to avoid spamming
    const mostCritical = nearingExpiry.sort((a, b) => {
      const dateA = parseISO(a.product!.expiryDate).getTime();
      const dateB = parseISO(b.product!.expiryDate).getTime();
      return dateA - dateB;
    })[0];

    const daysLeft = differenceInDays(parseISO(mostCritical.product!.expiryDate), now);
    
    new Notification('Expiry Alert!', {
      body: `${mostCritical.product!.name} (${mostCritical.product!.brand}) is expiring in ${daysLeft} days!`,
      icon: '/favicon.ico' // Default icon fallback
    });
  }
};
