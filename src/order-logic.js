// To change the cutoff, edit minutes after midnight here (13 * 60 = 1:00 PM).
// Also update this rejection message, the cutoff labels in app.js and index.html,
// and the before/at/after test times in test/order-logic.test.js.
export const CUTOFF_MINUTES = 13 * 60;
export const DAILY_CAPACITY = 250;
export const SERVICE_TIME_ZONE = 'Asia/Kolkata';

export function serviceClockParts(date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: SERVICE_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(date);
  return Object.fromEntries(parts.filter(part => part.type === 'hour' || part.type === 'minute').map(part => [part.type, Number(part.value)]));
}
// n
export function serviceDayKey(date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SERVICE_TIME_ZONE,
    year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(date);
}

export function isBeforeCutoff(date) {
  const { hour, minute } = serviceClockParts(date);
  return hour * 60 + minute < CUTOFF_MINUTES;
}

export function totalBoxes(orders) {
  return orders.reduce((total, order) => total + order.veg + order.nonVeg + (order.jain ?? 0), 0);
}

export function replaceDayOrders(allOrders, day, dayOrders) {
  return [...allOrders.filter(order => order.day !== day), ...dayOrders];
}

export function acceptOrder(order, now = new Date(), existingOrders = []) {
  // Keep every acceptance rule in this gate so UI changes cannot bypass them.
  // Keep the time in this rejection message synchronized with CUTOFF_MINUTES above.
  if (!isBeforeCutoff(now)) return { ok: false, message: 'Today’s ordering window closed at 1:00 PM. Please contact the manager for help.' }; // time
  if (!order.office?.trim()) return { ok: false, message: 'Enter your office name.' };
  if (!['Kitchen A', 'Kitchen B'].includes(order.kitchen)) return { ok: false, message: 'Choose a kitchen.' };
  const jain = order.jain ?? 0;
  if (!Number.isInteger(order.veg) || !Number.isInteger(order.nonVeg) || !Number.isInteger(jain) || order.veg < 0 || order.nonVeg < 0 || jain < 0 || order.veg + order.nonVeg + jain < 1) {
    return { ok: false, message: 'Enter a whole-box quantity. At least one box is required.' };
  }
  const remaining = Math.max(0, DAILY_CAPACITY - totalBoxes(existingOrders));
  const requested = order.veg + order.nonVeg + jain;
  if (requested > remaining) {
    if (remaining === 0) return { ok: false, message: 'Today’s 250-box capacity is full. We can’t take more orders today.' };
    return { ok: false, message: `Only ${remaining} ${remaining === 1 ? 'box' : 'boxes'} remain in today’s 250-box capacity. Reduce the order and try again.` };
  }
  return { ok: true, order: { ...order, office: order.office.trim(), jain } };
}

export function kitchenTotals(orders) {
  // Change the grouping or meal categories here if kitchen reporting changes.
  return orders.reduce((totals, order) => {
    const kitchen = order.kitchen;
    totals[kitchen] ??= { veg: 0, nonVeg: 0, jain: 0 };
    totals[kitchen].veg += order.veg;
    totals[kitchen].nonVeg += order.nonVeg;
    totals[kitchen].jain += order.jain ?? 0;
    return totals;
  }, {});
}

export function formatQuantity(value) { return String(value).padStart(2, '0'); }
