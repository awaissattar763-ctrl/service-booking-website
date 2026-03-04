// Global App logic, Toast Notification, Auth State Management

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icon = type === 'success' ? '<i class="fa-solid fa-circle-check text-green-500 text-xl"></i>' : '<i class="fa-solid fa-circle-exclamation text-red-500 text-xl"></i>';

    toast.innerHTML = `
        ${icon}
        <div class="font-medium text-slate-800">${message}</div>
    `;

    container.appendChild(toast);

    // Trigger animation
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    // Auto remove
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

// Mobile Menu Toggle
document.addEventListener('DOMContentLoaded', () => {
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    updateNavigation();
});

// Auth System
function getUser() {
    const userStr = localStorage.getItem('servicehub_user');
    if (!userStr) return null;
    try {
        return JSON.parse(userStr);
    } catch {
        return null;
    }
}

function setUser(user) {
    localStorage.setItem('servicehub_user', JSON.stringify(user));
    updateNavigation();
}

function logout() {
    localStorage.removeItem('servicehub_user');
    showToast('Logged out successfully');
    setTimeout(() => {
        window.location.href = '/login.html';
    }, 1000);
}

// Update UI based on auth state
function updateNavigation() {
    const user = getUser();
    const navLinks = document.getElementById('nav-links');
    const mobileNavLinks = document.getElementById('mobile-nav-links');

    if (!navLinks) return;

    const currentPath = window.location.pathname;

    let desktopHtml = `
        <a href="/" class="text-slate-600 hover:text-blue-600 font-medium transition-colors">Home</a>
        <a href="/services.html" class="text-slate-600 hover:text-blue-600 font-medium transition-colors">Services</a>
    `;

    let mobileHtml = `
        <a href="/" class="block px-3 py-2 text-base font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50 rounded-md">Home</a>
        <a href="/services.html" class="block px-3 py-2 text-base font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50 rounded-md">Services</a>
    `;

    if (user) {
        const dashLink = user.role === 'admin' ? '/admin.html' : '/dashboard.html';
        const dashText = user.role === 'admin' ? 'Admin Panel' : 'Dashboard';

        desktopHtml += `
            <a href="${dashLink}" class="text-slate-600 hover:text-blue-600 font-medium transition-colors">${dashText}</a>
            <div class="flex items-center gap-4 pl-4 border-l border-slate-200">
                <span class="text-sm font-semibold text-slate-900"><i class="fa-solid fa-user-circle mr-1 text-blue-500"></i> ${user.name}</span>
                <button onclick="logout()" class="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors">Logout</button>
            </div>
        `;

        mobileHtml += `
            <a href="${dashLink}" class="block px-3 py-2 text-base font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50 rounded-md">${dashText}</a>
            <button onclick="logout()" class="w-full text-left block px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50 rounded-md">Logout</button>
        `;
    } else {
        desktopHtml += `
            <div class="flex items-center gap-3 pl-4 border-l border-slate-200">
                <a href="/login.html" class="font-medium text-slate-600 hover:text-blue-600 transition-colors">Login</a>
                <a href="/login.html?tab=signup" class="px-5 py-2 font-medium bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm shadow-blue-500/30">Sign Up</a>
            </div>
        `;

        mobileHtml += `
            <a href="/login.html" class="block px-3 py-2 text-base font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50 rounded-md">Login / Sign Up</a>
        `;
    }

    navLinks.innerHTML = desktopHtml;
    if (mobileNavLinks) mobileNavLinks.innerHTML = mobileHtml;
}
