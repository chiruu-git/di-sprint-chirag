import { acceptOrder, kitchenTotals, isBeforeCutoff, formatQuantity, serviceDayKey, SERVICE_TIME_ZONE, DAILY_CAPACITY, totalBoxes, replaceDayOrders } from './src/order-logic.js';

const STORAGE_KEY = 'annapoorna-orders-v1';
const form = document.querySelector('#order-form');
const formMessage = document.querySelector('#form-message');
const orderToast = document.querySelector('#order-toast');
const sampleButton = document.querySelector('#sample-data');
const resetButton = document.querySelector('#reset-today');
const dateLabel = document.querySelector('#today-label');
const cutoffLabel = document.querySelector('#cutoff-label');
const orderList = document.querySelector('#order-list');
const kitchenGrid = document.querySelector('#kitchen-grid');
const countLabel = document.querySelector('#order-count');
const capacitySummary = document.querySelector('#capacity-summary');
const capacityFill = document.querySelector('#capacity-fill');
const capacityNote = document.querySelector('#capacity-note');
let toastTimer;

const today = new Date();
const dayKey = serviceDayKey(today);
dateLabel.textContent = today.toLocaleDateString('en-IN', { timeZone: SERVICE_TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

function getStoredOrders() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}
function getOrders() { return getStoredOrders().filter(order => order.day === dayKey); }
function saveOrders(orders) { localStorage.setItem(STORAGE_KEY, JSON.stringify(replaceDayOrders(getStoredOrders(), dayKey, orders))); }
function updateCutoff() {
  const openByTime = isBeforeCutoff(new Date());
  const remaining = Math.max(0, DAILY_CAPACITY - totalBoxes(getOrders()));
  const open = openByTime && remaining > 0;
  cutoffLabel.textContent = !openByTime ? 'Cutoff passed · orders closed' : remaining === 0 ? 'Daily capacity reached · orders closed' : `Orders open until 10:00 AM · ${remaining} boxes left`;
  cutoffLabel.classList.toggle('closed', !open);
  form.querySelectorAll('input, select, button[type="submit"]').forEach(el => { el.disabled = !open; });
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]); }
function render() {
  updateCutoff();
  const orders = getOrders();
  const acceptedBoxes = totalBoxes(orders);
  const remainingBoxes = Math.max(0, DAILY_CAPACITY - acceptedBoxes);
  const totals = kitchenTotals(orders);
  countLabel.textContent = `${orders.length} ${orders.length === 1 ? 'office' : 'offices'}`;
  capacitySummary.textContent = `${acceptedBoxes} / ${DAILY_CAPACITY} boxes`;
  capacityFill.style.width = `${Math.min(100, acceptedBoxes / DAILY_CAPACITY * 100)}%`;
  capacityFill.setAttribute('aria-valuenow', String(Math.min(DAILY_CAPACITY, acceptedBoxes)));
  capacityNote.textContent = remainingBoxes === 0 ? 'Daily capacity reached · orders are closed' : `${remainingBoxes} boxes remain across both kitchens`;
  kitchenGrid.innerHTML = ['Kitchen A', 'Kitchen B'].map(kitchen => {
    const t = totals[kitchen] || { veg: 0, nonVeg: 0 };
    return `<article class="kitchen-card"><div class="kitchen-title"><span class="kitchen-dot"></span><h3>${kitchen}</h3></div><div class="meal-counts"><div><span>VEG</span><strong>${formatQuantity(t.veg)}</strong></div><div><span>NON-VEG</span><strong>${formatQuantity(t.nonVeg)}</strong></div></div><div class="total-row"><span>Total boxes</span><strong>${t.veg + t.nonVeg}</strong></div></article>`;
  }).join('');
  orderList.innerHTML = orders.length ? orders.slice().reverse().map(order => `<li class="order-row"><div class="order-main"><strong>${escapeHtml(order.office)}</strong><span>${escapeHtml(order.kitchen)} · ${escapeHtml(order.time)}</span></div><div class="order-quantities"><span>${order.veg} veg</span><span>${order.nonVeg} non-veg</span></div></li>`).join('') : '<li class="empty-state">No orders yet. The first confirmed order will appear here.</li>';
}
function showOrderToast() {
  clearTimeout(toastTimer);
  orderToast.hidden = false;
  orderToast.classList.remove('toast-visible');
  void orderToast.offsetWidth;
  orderToast.classList.add('toast-visible');
  toastTimer = setTimeout(() => {
    orderToast.classList.remove('toast-visible');
    setTimeout(() => { orderToast.hidden = true; }, 220);
  }, 3200);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const order = { office: data.get('office').trim(), kitchen: data.get('kitchen'), veg: Number(data.get('veg') || 0), nonVeg: Number(data.get('nonVeg') || 0), day: dayKey, time: new Date().toLocaleTimeString('en-IN', { timeZone: SERVICE_TIME_ZONE, hour: '2-digit', minute: '2-digit', hour12: true }) };
  const result = acceptOrder(order, new Date(), getOrders());
  if (!result.ok) { render(); formMessage.textContent = result.message; formMessage.className = 'form-message error'; return; }
  saveOrders([...getOrders(), result.order]);
  form.reset();
  formMessage.textContent = 'Order placed successfully. Kitchen totals are updated.';
  formMessage.className = 'form-message success';
  render();
  showOrderToast();
});

sampleButton.addEventListener('click', () => {
  const sample = [
    { office: 'Hebbal software office', kitchen: 'Kitchen A', veg: 40, nonVeg: 20, day: dayKey, time: '9:12 AM' },
    { office: 'Saraswathipuram bank branch', kitchen: 'Kitchen B', veg: 15, nonVeg: 0, day: dayKey, time: '9:58 AM' },
    { office: 'Hospital admin', kitchen: 'Kitchen A', veg: 30, nonVeg: 0, day: dayKey, time: '8:40 AM' }
  ];
  saveOrders(sample);
  formMessage.textContent = 'Sample day loaded: 135 accepted boxes across both kitchens. The 10:04 AM law college order is excluded by the cutoff.';
  formMessage.className = 'form-message success';
  render();
});

resetButton.addEventListener('click', () => {
  if (!getOrders().length) {
    formMessage.textContent = 'There are no saved orders for today to reset.';
    formMessage.className = 'form-message';
    return;
  }
  if (!window.confirm("Clear today's saved orders in this browser?")) return;
  saveOrders([]);
  form.reset();
  formMessage.textContent = 'Today’s orders are reset. This will stay clear when you reopen the page.';
  formMessage.className = 'form-message success';
  render();
});

render();
setInterval(updateCutoff, 30_000);
