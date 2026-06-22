// ================================
// ValorDesk Front-End Prototype
// Purpose: anonymous veteran support ticket MVP for portfolio use
// Storage: browser localStorage only; not production or HIPAA-compliant
// ================================

// ================================
// DOM References
// ================================
const STORAGE_KEY = "valorDeskTickets";
const MIN_MESSAGE_LENGTH = 30;
const MAX_MESSAGE_LENGTH = 900;

const ticketForm = document.querySelector("#ticketForm");
const ticketsContainer = document.querySelector("#ticketsContainer");
const ticketTemplate = document.querySelector("#ticketTemplate");
const ticketCount = document.querySelector("#ticketCount");
const filterCategory = document.querySelector("#filterCategory");
const filterStatus = document.querySelector("#filterStatus");
const searchInput = document.querySelector("#searchInput");
const clearBtn = document.querySelector("#clearBtn");
const seedDemoBtn = document.querySelector("#seedDemoBtn");
const messageInput = document.querySelector("#message");
const messageCounter = document.querySelector("#messageCounter");
const lookupForm = document.querySelector("#lookupForm");
const lookupCode = document.querySelector("#lookupCode");
const lookupResult = document.querySelector("#lookupResult");

// ================================
// Demo Data
// ================================
const demoTickets = [
  {
    id: "VD-8391",
    alias: "Ghost-17",
    category: "Mental Health",
    urgency: "High Priority",
    supportType: "Talk to an advocate",
    message: "I have been having nightmares and trouble sleeping. I am not sure whether I should start with VA mental health, a primary care doctor, or a peer support group.",
    status: "In Review",
    createdAt: "2026-06-22T10:25:00.000Z",
    responses: [
      {
        author: "Advocate",
        text: "Thank you for reaching out. A good first step may be contacting your local VA mental health clinic or primary care team and asking for a behavioral health referral. If you feel unsafe or might hurt yourself, use 988 then press 1 right away."
      }
    ]
  },
  {
    id: "VD-4176",
    alias: "Harbor-08",
    category: "VA Benefits / Navigation",
    urgency: "Soon",
    supportType: "Help navigating VA care",
    message: "I need help figuring out what documents I should gather before talking to the VA about a possible service-connected issue.",
    status: "New",
    createdAt: "2026-06-22T11:40:00.000Z",
    responses: []
  },
  {
    id: "VD-6024",
    alias: "Atlas-55",
    category: "General Health",
    urgency: "Routine",
    supportType: "Prepare questions for doctor",
    message: "I have recurring knee pain from old training injuries and want help preparing questions for my next appointment.",
    status: "Answered",
    createdAt: "2026-06-21T18:30:00.000Z",
    responses: [
      {
        author: "Advocate",
        text: "Consider asking about imaging, physical therapy, pain-management options, and whether old service records could help document the history of the injury."
      }
    ]
  }
];

// ================================
// Storage Helpers
// ================================
function getTickets() {
  const storedTickets = localStorage.getItem(STORAGE_KEY);

  try {
    return storedTickets ? JSON.parse(storedTickets) : [];
  } catch (error) {
    console.error("Unable to parse stored tickets", error);
    return [];
  }
}

function saveTickets(tickets) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
}

// ================================
// Ticket Helpers
// ================================
function generateTicketId() {
  const existingIds = new Set(getTickets().map((ticket) => ticket.id));
  let ticketId;

  do {
    const randomNumber = Math.floor(1000 + Math.random() * 9000);
    ticketId = `VD-${randomNumber}`;
  } while (existingIds.has(ticketId));

  return ticketId;
}

function cleanPreview(text, maxLength = 72) {
  return text.length > maxLength ? `${text.slice(0, maxLength).trim()}...` : text;
}

function getUrgencyClass(urgency) {
  return urgency.toLowerCase().replaceAll(" ", "-");
}

function getStatusClass(status) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(dateString));
}

function normalizeTicketCode(code) {
  return code.trim().toUpperCase().replace("#", "");
}

