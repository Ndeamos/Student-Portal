// Authentication utility functions for the Student Portal

// Function to save user data to localStorage
function saveUserData(userData) {
    try {
        // Save current user data
        localStorage.setItem('currentUser', JSON.stringify(userData));

        // Save to users array
        let users = JSON.parse(localStorage.getItem('users') || '[]');

        // Check if user already exists and update, otherwise add new
        const existingUserIndex = users.findIndex(u => u.studentId === userData.studentId);
        if (existingUserIndex !== -1) {
            users[existingUserIndex] = userData;
        } else {
            users.push(userData);
        }

        localStorage.setItem('users', JSON.stringify(users));
        return true;
    } catch (error) {
        console.error('Error saving user data:', error);
        return false;
    }
}

// Function to get current user data
function getCurrentUser() {
    try {
        const userData = localStorage.getItem('currentUser');
        return userData ? JSON.parse(userData) : null;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

// Function to check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('currentUser') !== null;
}

// Function to check if user is a student
function isStudent() {
    const user = getCurrentUser();
    return user && (user.userType === 'student' || !user.userType);
}

// Function to check if user is a super user (admin/instructor)
function isSuper() {
    const user = getCurrentUser();
    return user && user.userType === 'super';
}

// Function to get the user type
function getUserType() {
    const user = getCurrentUser();
    return user ? (user.userType || 'student') : null;
}

// Function to log out
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Function to require authentication - redirects to login if not authenticated
function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Function to require super user access - redirects to dashboard if not super
function requireSuper() {
    if (!requireAuth()) return false;

    if (!isSuper()) {
        window.location.href = 'dashboard.html';
        return false;
    }
    return true;
}

// Function to require student access - redirects to admin portal if not student
function requireStudent() {
    if (!requireAuth()) return false;

    if (!isStudent()) {
        window.location.href = 'admin_portal.html';
        return false;
    }
    return true;
}

// Function to update dashboard user info
function updateDashboardUserInfo(user) {
    if (!user) return;

    const fullNameEl = document.getElementById('userFullName');
    const programEl = document.getElementById('userProgram');
    const academicYearEl = document.getElementById('userAcademicYear');
    const studentIdEl = document.getElementById('userStudentId');
    const userTypeEl = document.getElementById('userType');

    if (fullNameEl) fullNameEl.textContent = user.fullName || 'User';
    if (programEl) programEl.textContent = user.program || '';
    if (studentIdEl) studentIdEl.textContent = user.studentId || '';
    if (userTypeEl) userTypeEl.textContent = user.userType === 'super' ? 'Administrator' : 'Student';
    if (academicYearEl) {
        academicYearEl.textContent = user.academicYear && user.semester
            ? `${user.academicYear} - ${user.semester}`
            : '';
    }
}

// Function to initialize auth related functionality
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = getCurrentUser();

    // Update UI based on authentication status
    const loginLink = document.getElementById('loginLink');
    const logoutLink = document.getElementById('logoutLink');
    const profileLink = document.getElementById('profileLink');
    const logoutBtn = document.getElementById('logoutBtn');

    if (isLoggedIn()) {
        if (loginLink) loginLink.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'block';
        if (profileLink) profileLink.style.display = 'block';

        // Update user info in the UI if on dashboard or profile
        if (document.body.classList.contains('dashboard-page') ||
            document.body.classList.contains('profile-page')) {
            updateDashboardUserInfo(currentUser);
        }
    } else {
        if (loginLink) loginLink.style.display = 'block';
        if (logoutLink) logoutLink.style.display = 'none';
        if (profileLink) profileLink.style.display = 'none';
    }

    // Add logout functionality to logout link
    if (logoutLink) {
        logoutLink.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }

    // Add logout functionality to logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }

    // Handle logout links with class 'logout-link'
    const logoutLinks = document.querySelectorAll('.logout-link, [data-action="logout"]');
    logoutLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    });
});
