// === Mobil menü kontrolü ===
const menuBtn = document.getElementById('menu-toggle');
const sidebar = document.getElementById('sidebar');

menuBtn.addEventListener('click', () => {
  sidebar.classList.toggle('open');
});

// === Dashboard Verileri ===
function randomizeDashboardData() {
  // Kartlara rastgele veriler ata
  document.getElementById('todayAppointments').textContent = Math.floor(Math.random() * 50) + 10;
  document.getElementById('pendingAppointments').textContent = Math.floor(Math.random() * 30) + 5;
  document.getElementById('totalPatients').textContent = Math.floor(Math.random() * 900) + 100;
  document.getElementById('totalDoctors').textContent = Math.floor(Math.random() * 50) + 10;

  // Bar chart oluştur
  const chartContainer = document.getElementById('barChart');
  chartContainer.innerHTML = '';

  const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  days.forEach(day => {
    const value = Math.floor(Math.random() * 50) + 10;
    const bar = document.createElement('div');
    bar.classList.add('bar');
    bar.innerHTML = `
      <small>${value}</small>
      <div class="bar-fill" style="height:${value * 2}px"></div>
      <span>${day}</span>
    `;
    chartContainer.appendChild(bar);
  });
}

// Sayfa yüklendiğinde verileri ata
window.addEventListener('load', randomizeDashboardData);
