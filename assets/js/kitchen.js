import { formatQuantity, kitchenTotals, DAILY_CAPACITY, serviceDayKey, totalBoxes } from '../../src/order-logic.js';
import { getTodayOrders, saveTodayOrders } from '../../src/order-store.js';

const dateLabel = document.querySelector('#today-label');
const countLabel = document.querySelector('#order-count');
const kitchenGrid = document.querySelector('#kitchen-grid');
const orderList = document.querySelector('#order-list');
const capacitySummary = document.querySelector('#capacity-summary');
const capacityFill = document.querySelector('#capacity-fill');
const capacityNote = document.querySelector('#capacity-note');
const sampleButton = document.querySelector('#sample-data');
const resetButton = document.querySelector('#reset-today');
const today = new Date();

dateLabel.textContent = today.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function render() {
  // Kitchen totals, capacity display, and the office roll-up are assembled here.
  const orders = getTodayOrders();
  const boxes = totalBoxes(orders);
  const remaining = Math.max(0, DAILY_CAPACITY - boxes);
  const totals = kitchenTotals(orders);
  countLabel.textContent = `${orders.length} ${orders.length === 1 ? 'office' : 'offices'} · ${boxes} ${boxes === 1 ? 'box' : 'boxes'}`;
  capacitySummary.textContent = `${boxes} / ${DAILY_CAPACITY} boxes`;
  capacityFill.style.width = `${Math.min(100, boxes / DAILY_CAPACITY * 100)}%`;
  capacityFill.setAttribute('aria-valuenow', String(Math.min(DAILY_CAPACITY, boxes)));
  capacityNote.textContent = remaining === 0 ? 'Daily capacity reached' : `${remaining} boxes remain across both kitchens`;
  kitchenGrid.innerHTML = ['Kitchen A', 'Kitchen B'].map(kitchen => {
    const counts = totals[kitchen] || { veg: 0, nonVeg: 0, jain: 0 };
    return `<article class="kitchen-card"><div class="kitchen-title"><span class="kitchen-dot"></span><h3>${kitchen}</h3></div><div class="meal-counts"><div><span>VEG</span><strong>${formatQuantity(counts.veg)}</strong></div><div><span>NON-VEG</span><strong>${formatQuantity(counts.nonVeg)}</strong></div><div><span>JAIN</span><strong>${formatQuantity(counts.jain)}</strong></div></div><div class="total-row"><span>Total boxes</span><strong>${counts.veg + counts.nonVeg + counts.jain}</strong></div></article>`;
  }).join('');
  orderList.innerHTML = orders.length ? orders.slice().reverse().map(order => `<li class="order-row"><div class="order-main"><strong>${escapeHtml(order.office)}</strong><span>${escapeHtml(order.kitchen)} · ${escapeHtml(order.time)}</span></div><div class="order-quantities"><span>${order.veg} veg</span><span>${order.nonVeg} non-veg</span><span>${order.jain ?? 0} Jain</span></div></li>`).join('') : '<li class="empty-state">No confirmed orders yet. Orders will appear here after an office submits one.</li>';
}

sampleButton.addEventListener('click', () => {
  // Edit this sample set for a different reviewer demo; the late sample stays excluded.
  const sample = [
    { office: 'Hebbal software office', kitchen: 'Kitchen A', veg: 40, nonVeg: 20, jain: 0, day: serviceDayKey(new Date()), time: '9:12 AM' },
    { office: 'Saraswathipuram bank branch', kitchen: 'Kitchen B', veg: 15, nonVeg: 0, jain: 0, day: serviceDayKey(new Date()), time: '9:58 AM' },
    { office: 'Hospital admin', kitchen: 'Kitchen A', veg: 30, nonVeg: 0, jain: 0, day: serviceDayKey(new Date()), time: '8:40 AM' }
  ];
  saveTodayOrders(sample);
  render();
});

resetButton.addEventListener('click', () => {
  // Reset affects today's saved orders in this browser only.
  if (!getTodayOrders().length) {
    window.alert('There are no saved orders for today to reset.');
    return;
  }
  if (!window.confirm("Clear today's saved orders in this browser?")) return;
  saveTodayOrders([]);
  render();
});

window.addEventListener('storage', render);
render();
setInterval(render, 15_000);
