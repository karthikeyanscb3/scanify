
import { differenceInDays, parseISO } from 'date-fns';
import { getStoredHistory } from '../../backend/mockDb';

export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  return false;
};

export const checkAndNotifyExpiries = async () => {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;

  const history = getStoredHistory();
  const now = new Date();
  
  const nearingExpiry = history.filter(item => {
    if (!item.product) return false;
    const expiryDate = parseISO(item.product.expiryDate);
    const daysLeft = differenceInDays(expiryDate, now);
    return daysLeft >= 0 && daysLeft <= 30;
  });

  if (nearingExpiry.length > 0) {
    const mostCritical = nearingExpiry.sort((a, b) => {
      const dateA = parseISO(a.product!.expiryDate).getTime();
      const dateB = parseISO(b.product!.expiryDate).getTime();
      return dateA - dateB;
    })[0];

    const daysLeft = differenceInDays(parseISO(mostCritical.product!.expiryDate), now);
    
    new Notification('Expiry Alert!', {
      body: `${mostCritical.product!.name} is expiring in ${daysLeft} days!`,
    });
  }
};
