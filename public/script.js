// ================================
// INITIALIZATION
// ================================
window.addEventListener('load', () => {
  protectDashboard();
  displaySessionInfo();
});

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      authenticateUser();
    });
  }

  setupDarkMode();
  setupSystemForms();

  const ninInput = document.getElementById('ninInput');
  if (ninInput) {
    ninInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.toUpperCase();
    });
  }
});

// ================================
// AUTHENTICATION
// ================================
async function authenticateUser() {
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  if (!usernameInput || !passwordInput) return;

  const credentials = {
    username: usernameInput.value.trim(),
    password: passwordInput.value.trim(),
  };

  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem(
        'currentSession',
        JSON.stringify({
          username: data.username,
          role: data.role,
        })
      );
      showToast(`Welcome, ${data.username}!`, 'success');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1000);
    } else {
      showToast(data.error || 'Invalid Credentials', 'error');
    }
  } catch (err) {
    showToast('Connection failed. Is the server running?', 'error');
  }
}

// ================================
// UI & ROLE CONTROL
// ================================
function displaySessionInfo() {
  const sessionStr = localStorage.getItem('currentSession');
  if (!sessionStr || !window.location.pathname.includes('dashboard.html'))
    return;

  const session = JSON.parse(sessionStr);
  const info = document.getElementById('sessionInfo');
  if (info) info.textContent = `${session.username} (${session.role})`;

  const procurementForm = document.getElementById('procurement');
  const salesForm = document.getElementById('sales');
  const creditForm = document.getElementById('credit');
  const reportSection = document.getElementById('directorReport');

  // Business Rules Implementation
  if (session.role === 'Sales Agent') {
    if (procurementForm) procurementForm.remove();
    if (reportSection) reportSection.remove();
  } else if (session.role === 'Director') {
    if (procurementForm) procurementForm.remove();
    if (salesForm) salesForm.remove();
    if (creditForm) creditForm.remove();
    if (reportSection) {
      reportSection.style.display = 'block';
      loadDirectorReport();
    }
  }
}

async function loadDirectorReport() {
  const token = localStorage.getItem('token');
  try {
    const response = await fetch(
      'http://localhost:3000/api/reports/aggregated',
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    const data = await response.json();

    document.getElementById('totalCash').textContent =
      data.summary.totalCash.toLocaleString();
    document.getElementById('totalCredit').textContent =
      data.summary.totalCredit.toLocaleString();

    const tableBody = document.getElementById('stockTableBody');
    tableBody.innerHTML = '';
    data.stock.forEach((item) => {
      const status =
        item.currentTonnage <= 0
          ? '❌ Out'
          : item.currentTonnage < 500
            ? '🔴 Low'
            : '🟢 OK';
      tableBody.innerHTML += `
                <tr>
                    <td>${item.produceName}</td>
                    <td>${item.branch}</td>
                    <td>${item.currentTonnage} kg</td>
                    <td>${status}</td>
                </tr>`;
    });
    checkLowStock(data.stock);
  } catch (err) {
    console.error('Report Load Error:', err);
  }
}

// ================================
// FORM HANDLING
// ================================
function setupSystemForms() {
  const forms = document.querySelectorAll('#procurement, #sales, #credit');
  forms.forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      // Proposal Validation: NIN length
      if (form.id === 'credit') {
        const nin = form.querySelector('[name="nin"]').value;
        if (nin.length !== 14)
          return showToast('NIN must be 14 characters', 'error');
      }
      await handleFormSubmit(form);
    });
  });
}

async function handleFormSubmit(form) {
  const token = localStorage.getItem('token');
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  try {
    const response = await fetch(`http://localhost:3000/api/${form.id}/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      playSuccessAnimation();
      showToast('Record saved successfully!', 'success');
      form.reset();
      const session = JSON.parse(localStorage.getItem('currentSession'));
      if (session?.role === 'Director') loadDirectorReport();
    } else {
      const err = await response.json();
      showToast(err.error || 'Submission failed', 'error');
    }
  } catch (err) {
    showToast('Server connection error', 'error');
  }
}

// ================================
// UTILITIES
// ================================
function checkLowStock(stockItems) {
  const alertBox = document.getElementById('stockAlerts');
  const alertMsg = document.getElementById('alertMessage');
  const lowStock = stockItems.filter((i) => i.currentTonnage < 500);
  if (lowStock.length > 0) {
    alertBox.style.display = 'block';
    alertMsg.textContent = lowStock
      .map((i) => `${i.produceName} (${i.branch})`)
      .join(', ');
  } else {
    alertBox.style.display = 'none';
  }
}

function protectDashboard() {
  if (
    window.location.pathname.endsWith('dashboard.html') &&
    !localStorage.getItem('token')
  ) {
    window.location.href = 'login.html';
  }
}

function logout() {
  localStorage.clear();
  window.location.href = 'login.html';
}

function showToast(msg, type) {
  const container = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  container.appendChild(t);
  setTimeout(() => t.remove(), 4000);
}

function setupDarkMode() {
  const btn = document.getElementById('darkModeToggle');
  if (localStorage.getItem('theme') === 'dark')
    document.body.classList.add('dark-mode');
  btn?.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem(
      'theme',
      document.body.classList.contains('dark-mode') ? 'dark' : 'light'
    );
  });
}

function filterForms() {
  const query = document.getElementById('globalSearch').value.toLowerCase();
  ['procurement', 'sales', 'credit'].forEach((id) => {
    const el = document.getElementById(id);
    if (el)
      el.style.display = el.innerText.toLowerCase().includes(query)
        ? ''
        : 'none';
  });
}
