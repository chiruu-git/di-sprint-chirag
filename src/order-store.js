import { replaceDayOrders, serviceDayKey } from './order-logic.js';

// Change the key only when migrating saved browser orders to a new format.
export const STORAGE_KEY = 'annapoorna-orders-v1';

export function getStoredOrders() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getTodayOrders(now = new Date()) {
  // The kitchen and office pages both use this filter for the Mysuru service day.
  const dayKey = serviceDayKey(now);
  return getStoredOrders().filter(order => order.day === dayKey);
}

export function saveTodayOrders(orders, now = new Date()) {
  // This demo stores data in the current browser; replace this module with an API for shared devices.
  const dayKey = serviceDayKey(now);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(replaceDayOrders(getStoredOrders(), dayKey, orders)));
}
