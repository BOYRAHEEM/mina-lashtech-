// ============================================================
// MINA LASHES — Booking System Logic
// ============================================================

// ---- State ----
const state = {
  selectedService: null,
  selectedDate: null,
  selectedTime: null,
  currentStep: 1,
  calendarDate: new Date(),
};

const SERVICES = [
  { id: 'classic',      name: 'Classic Full Set',  price: 85,  duration: 90  },
  { id: 'volume',       name: 'Volume Full Set',   price: 130, duration: 120 },
  { id: 'hybrid',       name: 'Hybrid Full Set',   price: 110, duration: 105 },
  { id: 'classic-fill', name: 'Classic Fill',      price: 55,  duration: 60  },
  { id: 'volume-fill',  name: 'Volume Fill',       price: 75,  duration: 75  },
  { id: 'removal',      name: 'Lash Removal',      price: 30,  duration: 30  },
];

const TIME_SLOTS = ['9:00 AM','9:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM',
  '12:00 PM','12:30 PM','1:00 PM','1:30 PM','2:00 PM','2:30 PM',
  '3:00 PM','3:30 PM','4:00 PM','4:30 PM','5:00 PM','5:30 PM','6:00 PM'];

// ---- Utility ----
function getBookings() {
  return JSON.parse(localStorage.getItem('mina_bookings') || '[]');
}
function saveBooking(booking) {
  const bookings = getBookings();
  bookings.push(booking);
  localStorage.setItem('mina_bookings', JSON.stringify(bookings));
}
function fmt(d) {
  return new Date(d).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

// ---- Nav ----
window.addEventListener('scroll', () => {
  document.getElementById('nav').classList.toggle('scrolled', window.scrollY > 40);
});
document.getElementById('navHamburger').addEventListener('click', () => {
  const menu = document.getElementById('mobileMenu');
  const btn = document.getElementById('navHamburger');
  menu.classList.toggle('open');
  btn.classList.toggle('open');
});
function closeMobileMenu() {
  document.getElementById('mobileMenu').classList.remove('open');
  document.getElementById('navHamburger').classList.remove('open');
}

// ---- Hero Particles ----
(function spawnParticles() {
  const container = document.getElementById('heroParticles');
  for (let i = 0; i < 18; i++) {
    setTimeout(() => {
      const p = document.createElement('div');
      p.className = 'particle';
      const size = Math.random() * 6 + 2;
      p.style.cssText = `
        width:${size}px; height:${size}px;
        left:${Math.random() * 100}%;
        animation-duration:${Math.random() * 8 + 6}s;
        animation-delay:${Math.random() * 4}s;
      `;
      container.appendChild(p);
    }, i * 200);
  }
})();

// ---- Testimonials Carousel ----
(function initTestimonials() {
  const track = document.getElementById('testimonialsTrack');
  const dotsEl = document.getElementById('testimonialsDots');
  const cards = track.querySelectorAll('.testimonial-card');
  let activeIdx = 0;

  cards.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'testimonials__dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => scrollToCard(i));
    dotsEl.appendChild(dot);
  });

  function scrollToCard(idx) {
    activeIdx = idx;
    track.scrollTo({ left: cards[idx].offsetLeft - 24, behavior: 'smooth' });
    dotsEl.querySelectorAll('.testimonials__dot').forEach((d, i) =>
      d.classList.toggle('active', i === idx));
  }

  setInterval(() => scrollToCard((activeIdx + 1) % cards.length), 5000);
})();

// ---- Booking Service List (Step 1) ----
function initBookingServiceList() {
  const list = document.getElementById('bookingServiceList');
  list.innerHTML = SERVICES.map(s => `
    <div class="booking__service-item" id="bsi-${s.id}" onclick="selectBookingService('${s.id}')">
      <div class="booking__service-dot"></div>
      <div class="booking__service-info">
        <strong>${s.name}</strong>
        <span>⏱ ${s.duration} min</span>
      </div>
      <span class="booking__service-price">$${s.price}</span>
    </div>
  `).join('');
}

