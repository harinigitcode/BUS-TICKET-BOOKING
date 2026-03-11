// Frontend logic for Bus Ticket Booking System
// Talks to backend REST APIs and manages the booking flow UI.

const API_BASE = "http://localhost:5000/api";

// Basic in-memory state for the current booking flow
const state = {
  token: null,
  user: null,
  cities: ["Chennai", "Madurai", "Trichy", "Coimbatore", "Salem"],
  search: {
    fromCity: null,
    toCity: null,
    date: null,
    passengers: 1,
  },
  selectedBus: null,
  selectedSeats: [],
  passenger: null,
  lastBooking: null,
};

// ===== UTILITIES =====

function setMinDate(input) {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  input.min = `${yyyy}-${mm}-${dd}`;
}

function showView(id) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.getElementById(`view-${id}`).classList.add("active");

  document.querySelectorAll(".nav-link").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === id);
  });

  if (id === "bookings" && state.token) {
    loadMyBookings();
  }
}

async function apiRequest(path, options = {}) {
  const headers = options.headers || {};
  headers["Content-Type"] = "application/json";
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return res.json();
}

function updateAuthUI() {
  const nameSpan = document.getElementById("currentUserName");
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  if (state.user) {
    nameSpan.textContent = `Hi, ${state.user.name}`;
    loginBtn.classList.add("hidden");
    logoutBtn.classList.remove("hidden");
  } else {
    nameSpan.textContent = "";
    loginBtn.classList.remove("hidden");
    logoutBtn.classList.add("hidden");
  }
}

// ===== NAVIGATION / VIEWS =====

document.querySelectorAll(".nav-link").forEach((btn) => {
  btn.addEventListener("click", () => {
    const view = btn.dataset.view;
    showView(view);
  });
});

// ===== CITY SELECT OPTIONS =====

function populateCitySelect(select) {
  select.innerHTML = "";
  state.cities.forEach((city) => {
    const opt = document.createElement("option");
    opt.value = city;
    opt.textContent = city;
    select.appendChild(opt);
  });
}

// Initialize selects and date pickers
window.addEventListener("DOMContentLoaded", () => {
  const heroFrom = document.getElementById("heroFrom");
  const heroTo = document.getElementById("heroTo");
  const fromCity = document.getElementById("fromCity");
  const toCity = document.getElementById("toCity");
  const heroDate = document.getElementById("heroDate");
  const travelDate = document.getElementById("travelDate");

  populateCitySelect(heroFrom);
  populateCitySelect(heroTo);
  populateCitySelect(fromCity);
  populateCitySelect(toCity);

  heroTo.selectedIndex = 1;
  toCity.selectedIndex = 1;

  setMinDate(heroDate);
  setMinDate(travelDate);

  const storedToken = localStorage.getItem("busToken");
  const storedUser = localStorage.getItem("busUser");
  if (storedToken && storedUser) {
    state.token = storedToken;
    state.user = JSON.parse(storedUser);
    updateAuthUI();
  }
});

// ===== HERO SEARCH (HOME) =====

document.getElementById("heroSearchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const fromCity = document.getElementById("heroFrom").value;
  const toCity = document.getElementById("heroTo").value;
  const travelDate = document.getElementById("heroDate").value;
  const passengers = Number.parseInt(
    document.getElementById("heroPassengers").value,
    10
  );

  // Copy values into booking form and state, then trigger a search
  document.getElementById("fromCity").value = fromCity;
  document.getElementById("toCity").value = toCity;
  document.getElementById("travelDate").value = travelDate;
  document.getElementById("numPassengers").value = String(passengers);

  showView("book");
  performSearch(fromCity, toCity, travelDate, passengers);
});

// ===== BOOK TICKET SEARCH =====

document.getElementById("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const fromCity = document.getElementById("fromCity").value;
  const toCity = document.getElementById("toCity").value;
  const travelDate = document.getElementById("travelDate").value;
  const passengers = Number.parseInt(
    document.getElementById("numPassengers").value,
    10
  );
  performSearch(fromCity, toCity, travelDate, passengers);
});

