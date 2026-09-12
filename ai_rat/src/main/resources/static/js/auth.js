// Camard AI - Authentication JavaScript

// API Base URL
const API_BASE_URL = '/api';

// DOM Elements
const loginForm = document.getElementById('loginForm');
const loginBtn = document.getElementById('loginBtn');
const togglePasswordBtn = document.getElementById('togglePassword');
const passwordInput = document.getElementById('password');

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initializeAuth();
});

function initializeAuth() {
    // Setup form submission
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Setup password toggle
    if (togglePasswordBtn && passwordInput) {
        togglePasswordBtn.addEventListener('click', togglePassword);
    }
    
    // Auto-hide alerts after 5 seconds
    setTimeout(() => {
        const alerts = document.querySelectorAll('.alert');
        alerts.forEach(alert => {
            if (alert.classList.contains('alert-danger') || alert.classList.contains('alert-success')) {
                alert.style.transition = 'opacity 0.5s ease';
                alert.style.opacity = '0';
                setTimeout(() => alert.remove(), 500);
            }
        });
    }, 5000);
}

// Handle Login Form Submission
async function handleLogin(event) {
    event.preventDefault();
    
    const formData = new FormData(loginForm);
    const loginData = {
        email: formData.get('email'),
        password: formData.get('password')
    };
    
    // Validate inputs
    if (!validateEmail(loginData.email)) {
        showAlert('Please enter a valid email address', 'error');
        return;
    }
    
    if (!loginData.password || loginData.password.length < 6) {
        showAlert('Password must be at least 6 characters', 'error');
        return;
    }
    
    // Show loading state
    setLoginLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(loginData)
        });
        
        const result = await response.json();
        
        if (response.ok && result.success) {
            // Store JWT token
            localStorage.setItem('camard_token', result.data.token);
            localStorage.setItem('camard_user', JSON.stringify(result.data));
            
            showAlert('Login successful! Redirecting...', 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 1500);
            
        } else {
            showAlert(result.message || 'Login failed. Please check your credentials.', 'error');
        }
        
    } catch (error) {
        console.error('Login error:', error);
        showAlert('Network error. Please try again later.', 'error');
    } finally {
        setLoginLoading(false);
    }
}

// Toggle Password Visibility
function togglePassword() {
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
    
    const icon = togglePasswordBtn.querySelector('i');
    icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
}

// Set Loading State
function setLoginLoading(loading) {
    const btnText = loginBtn.querySelector('.btn-text');
    const btnSpinner = loginBtn.querySelector('.btn-spinner');
    
    if (loading) {
        btnText.classList.add('d-none');
        btnSpinner.classList.remove('d-none');
        loginBtn.disabled = true;
        loginBtn.textContent = '';
        loginBtn.appendChild(btnSpinner);
        loginBtn.insertAdjacentText('beforeend', ' Signing in...');
    } else {
        btnText.classList.remove('d-none');
        btnSpinner.classList.add('d-none');
        loginBtn.disabled = false;
        loginBtn.textContent = '';
        loginBtn.appendChild(btnText);
    }
}

// Show Alert Message
function showAlert(message, type = 'info') {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());
    
    const alertClass = type === 'error' ? 'alert-danger' : 
                      type === 'success' ? 'alert-success' : 
                      type === 'warning' ? 'alert-warning' : 'alert-info';
    
    const alertIcon = type === 'error' ? 'fas fa-exclamation-triangle' :
                     type === 'success' ? 'fas fa-check-circle' :
                     type === 'warning' ? 'fas fa-exclamation-circle' : 'fas fa-info-circle';
    
    const alertHtml = `
        <div class="alert ${alertClass} alert-dismissible fade show animate-fade-in-up" role="alert">
            <i class="${alertIcon} me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    loginForm.insertAdjacentHTML('beforebegin', alertHtml);
}

// Validate Email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Fill Demo Credentials
function fillDemo(email, password) {
    document.getElementById('email').value = email;
    document.getElementById('password').value = password;
    
    // Add visual feedback
    const inputs = [document.getElementById('email'), document.getElementById('password')];
    inputs.forEach(input => {
        input.classList.add('bg-light');
        setTimeout(() => input.classList.remove('bg-light'), 1000);
    });
}

// Check if user is already logged in
function checkAuthStatus() {
    const token = localStorage.getItem('camard_token');
    if (token && window.location.pathname === '/login') {
        // User is already logged in, redirect to dashboard
        window.location.href = '/dashboard';
    }
}

// Logout function
function logout() {
    localStorage.removeItem('camard_token');
    localStorage.removeItem('camard_user');
    window.location.href = '/login';
}

// Call auth check on page load
checkAuthStatus();