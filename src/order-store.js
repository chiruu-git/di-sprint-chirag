import { replaceDayOrders, serviceDayKey } from './order-logic.js';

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
  const dayKey = serviceDayKey(now);
  return getStoredOrders().filter(order => order.day === dayKey);
}

export function saveTodayOrders(orders, now = new Date()) {
  const dayKey = serviceDayKey(now);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(replaceDayOrders(getStoredOrders(), dayKey, orders)));
}