async function performSearch(fromCity, toCity, travelDate, passengers) {
  state.search = { fromCity, toCity, date: travelDate, passengers };
  state.selectedBus = null;
  state.selectedSeats = [];

  const info = document.getElementById("busResultsInfo");
  const container = document.getElementById("busResults");
  info.textContent = "Searching buses...";
  container.innerHTML = "";

  try {
    const buses = await apiRequest(
      `/buses/search?from=${encodeURIComponent(fromCity)}&to=${encodeURIComponent(
        toCity
      )}`
    );
    renderBusResults(buses);
  } catch (err) {
    console.error(err);
    info.textContent = err.message;
  }
}

function renderBusResults(buses) {
  const info = document.getElementById("busResultsInfo");
  const container = document.getElementById("busResults");
  container.innerHTML = "";

  if (!buses.length) {
    info.textContent = `No buses found for ${state.search.fromCity} → ${state.search.toCity}.`;
    return;
  }

  info.textContent = `Showing ${buses.length} bus${
    buses.length > 1 ? "es" : ""
  } for ${state.search.fromCity} → ${state.search.toCity}.`;

  buses.forEach((bus) => {
    const card = document.createElement("article");
    card.className = "bus-card";

    const header = document.createElement("div");
    header.className = "bus-header";
    header.innerHTML = `
      <div>
        <div class="bus-name">${bus.name}</div>
        <div class="bus-number">${bus.number}</div>
      </div>
    `;

    const meta = document.createElement("div");
    meta.className = "bus-meta";
    meta.innerHTML = `
      <span><strong>Dep:</strong> ${bus.departureTime}</span>
      <span><strong>Arr:</strong> ${bus.arrivalTime}</span>
      <span><strong>Dur:</strong> ${bus.duration}</span>
    `;

    const footer = document.createElement("div");
    footer.className = "bus-footer";
    footer.innerHTML = `
      <div class="bus-price">
        <span>Price / seat</span><br />
        <strong>₹${bus.price}</strong>
      </div>
    `;

    const selectBtn = document.createElement("button");
    selectBtn.className = "btn primary small";
    selectBtn.textContent = "View Seats";
    selectBtn.addEventListener("click", () => selectBus(bus));

    footer.appendChild(selectBtn);
    card.appendChild(header);
    card.appendChild(meta);
    card.appendChild(footer);

    container.appendChild(card);
  });
}

// ===== SEAT SELECTION =====

async function selectBus(bus) {
  state.selectedBus = bus;
  state.selectedSeats = [];
  updateSeatInfo();

  // Load already booked seats for this bus and date to mark them as booked
  let bookedSeats = new Set();
  try {
    const bookings = await apiRequest(
      `/bookings/my` // for demo we only mark seats this user booked; a real app would query all bookings for that bus
    );
    bookings
      .filter(
        (b) =>
          b.bus._id === bus._id &&
          b.travelDate === state.search.date
      )
      .forEach((b) => b.seats.forEach((s) => bookedSeats.add(s)));
  } catch {
    // ignore errors here; we still allow selection
  }

  renderSeatGrid(bus, bookedSeats);
  updateSeatSelectionUI();
}

function updateSeatInfo() {
  const seatInfo = document.getElementById("seatInfo");
  if (!state.selectedBus) {
    seatInfo.textContent = "Select a bus to see seat layout.";
    return;
  }
  seatInfo.textContent = `${state.selectedBus.name} • ${state.search.fromCity} → ${
    state.search.toCity
  } • ${state.search.date} • Passengers: ${state.search.passengers}`;
}

function renderSeatGrid(bus, bookedSeats) {
  const grid = document.getElementById("seatGrid");
  grid.innerHTML = "";

  const totalSeats = bus.totalSeats;
  const letters = ["A", "B", "C", "D"];
  const seatsPerRow = 4;

  let seatIndex = 0;
  while (seatIndex < totalSeats) {
    const rowNumber = Math.floor(seatIndex / seatsPerRow) + 1;
    for (let c = 0; c < seatsPerRow && seatIndex < totalSeats; c++) {
      const seatCode = `${rowNumber}${letters[c]}`;
      const seatEl = document.createElement("div");
      seatEl.className = "seat";
      seatEl.textContent = letters[c];

      if (bookedSeats.has(seatCode)) {
        seatEl.classList.add("booked");
      } else {
        seatEl.classList.add("available");
        seatEl.addEventListener("click", () => toggleSeat(seatCode, seatEl));
      }

      grid.appendChild(seatEl);
      seatIndex++;

      if (c === 1) {
        const aisle = document.createElement("div");
        aisle.className = "aisle";
        grid.appendChild(aisle);
      }
    }
  }
}

