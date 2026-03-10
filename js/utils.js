/* utilities for the application */

/**
 * format a Date object as YYYY-MM-DD HH:MM
 * @param {Date} d
 */
export function formatDate(d) {
    const pad = (n) => (n < 10 ? "0" + n : n);
    return (
        d.getFullYear() +
        "-" +
        pad(d.getMonth() + 1) +
        "-" +
        pad(d.getDate()) +
        " " +
        pad(d.getHours()) +
        ":" +
        pad(d.getMinutes())
    );
}

/**
 * simple error display helper
 * @param {HTMLElement} element
 * @param {string} message
 */
export function showError(element, message) {
    element.textContent = message;
}

/**
 * clear error message
 * @param {HTMLElement} element
 */
export function clearError(element) {
    element.textContent = "";
}

/**
 * helper for accessing localStorage with json
 */
export function storageGet(key) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    } catch (e) {
        console.error("storageGet error", e);
        return null;
    }
}

export function storageSet(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.error("storageSet error", e);
    }
}
