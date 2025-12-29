function toggleForm() {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const formTitle = document.getElementById('form-title');

  loginForm.classList.toggle('active');
  registerForm.classList.toggle('active');

  if (loginForm.classList.contains('active')) {
    formTitle.textContent = 'Giriş Yap';
  } else {
    formTitle.textContent = 'Kayıt Ol';
  }
}