function toggleSeat(seatCode, seatEl) {
  const i = state.selectedSeats.indexOf(seatCode);
  if (i >= 0) {
    state.selectedSeats.splice(i, 1);
    seatEl.classList.remove("selected");
  } else {
    if (state.selectedSeats.length >= state.search.passengers) {
      alert(
        `You can only select ${state.search.passengers} seat${
          state.search.passengers > 1 ? "s" : ""
        }.`
      );
      return;
    }
    state.selectedSeats.push(seatCode);
    seatEl.classList.add("selected");
  }
  updateSeatSelectionUI();
}

function updateSeatSelectionUI() {
  const label = document.getElementById("selectedSeatsLabel");
  const priceLabel = document.getElementById("selectedSeatsPrice");
  if (!state.selectedBus || !state.selectedSeats.length) {
    label.textContent = "None";
    priceLabel.textContent = "₹0";
    return;
  }
  label.textContent = state.selectedSeats.join(", ");
  priceLabel.textContent = `₹${state.selectedSeats.length * state.selectedBus.price}`;
  updatePaymentSummary();
}

// ===== PASSENGER & PAYMENT =====

function getPassengerFromForm() {
  return {
    name: document.getElementById("passengerName").value,
    age: Number.parseInt(document.getElementById("passengerAge").value, 10),
    gender: document.getElementById("passengerGender").value,
    phone: document.getElementById("passengerPhone").value,
    email: document.getElementById("passengerEmail").value,
  };
}

function updatePaymentSummary() {
  const summary = document.getElementById("paymentSummary");
  if (!state.selectedBus || !state.selectedSeats.length) {
    summary.textContent = "Select seats to see payment summary.";
    return;
  }
  const total = state.selectedSeats.length * state.selectedBus.price;
  summary.innerHTML = `
    <div class="summary-row">
      <span class="summary-label">Route</span>
      <span class="summary-value">${state.search.fromCity} → ${state.search.toCity}</span>
    </div>
    <div class="summary-row">
      <span class="summary-label">Date</span>
      <span class="summary-value">${state.search.date}</span>
    </div>
    <div class="summary-row">
      <span class="summary-label">Bus</span>
      <span class="summary-value">${state.selectedBus.name}</span>
    </div>
    <div class="summary-row">
      <span class="summary-label">Seats</span>
      <span class="summary-value">${state.selectedSeats.join(", ")}</span>
    </div>
    <div class="summary-row">
      <span class="summary-label">Total Price</span>
      <span class="summary-value">₹${total}</span>
    </div>
  `;
}

document.getElementById("confirmPaymentBtn").addEventListener("click", async () => {
  if (!state.token) {
    alert("Please login before booking.");
    openAuthModal("login");
    return;
  }
  if (!state.selectedBus || !state.selectedSeats.length) {
    alert("Please select a bus and seats first.");
    return;
  }
  const passenger = getPassengerFromForm();
  if (
    !passenger.name ||
    !passenger.age ||
    !passenger.gender ||
    !passenger.phone ||
    !passenger.email
  ) {
    alert("Please fill in passenger details.");
    return;
  }

  try {
    const booking = await apiRequest("/bookings", {
      method: "POST",
      body: JSON.stringify({
        busId: state.selectedBus._id,
        travelDate: state.search.date,
        seats: state.selectedSeats,
        passenger,
      }),
    });
    state.lastBooking = booking;
    showConfirmation(booking);
    alert("Booking confirmed!");
  } catch (err) {
    console.error(err);
    alert(err.message);
  }
});

