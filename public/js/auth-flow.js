/* ===========================================================
   Uzun Klinik - Auth Flow (Güncellenmiş Rotalar)
   =========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");

  /* ------------------ LOGIN İŞLEMİ ------------------ */
  if (loginForm) {
    const errorBox = document.createElement("p");
    errorBox.id = "login-error";
    errorBox.style.color = "red";
    errorBox.style.fontSize = "14px";
    errorBox.style.marginTop = "10px";
    errorBox.style.display = "none";
    loginForm.appendChild(errorBox);

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const email = loginForm.querySelector('input[type="email"]').value.trim();
      const password = loginForm.querySelector('input[type="password"]').value.trim();

      // Basit örnek kullanıcılar:
      const users = [
        { email: "admin@uzunklinik.com", password: "12345", role: "admin" },
        { email: "hasta@uzunklinik.com", password: "12345", role: "hasta" }
      ];

      const foundUser = users.find(
        (u) => u.email === email && u.password === password
      );

      if (foundUser) {
        localStorage.setItem("loggedInUser", foundUser.email);
        localStorage.setItem("userRole", foundUser.role);

        const roleName = foundUser.role === "admin" ? "Admin" : "Hasta";
        showToast(`Hoş geldiniz, ${roleName}! Yönlendiriliyorsunuz...`);

        setTimeout(() => {
          if (foundUser.role === "admin") {
            // DÜZELTİLEN KISIM: index.html yerine /admin
            window.location.href = "/admin"; 
          } else {
            // DÜZELTİLEN KISIM: hasta.html yerine /hasta
            window.location.href = "/hasta"; 
          }
        }, 1500);
      } else {
        errorBox.textContent = "Geçersiz kimlik bilgileri.";
        errorBox.style.display = "block";
      }
    });
  }

  /* ------------------ ÇIKIŞ İŞLEMİ (LOGOUT) ------------------ */
  const logoutBtn = document.querySelector(".logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      // Eğer link href="/" ise varsayılan davranışı engelleme, direkt gitsin
      if(logoutBtn.getAttribute('href') !== '/') {
          e.preventDefault();
      }
      
      localStorage.removeItem("loggedInUser");
      localStorage.removeItem("userRole");
      showToast("Oturum kapatılıyor...");
      
      setTimeout(() => {
        window.location.href = "/auth"; // auth.html yerine /auth
      }, 1000);
    });
  }

  /* ------------------ PANEL KORUMA (URL KONTROLÜ) ------------------ */
  const currentPath = window.location.pathname;
  
  // Eğer admin veya hasta sayfasındaysak ve giriş yapılmamışsa at
  if (currentPath === "/admin" || currentPath === "/hasta") {
    const user = localStorage.getItem("loggedInUser");
    const role = localStorage.getItem("userRole");

    if (!user) {
      window.location.href = "/auth"; // Giriş sayfasına at
    } else {
      // Admin sayfasına hasta girmeye çalışırsa engelle
      if (currentPath === "/admin" && role !== "admin") {
          window.location.href = "/hasta";
      }
      
      showLoadingOverlay();
      setTimeout(() => {
        hideLoadingOverlay();
      }, 800);
    }
  }
});

/* ===========================================================
   UI YARDIMCI FONKSİYONLAR
   =========================================================== */

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast-message";
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add("show"), 100);
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 500);
  }, 2500);
}

function showLoadingOverlay() {
  // Eğer zaten varsa tekrar ekleme
  if(document.querySelector(".loading-overlay")) return;
  
  const overlay = document.createElement("div");
  overlay.className = "loading-overlay";
  overlay.innerHTML = `<div class="loader"></div><p>Yükleniyor...</p>`;
  document.body.appendChild(overlay);
}

function hideLoadingOverlay() {
  const overlay = document.querySelector(".loading-overlay");
  if (overlay) overlay.remove();
}