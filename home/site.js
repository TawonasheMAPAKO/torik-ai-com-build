// Keep external links to the original engineering sections working.
function followLegacyLink() {
  if (['#rules', '#law', '#r1', '#r2', '#r3', '#r4', '#fp-in'].includes(location.hash)) {
    location.replace('/technology/' + location.hash);
  }
}
followLegacyLink();
window.addEventListener('hashchange', followLegacyLink);

const byId = id => document.getElementById(id);
const menu = byId('menu');
const nav = byId('navigation');
const phone = matchMedia('(max-width: 740px)');
function toggleMenu(open) {
  menu.hidden = !phone.matches;
  menu.setAttribute('aria-expanded', String(open));
  nav.hidden = phone.matches && !open;
}
toggleMenu(false);
phone.addEventListener('change', () => toggleMenu(false));
menu.addEventListener('click', () => toggleMenu(nav.hidden));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && phone.matches && !nav.hidden) {
    toggleMenu(false);
    menu.focus();
  }
});

const booking = byId('booking');
const product = byId('product');
function prepareRequest() {
  const subject = 'Live demo request for ' + product.value;
  const body = 'Hi Tawonashe,\n\nI’d like to see a live demo of ' + product.value +
    '.\n\nOrganisation: \nPreferred time and time zone: \nWhat I’d like to see: \n';
  byId('request').href = 'mailto:tmapako@torik-ai.com?subject=' +
    encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}
product.addEventListener('change', prepareRequest);
document.querySelector('.demo').addEventListener('click', event => {
  if (!booking.showModal) return;
  event.preventDefault();
  prepareRequest();
  booking.showModal();
});

// Same synthetic month as the offline challenge. Amounts are integer cents.
// Each row is [scheduled, received, day received after month end].
const month = [
  [610550, 610550, 9], [294000, 294000, 14], [1187025, 1187025, 21],
  [441000, 418450, 12], [98000, 98000, 3], [732575, 732575, 11],
  [1842000, 0, null], [356000, 356000, 30], [129540, 129540, 7],
  [884000, 884000, 14], [512000, 500000, 18], [227500, 227500, 2]
];
const currency = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});
const money = cents => currency.format(cents / 100);
const chart = byId('chart');
const run = byId('run');
const maxDue = Math.max(...month.map(row => row[0]));
function review([due, paid, day], index) {
  const shortfall = due - paid;
  const number = String(index + 1).padStart(2, '0');
  let result = 'Paid on time';
  let detail = money(paid) + ' paid';
  if (shortfall > 0) {
    result = paid ? 'Short payment' : 'Unpaid month';
    detail = money(shortfall) + ' due';
  } else if (day > 14) {
    result = 'Late payment';
    detail = (day - 14) + ' days late';
  }
  return {number, due, shortfall, result, detail, flagged: shortfall > 0 || day > 14};
}

function selectEmployer(row) {
  for (const bar of chart.children) {
    bar.setAttribute('aria-pressed', String(bar.textContent === row.number));
  }
  byId('employer').textContent = 'EMP-' + row.number;
  byId('result').textContent = row.result;
  byId('amount').textContent = row.detail;
  byId('employer').parentElement.classList.toggle('flagged', row.flagged);
}

function checkMonth() {
  const rows = month.map(review);
  const findings = rows.filter(row => row.flagged).length;
  byId('employers').textContent = rows.length;
  byId('findings').textContent = findings;
  byId('outstanding').textContent = money(rows.reduce((sum, row) => sum + row.shortfall, 0));
  chart.replaceChildren();
  for (const row of rows) {
    const bar = document.createElement('button');
    bar.textContent = row.number;
    bar.style.setProperty('--size', (row.due / maxDue) * 100 + '%');
    bar.title = 'EMP-' + row.number + ' · ' + money(row.due) + ' scheduled · ' + row.result;
    bar.setAttribute('aria-label', bar.title);
    bar.addEventListener('click', () => selectEmployer(row));
    chart.append(bar);
  }
  selectEmployer(rows.reduce((a, b) => a.shortfall >= b.shortfall ? a : b));
  document.querySelector(".chart-title").hidden = chart.hidden = run.hidden = false;
  return findings;
}
checkMonth();
run.addEventListener('click', () => {
  const count = checkMonth();
  byId('notice').textContent = count + ' findings · ' + (navigator.onLine ? 'Checked locally' : 'Checked offline');
  run.lastChild.textContent = 'Run again';
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    chart.animate([{opacity: 0.3}, {opacity: 1}], {duration: 400});
  }
});

// Fine engraving behind the desktop preview. No continuous rendering loop.
const wave = byId('wave');
for (let i = 0; i < 44; i++) {
  const path = document.createElementNS(wave.namespaceURI, 'path');
  const t = i / 43;
  path.setAttribute('d', 'M 0 ' + (540 + t * 50) + ' C 325 ' + (380 + 295*t) +
    ', 395 ' + (815 - 545*t) + ', 700 ' + (372 + 112*t) + ' S 1000 ' +
    (80 - 270*t) + ', 1210 ' + (325 - 295*t));
  wave.append(path);
}
