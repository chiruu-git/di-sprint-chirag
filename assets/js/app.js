import { acceptOrder, isBeforeCutoff, serviceDayKey, SERVICE_TIME_ZONE, DAILY_CAPACITY, totalBoxes } from '../../src/order-logic.js';
import { getTodayOrders, saveTodayOrders } from '../../src/order-store.js';

const form = document.querySelector('#order-form');
const formMessage = document.querySelector('#form-message');
const orderToast = document.querySelector('#order-toast');
const dateLabel = document.querySelector('#today-label');
const cutoffLabel = document.querySelector('#cutoff-label');
let toastTimer;

const today = new Date();
dateLabel.textContent = today.toLocaleDateString('en-IN', { timeZone: SERVICE_TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

function updateCutoff() {
  // Update the form's open/closed display; acceptOrder still enforces the rule on submit.
  // If the cutoff changes, update this displayed time to match CUTOFF_MINUTES in src/order-logic.js.
  const openByTime = isBeforeCutoff(new Date());
  const remaining = Math.max(0, DAILY_CAPACITY - totalBoxes(getTodayOrders()));
  const open = openByTime && remaining > 0;
  cutoffLabel.textContent = !openByTime ? 'Cutoff passed · orders closed' : remaining === 0 ? 'Daily capacity reached · orders closed' : `Orders open until 1:00 PM · ${remaining} boxes left`;
  cutoffLabel.classList.toggle('closed', !open);
  form.querySelectorAll('input, select, button[type="submit"]').forEach(el => { el.disabled = !open; });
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
  // If order fields change, update the payload below and validation in src/order-logic.js.
  event.preventDefault();
  const data = new FormData(form);
  const order = {
    office: data.get('office').trim(),
    kitchen: data.get('kitchen'),
    veg: Number(data.get('veg') || 0),
    nonVeg: Number(data.get('nonVeg') || 0),
    jain: Number(data.get('jain') || 0),
    day: serviceDayKey(new Date()),
    time: new Date().toLocaleTimeString('en-IN', { timeZone: SERVICE_TIME_ZONE, hour: '2-digit', minute: '2-digit', hour12: true })
  };
  const existing = getTodayOrders();
  const result = acceptOrder(order, new Date(), existing);
  if (!result.ok) {
    formMessage.textContent = result.message;
    formMessage.className = 'form-message error';
    updateCutoff();
    return;
  }
  saveTodayOrders([...existing, result.order]);
  form.reset();
  formMessage.textContent = 'Order placed successfully. Kitchen counts are updated.';
  formMessage.className = 'form-message success';
  updateCutoff();
  showOrderToast();
});

window.addEventListener('storage', updateCutoff);
updateCutoff();
setInterval(updateCutoff, 30_000);