function showConfirmation(booking) {
  const el = document.getElementById("confirmationContent");
  const total = booking.totalPrice;
  el.innerHTML = `
    <div class="summary-row">
      <span class="summary-label">Booking ID</span>
      <span class="summary-value">${booking._id}</span>
    </div>
    <div class="summary-row">
      <span class="summary-label">Bus</span>
      <span class="summary-value">${state.selectedBus.name}</span>
    </div>
    <div class="summary-row">
      <span class="summary-label">Route</span>
      <span class="summary-value">${state.search.fromCity} → ${state.search.toCity}</span>
    </div>
    <div class="summary-row">
      <span class="summary-label">Date</span>
      <span class="summary-value">${booking.travelDate}</span>
    </div>
    <div class="summary-row">
      <span class="summary-label">Passenger</span>
      <span class="summary-value">${booking.passenger.name}</span>
    </div>
    <div class="summary-row">
      <span class="summary-label">Seats</span>
      <span class="summary-value">${booking.seats.join(", ")}</span>
    </div>
    <div class="summary-row">
      <span class="summary-label">Total Paid</span>
      <span class="summary-value">₹${total}</span>
    </div>
  `;
}

document.getElementById("downloadTicketBtn").addEventListener("click", () => {
  if (!state.lastBooking) {
    alert("No booking to download.");
    return;
  }
  // For simplicity we just open the browser print dialog; a real app would generate a proper PDF.
  window.print();
});

// ===== AUTH MODAL (LOGIN / REGISTER) =====

const authModal = document.getElementById("authModal");
const authModalTitle = document.getElementById("authModalTitle");
const authForm = document.getElementById("authForm");
const authNameGroup = document.getElementById("authNameGroup");
const authSubmitBtn = document.getElementById("authSubmitBtn");
const toggleAuthModeBtn = document.getElementById("toggleAuthModeBtn");
let authMode = "login";

document.getElementById("loginBtn").addEventListener("click", () => {
  openAuthModal("login");
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  state.token = null;
  state.user = null;
  localStorage.removeItem("busToken");
  localStorage.removeItem("busUser");
  updateAuthUI();
});

document
  .getElementById("closeAuthModalBtn")
  .addEventListener("click", () => closeAuthModal());

toggleAuthModeBtn.addEventListener("click", () => {
  openAuthModal(authMode === "login" ? "register" : "login");
});

function openAuthModal(mode) {
  authMode = mode;
  authModal.classList.remove("hidden");
  if (mode === "login") {
    authModalTitle.textContent = "Login";
    authNameGroup.style.display = "none";
    authSubmitBtn.textContent = "Login";
    toggleAuthModeBtn.textContent = "Need an account? Register";
  } else {
    authModalTitle.textContent = "Register";
    authNameGroup.style.display = "block";
    authSubmitBtn.textContent = "Register";
    toggleAuthModeBtn.textContent = "Already have an account? Login";
  }
}

function closeAuthModal() {
  authModal.classList.add("hidden");
}

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("authEmail").value;
  const password = document.getElementById("authPassword").value;
  const name = document.getElementById("authName").value;

  try {
    if (authMode === "register") {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      alert("Registered successfully, now login.");
      openAuthModal("login");
      return;
    }

    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    state.token = data.token;
    state.user = data.user;
    localStorage.setItem("busToken", state.token);
    localStorage.setItem("busUser", JSON.stringify(state.user));
    updateAuthUI();
    closeAuthModal();
  } catch (err) {
    console.error(err);
    alert(err.message);
  }
});

// ===== MY BOOKINGS =====

async function loadMyBookings() {
  const container = document.getElementById("myBookingsList");
  if (!state.token) {
    container.innerHTML = "<p class='muted'>Please login to view your bookings.</p>";
    return;
  }
  container.innerHTML = "<p class='muted'>Loading bookings...</p>";
  try {
    const bookings = await apiRequest("/bookings/my");
    if (!bookings.length) {
      container.innerHTML = "<p class='muted'>No bookings yet.</p>";
      return;
    }
    container.innerHTML = "";
    bookings.forEach((b) => {
      const card = document.createElement("div");
      card.className = "booking-card";
      card.innerHTML = `
        <h4>${b.bus.name} • ${b.travelDate}</h4>
        <small>${b.bus.fromCity} → ${b.bus.toCity}</small>
        <div class="summary-row">
          <span class="summary-label">Seats</span>
          <span class="summary-value">${b.seats.join(", ")}</span>
        </div>
        <div class="summary-row">
          <span class="summary-label">Total</span>
          <span class="summary-value">₹${b.totalPrice}</span>
        </div>
      `;
      container.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    container.innerHTML = `<p class='muted'>${err.message}</p>`;
  }
}