function hasPotentialPrivateInfo(message) {
  const riskyPatterns = [
    /\b\d{3}-\d{2}-\d{4}\b/, // SSN-like pattern
    /\b\d{9}\b/, // possible SSN/claim-style number
    /\b\d{3}[-.]\d{3}[-.]\d{4}\b/, // phone number
    /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i // email
  ];

  return riskyPatterns.some((pattern) => pattern.test(message));
}

// ================================
// Feedback Helpers
// ================================
function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("show"));

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 240);
  }, 3200);
}

function updateMessageCounter() {
  if (!messageCounter || !messageInput) return;

  const length = messageInput.value.length;
  messageCounter.textContent = `${length} / ${MAX_MESSAGE_LENGTH} characters · minimum ${MIN_MESSAGE_LENGTH}`;

  if (length > 0 && length < MIN_MESSAGE_LENGTH) {
    messageCounter.style.color = "var(--gold)";
  } else if (hasPotentialPrivateInfo(messageInput.value)) {
    messageCounter.style.color = "var(--danger)";
    messageCounter.textContent += " · remove personal identifiers";
  } else {
    messageCounter.style.color = "var(--muted)";
  }
}

// ================================
// Filtering and Rendering
// ================================
function filterTickets(tickets) {
  const selectedCategory = filterCategory.value;
  const selectedStatus = filterStatus.value;
  const searchTerm = searchInput.value.trim().toLowerCase();

  return tickets.filter((ticket) => {
    const categoryMatch = selectedCategory === "All" || ticket.category === selectedCategory;
    const statusMatch = selectedStatus === "All" || ticket.status === selectedStatus;
    const searchableText = `${ticket.id} ${ticket.alias} ${ticket.category} ${ticket.urgency} ${ticket.supportType} ${ticket.message}`.toLowerCase();
    const searchMatch = !searchTerm || searchableText.includes(searchTerm);

    return categoryMatch && statusMatch && searchMatch;
  });
}

function renderResponseArea(ticket, responseArea) {
  if (!ticket.responses.length) {
    responseArea.innerHTML = "";
    return;
  }

  responseArea.innerHTML = ticket.responses.map((response) => `
    <div class="response-bubble">
      <strong>${response.author} response</strong>
      <p>${response.text}</p>
    </div>
  `).join("");
}

function renderTickets() {
  const tickets = getTickets().sort((a, b) => {
    const priority = { "High Priority": 3, Soon: 2, Routine: 1 };
    return priority[b.urgency] - priority[a.urgency] || new Date(b.createdAt) - new Date(a.createdAt);
  });

  const visibleTickets = filterTickets(tickets);
  ticketsContainer.innerHTML = "";
  ticketCount.textContent = `${visibleTickets.length} active ${visibleTickets.length === 1 ? "ticket" : "tickets"}`;

  if (!visibleTickets.length) {
    ticketsContainer.innerHTML = `
      <div class="empty-state">
        <div>
          <strong>No tickets found</strong>
          <p>Create a new anonymous request or load sample tickets to test the dashboard.</p>
        </div>
      </div>
    `;
    return;
  }

  visibleTickets.forEach((ticket) => {
    const clone = ticketTemplate.content.cloneNode(true);
    const card = clone.querySelector(".ticket-card");
    const statusPill = clone.querySelector(".status-pill");
    const responseArea = clone.querySelector(".response-area");
    const statusSelect = clone.querySelector(".status-select");
    const responseInput = clone.querySelector(".response-input");
    const saveButton = clone.querySelector(".save-response");

    clone.querySelector(".ticket-id").textContent = `#${ticket.id}`;
    clone.querySelector(".ticket-title").textContent = cleanPreview(ticket.message);
    clone.querySelector(".ticket-message").textContent = ticket.message;

    statusPill.textContent = ticket.status;
    statusPill.classList.add(getStatusClass(ticket.status));

    clone.querySelector(".ticket-meta").innerHTML = `
      <span>${ticket.category}</span>
      <span class="${getUrgencyClass(ticket.urgency)}">${ticket.urgency}</span>
      <span>${ticket.supportType}</span>
      <span>${ticket.alias || "Anonymous"}</span>
      <span>${formatDate(ticket.createdAt)}</span>
    `;

    renderResponseArea(ticket, responseArea);
    statusSelect.value = ticket.status;

    saveButton.addEventListener("click", () => {
      const tickets = getTickets();
      const ticketToUpdate = tickets.find((item) => item.id === ticket.id);
      const responseText = responseInput.value.trim();

      if (!ticketToUpdate) return;

      ticketToUpdate.status = statusSelect.value;

      if (responseText) {
        ticketToUpdate.responses.push({
          author: "Advocate",
          text: responseText
        });
      }

      saveTickets(tickets);
      renderTickets();
      showToast(`Ticket #${ticket.id} updated.`);
    });

    ticketsContainer.appendChild(card);
  });
}

