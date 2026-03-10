import { showError, clearError, storageGet, storageSet } from "./utils.js";

// DOM elements
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const showRegisterLink = document.getElementById("show-register");
const showLoginLink = document.getElementById("show-login");

// Validation messages
const errorElements = {
    loginEmail: document.getElementById("login-email-error"),
    loginPassword: document.getElementById("login-password-error"),
    registerName: document.getElementById("register-name-error"),
    registerEmail: document.getElementById("register-email-error"),
    registerPassword: document.getElementById("register-password-error"),
};

// Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ===== FORM SWITCHING =====
showRegisterLink.addEventListener("click", (e) => {
    e.preventDefault();
    loginForm.classList.remove("active");
    registerForm.classList.add("active");
    // Clear previous errors
    Object.values(errorElements).forEach((el) => clearError(el));
});

showLoginLink.addEventListener("click", (e) => {
    e.preventDefault();
    registerForm.classList.remove("active");
    loginForm.classList.add("active");
    // Clear previous errors
    Object.values(errorElements).forEach((el) => clearError(el));
});

// ===== REGISTER FORM =====
registerForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const nameEl = document.getElementById("register-name");
    const emailEl = document.getElementById("register-email");
    const passEl = document.getElementById("register-password");

    let valid = true;

    // Validate name
    if (!nameEl.value.trim()) {
        showError(errorElements.registerName, "Name is required");
        valid = false;
    } else if (nameEl.value.trim().length < 2) {
        showError(errorElements.registerName, "Name must be at least 2 characters");
        valid = false;
    } else {
        clearError(errorElements.registerName);
    }

    // Validate email
    if (!emailEl.value.trim()) {
        showError(errorElements.registerEmail, "Email is required");
        valid = false;
    } else if (!emailRegex.test(emailEl.value.trim())) {
        showError(errorElements.registerEmail, "Please enter a valid email");
        valid = false;
    } else {
        clearError(errorElements.registerEmail);
    }

    // Validate password
    if (!passEl.value) {
        showError(errorElements.registerPassword, "Password is required");
        valid = false;
    } else if (passEl.value.length < 6) {
        showError(errorElements.registerPassword, "Password must be at least 6 characters");
        valid = false;
    } else {
        clearError(errorElements.registerPassword);
    }

    // Check for existing user
    const users = storageGet("users") || [];
    if (users.find((u) => u.email === emailEl.value.trim())) {
        showError(errorElements.registerEmail, "Email already registered");
        valid = false;
    }

    if (!valid) return;

    // Create user
    users.push({
        name: nameEl.value.trim(),
        email: emailEl.value.trim(),
        password: passEl.value,
    });

    storageSet("users", users);
    storageSet("currentUser", emailEl.value.trim());

    // Redirect to success page
    window.location.href = "pages/success.html";
});

// ===== LOGIN FORM =====
loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const emailEl = document.getElementById("login-email");
    const passEl = document.getElementById("login-password");

    let valid = true;

    // Validate email
    if (!emailEl.value.trim()) {
        showError(errorElements.loginEmail, "Email is required");
        valid = false;
    } else if (!emailRegex.test(emailEl.value.trim())) {
        showError(errorElements.loginEmail, "Please enter a valid email");
        valid = false;
    } else {
        clearError(errorElements.loginEmail);
    }

    // Validate password
    if (!passEl.value) {
        showError(errorElements.loginPassword, "Password is required");
        valid = false;
    } else {
        clearError(errorElements.loginPassword);
    }

    if (!valid) return;

    // Check credentials
    const users = storageGet("users") || [];
    const user = users.find((u) => u.email === emailEl.value.trim());

    if (!user) {
        showError(errorElements.loginEmail, "Email not found");
        return;
    }

    if (user.password !== passEl.value) {
        showError(errorElements.loginPassword, "Incorrect password");
        return;
    }

    clearError(errorElements.loginEmail);
    clearError(errorElements.loginPassword);

    // Login successful
    storageSet("currentUser", user.email);
    window.location.href = "pages/success.html";
});

// Initialize with login form active
window.addEventListener("load", () => {
    loginForm.classList.add("active");
});