function selectBookingService(id) {
  state.selectedService = SERVICES.find(s => s.id === id);
  document.querySelectorAll('.booking__service-item').forEach(el => el.classList.remove('selected'));
  document.getElementById('bsi-' + id).classList.add('selected');
  document.getElementById('step1Next').disabled = false;
}

// Select from service section shortcut
function selectServiceAndBook(id, name, price, duration) {
  state.selectedService = { id, name, price, duration };
  document.querySelector('#booking').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => {
    goToStep(1);
    initBookingServiceList();
    const el = document.getElementById('bsi-' + id);
    if (el) { el.classList.add('selected'); document.getElementById('step1Next').disabled = false; }
  }, 400);
}

// ---- Calendar ----
function initCalendar() {
  renderCalendar(state.calendarDate);
}

function changeMonth(dir) {
  state.calendarDate = new Date(state.calendarDate.getFullYear(), state.calendarDate.getMonth() + dir, 1);
  renderCalendar(state.calendarDate);
}

function renderCalendar(d) {
  const monthEl = document.getElementById('calendarMonth');
  const grid = document.getElementById('calendarGrid');
  const today = new Date();
  today.setHours(0,0,0,0);

  monthEl.textContent = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const firstDay = new Date(d.getFullYear(), d.getMonth(), 1).getDay();
  const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();

  let html = '';
  for (let i = 0; i < firstDay; i++) html += '<button class="calendar__day empty"></button>';

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(d.getFullYear(), d.getMonth(), day);
    date.setHours(0,0,0,0);
    const isPast = date < today;
    const isSunday = date.getDay() === 0;
    const isToday = date.getTime() === today.getTime();
    const isSelected = state.selectedDate && date.getTime() === new Date(state.selectedDate).setHours(0,0,0,0);
    const disabled = isPast || isSunday;
    const cls = ['calendar__day', isSelected ? 'selected' : '', isToday ? 'today' : '', disabled ? (isPast ? 'past' : 'disabled') : ''].filter(Boolean).join(' ');
    html += `<button class="${cls}" ${disabled ? 'disabled' : ''} onclick="selectDate('${date.toISOString()}')">${day}</button>`;
  }
  grid.innerHTML = html;
}

function selectDate(iso) {
  state.selectedDate = iso;
  state.selectedTime = null;
  document.getElementById('step2Next').disabled = true;
  renderCalendar(state.calendarDate);
  renderTimeslots(iso);
}

function renderTimeslots(iso) {
  const date = new Date(iso);
  const panel = document.getElementById('timeslotsGrid');
  const title = document.getElementById('timeslotsTitle');
  const label = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  title.textContent = `Available times — ${label}`;

  // Simulate some taken slots based on existing bookings
  const bookings = getBookings();
  const takenTimes = bookings
    .filter(b => new Date(b.date).toDateString() === date.toDateString())
    .map(b => b.time);

  // Randomly block ~30% extra for realism
  const pseudoRandom = (date.getDate() * 7) % 10;
  const blockedIdxs = [pseudoRandom, pseudoRandom + 3, pseudoRandom + 6].filter(i => i < TIME_SLOTS.length);

  panel.innerHTML = TIME_SLOTS.map((t, i) => {
    const isTaken = takenTimes.includes(t) || blockedIdxs.includes(i);
    return `<button class="timeslot${isTaken ? ' taken' : ''}" ${isTaken ? 'disabled' : ''} onclick="selectTime('${t}')">${t}</button>`;
  }).join('');
}

function selectTime(time) {
  state.selectedTime = time;
  document.querySelectorAll('.timeslot').forEach(el => {
    el.classList.toggle('selected', el.textContent === time);
  });
  document.getElementById('step2Next').disabled = false;
}

