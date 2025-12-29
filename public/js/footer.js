// Footer HTML oluşturma
const footerHTML = `
<footer class="footer-main">
  <div class="footer-container">
    <div class="footer-top">
      <div class="footer-column footer-brand">
        <h2>SmartClinic UI</h2>
        <p>Comprehensive medical clinic management system providing excellence in healthcare administration and patient care coordination.</p>
        <div class="footer-social">
          <a href="#"><span>Facebook</span></a>
          <a href="#"><span>Twitter</span></a>
          <a href="#"><span>LinkedIn</span></a>
          <a href="#"><span>Instagram</span></a>
        </div>
      </div>

      <div class="footer-column">
        <h3 class="footer-column-title">Quick Links</h3>
        <ul class="footer-links">
          <li><a href="#">Dashboard</a></li>
          <li><a href="#">Patients</a></li>
          <li><a href="#">Appointments</a></li>
          <li><a href="#">Doctors</a></li>
          <li><a href="#">Reports</a></li>
          <li><a href="#">Settings</a></li>
        </ul>
      </div>

      <div class="footer-column">
        <h3 class="footer-column-title">Services</h3>
        <ul class="footer-links">
          <li><a href="#">Patient Management</a></li>
          <li><a href="#">Appointment Scheduling</a></li>
          <li><a href="#">Medical Records</a></li>
          <li><a href="#">Billing & Insurance</a></li>
          <li><a href="#">Telemedicine</a></li>
          <li><a href="#">Analytics</a></li>
        </ul>
      </div>

      <div class="footer-column footer-contact">
        <h3 class="footer-column-title">Contact Us</h3>
        <div class="footer-contact-item">
          <span class="footer-contact-icon">📞</span>
          <span class="footer-contact-text">+1 (234) 567-8900</span>
        </div>
        <div class="footer-contact-item">
          <span class="footer-contact-icon">📧</span>
          <span class="footer-contact-text">info@smartclinic.com</span>
        </div>
        <div class="footer-contact-item">
          <span class="footer-contact-icon">📍</span>
          <span class="footer-contact-text">123 Medical Plaza, New York, NY 10001</span>
        </div>
        <div class="footer-contact-item">
          <span class="footer-contact-icon">⏰</span>
          <span class="footer-contact-text">Mon - Fri: 8:00 AM - 6:00 PM</span>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="footer-bottom-left">
        <p>&copy; 2025 SmartClinic UI. All rights reserved.</p>
      </div>
      <div class="footer-bottom-center">
        <ul class="footer-legal-links">
          <li><a href="#">Privacy Policy</a></li>
          <li><a href="#">Terms of Service</a></li>
          <li><a href="#">HIPAA Compliance</a></li>
          <li><a href="#">Cookie Policy</a></li>
        </ul>
      </div>
      <div class="footer-bottom-right">
        <div class="footer-badge">
          <span>HIPAA Secure</span>
        </div>
      </div>
    </div>
  </div>
</footer>
`;

// Footer'ı DOM'a ekleme
document.getElementById('footer-container').innerHTML = footerHTML;