// ================================
// Anonymous Ticket Lookup
// ================================
function renderLookupResult(ticket) {
  if (!ticket) {
    lookupResult.className = "lookup-result empty-state";
    lookupResult.innerHTML = `
      <div>
        <strong>Ticket not found</strong>
        <p>Check the code and try again. Example format: VD-8391.</p>
      </div>
    `;
    return;
  }

  lookupResult.className = "lookup-result";
  lookupResult.innerHTML = `
    <article class="lookup-card">
      <div class="lookup-card-header">
        <div>
          <span class="ticket-id">#${ticket.id}</span>
          <h3>${ticket.status}</h3>
        </div>
        <span class="status-pill ${getStatusClass(ticket.status)}">${ticket.status}</span>
      </div>
      <div class="ticket-meta">
        <span>${ticket.category}</span>
        <span class="${getUrgencyClass(ticket.urgency)}">${ticket.urgency}</span>
        <span>${ticket.supportType}</span>
        <span>${formatDate(ticket.createdAt)}</span>
      </div>
      <p>${ticket.message}</p>
      <div class="response-area">
        ${ticket.responses.length ? ticket.responses.map((response) => `
          <div class="response-bubble">
            <strong>${response.author} response</strong>
            <p>${response.text}</p>
          </div>
        `).join("") : `
          <div class="response-bubble">
            <strong>No advocate response yet</strong>
            <p>Your ticket is available in the demo queue. In a real app, this area would show secure updates from an advocate.</p>
          </div>
        `}
      </div>
    </article>
  `;
}

// ================================
// Event Listeners
// ================================
ticketForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const message = messageInput.value.trim();

  if (message.length < MIN_MESSAGE_LENGTH) {
    showToast(`Please write at least ${MIN_MESSAGE_LENGTH} characters so an advocate has enough context.`);
    messageInput.focus();
    return;
  }

  if (hasPotentialPrivateInfo(message)) {
    showToast("Please remove possible personal identifiers before submitting this prototype form.");
    messageInput.focus();
    return;
  }

  const newTicket = {
    id: generateTicketId(),
    alias: document.querySelector("#alias").value.trim() || "Anonymous",
    category: document.querySelector("#category").value,
    urgency: document.querySelector("#urgency").value,
    supportType: document.querySelector("#supportType").value,
    message,
    status: "New",
    createdAt: new Date().toISOString(),
    responses: []
  };

  const tickets = getTickets();
  tickets.unshift(newTicket);
  saveTickets(tickets);

  ticketForm.reset();
  updateMessageCounter();
  renderTickets();
  renderLookupResult(newTicket);
  lookupCode.value = newTicket.id;
  showToast(`Anonymous ticket #${newTicket.id} created. Save this code for follow-up.`);
  document.querySelector("#lookup").scrollIntoView({ behavior: "smooth" });
});

lookupForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const code = normalizeTicketCode(lookupCode.value);
  const ticket = getTickets().find((item) => item.id === code);
  renderLookupResult(ticket);
});

[filterCategory, filterStatus, searchInput].forEach((control) => {
  control.addEventListener("input", renderTickets);
});

messageInput.addEventListener("input", updateMessageCounter);

clearBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  renderTickets();
  renderLookupResult(null);
  showToast("Demo tickets cleared.");
});

seedDemoBtn.addEventListener("click", () => {
  saveTickets(demoTickets);
  renderTickets();
  showToast("Sample tickets loaded. Try looking up VD-8391.");
});

// ================================
// Scroll Reveal Animation
// ================================
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

// ================================
// Initial Render
// ================================
updateMessageCounter();
renderTickets();