// ---- Step Navigation ----
function goToStep(step) {
  const prev = state.currentStep;

  // Validate step 3
  if (step === 4) {
    const first = document.getElementById('firstName').value.trim();
    const last  = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const policy = document.getElementById('agreePolicy').checked;
    if (!first || !last || !email || !phone) { showFieldError('Please fill in all required fields.'); return; }
    if (!email.includes('@')) { showFieldError('Please enter a valid email address.'); return; }
    if (!policy) { showFieldError('Please agree to the cancellation policy.'); return; }
    renderSummary();
  }

  // Update indicators
  for (let i = 1; i <= 4; i++) {
    const indicator = document.getElementById('step-indicator-' + i);
    indicator.classList.remove('active', 'done');
    if (i < step) indicator.classList.add('done');
    else if (i === step) indicator.classList.add('active');
  }

  // Update lines
  document.querySelectorAll('.booking__step-line').forEach((line, i) => {
    line.classList.toggle('done', i < step - 1);
  });

  // Switch form step
  document.getElementById('booking-step-' + prev).classList.remove('active');
  document.getElementById('booking-step-' + step).classList.add('active');
  state.currentStep = step;
  document.getElementById('bookingPanel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showFieldError(msg) {
  let err = document.getElementById('fieldError');
  if (!err) {
    err = document.createElement('div');
    err.id = 'fieldError';
    err.style.cssText = 'color:#f87171;background:rgba(248,113,113,0.1);border:1px solid rgba(248,113,113,0.25);border-radius:10px;padding:10px 16px;margin-bottom:16px;font-size:14px;';
    document.getElementById('booking-step-3').querySelector('.booking__form-fields').prepend(err);
  }
  err.textContent = '⚠ ' + msg;
  setTimeout(() => err && err.remove(), 4000);
}

function renderSummary() {
  const s = state;
  const date = fmt(s.selectedDate);
  const first = document.getElementById('firstName').value.trim();
  const last  = document.getElementById('lastName').value.trim();
  const notes = document.getElementById('notes').value.trim();
  const isFirst = document.getElementById('firstTime').checked;

  document.getElementById('bookingSummary').innerHTML = `
    <div class="summary-row"><span class="label">Service</span><span class="value">${s.selectedService.name}</span></div>
    <div class="summary-row"><span class="label">Duration</span><span class="value">${s.selectedService.duration} minutes</span></div>
    <div class="summary-row"><span class="label">Date</span><span class="value">${date}</span></div>
    <div class="summary-row"><span class="label">Time</span><span class="value">${s.selectedTime}</span></div>
    <div class="summary-row"><span class="label">Client</span><span class="value">${first} ${last}</span></div>
    <div class="summary-row"><span class="label">Email</span><span class="value">${document.getElementById('email').value.trim()}</span></div>
    <div class="summary-row"><span class="label">Phone</span><span class="value">${document.getElementById('phone').value.trim()}</span></div>
    ${notes ? `<div class="summary-row"><span class="label">Notes</span><span class="value">${notes}</span></div>` : ''}
    ${isFirst ? `<div class="summary-row"><span class="label">First Visit</span><span class="value">Yes — extra time allocated ✓</span></div>` : ''}
    <div class="summary-row summary-total"><span class="label">Total</span><span class="value">$${s.selectedService.price}</span></div>
  `;
}

// ---- Confirm Booking ----
function confirmBooking() {
  const btn = document.getElementById('confirmBtn');
  btn.disabled = true;
  btn.innerHTML = '<span>Processing…</span>';

  setTimeout(() => {
    const booking = {
      id: Date.now(),
      service: state.selectedService,
      date: state.selectedDate,
      time: state.selectedTime,
      name: `${document.getElementById('firstName').value.trim()} ${document.getElementById('lastName').value.trim()}`,
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      notes: document.getElementById('notes').value.trim(),
      firstTime: document.getElementById('firstTime').checked,
      createdAt: new Date().toISOString(),
    };
    saveBooking(booking);
    showSuccessModal(booking);
    btn.disabled = false;
    btn.innerHTML = '<span>Confirm Appointment</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>';
  }, 1200);
}

function showSuccessModal(b) {
  document.getElementById('modalMsg').textContent =
    `Your ${b.service.name} appointment is confirmed. We'll see you soon, ${b.name.split(' ')[0]}!`;
  document.getElementById('modalDetails').innerHTML = `
    <div class="modal__detail-row"><span>📅 Date</span><strong>${fmt(b.date)}</strong></div>
    <div class="modal__detail-row"><span>⏰ Time</span><strong>${b.time}</strong></div>
    <div class="modal__detail-row"><span>💅 Service</span><strong>${b.service.name}</strong></div>
    <div class="modal__detail-row"><span>💳 Total</span><strong>$${b.service.price}</strong></div>
  `;
  document.getElementById('successModal').classList.add('open');
  spawnConfetti();
}

function closeModal() {
  document.getElementById('successModal').classList.remove('open');
  // Reset booking flow
  state.selectedService = null;
  state.selectedDate = null;
  state.selectedTime = null;
  goToStep(1);
  initBookingServiceList();
  document.getElementById('firstName').value = '';
  document.getElementById('lastName').value  = '';
  document.getElementById('email').value     = '';
  document.getElementById('phone').value     = '';
  document.getElementById('notes').value     = '';
  document.getElementById('firstTime').checked   = false;
  document.getElementById('agreePolicy').checked = false;
  document.getElementById('step1Next').disabled  = true;
  document.getElementById('step2Next').disabled  = true;
}

function spawnConfetti() {
  const container = document.getElementById('confetti');
  container.innerHTML = '';
  const colors = ['#e8a0b4','#c97090','#c9a96e','#f5d0e0','#ffffff'];
  for (let i = 0; i < 30; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      left:${Math.random() * 100}%;
      background:${colors[Math.floor(Math.random() * colors.length)]};
      animation-delay:${Math.random() * 0.8}s;
      animation-duration:${Math.random() * 1 + 1.5}s;
      transform:rotate(${Math.random() * 360}deg);
    `;
    container.appendChild(piece);
  }
}

// ---- Admin Panel ----
function openAdmin() {
  const bookings = getBookings();
  const el = document.getElementById('adminBookings');

  if (bookings.length === 0) {
    el.innerHTML = '<div class="admin-no-bookings">📋 No bookings yet.<br>Bookings will appear here after clients book appointments.</div>';
  } else {
    el.innerHTML = [...bookings].reverse().map(b => `
      <div class="admin-booking-card">
        <div class="admin-booking-card__header">
          <span class="admin-booking-card__name">${b.name}</span>
          <span class="admin-booking-card__service">${b.service.name}</span>
        </div>
        <div class="admin-booking-card__details">
          <span>📅 ${fmt(b.date)}</span>
          <span>⏰ ${b.time}</span>
          <span>📧 ${b.email}</span>
          <span>📞 ${b.phone}</span>
          <span>💳 $${b.service.price}</span>
          <span>⏱ ${b.service.duration} min</span>
          ${b.notes ? `<span style="grid-column:span 2">📝 ${b.notes}</span>` : ''}
          ${b.firstTime ? '<span style="color:#e8a0b4">★ First-time client</span>' : ''}
        </div>
      </div>
    `).join('');
  }

  document.getElementById('adminOverlay').classList.add('open');
}

function closeAdmin() {
  document.getElementById('adminOverlay').classList.remove('open');
}

// Close overlays on backdrop click
document.getElementById('successModal').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});
document.getElementById('adminOverlay').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeAdmin();
});

// ---- Intersection Observer Animations ----
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.service-card, .testimonial-card, .gallery__item, .about__highlight').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});

// ---- INIT ----
initBookingServiceList();
initCalendar();
