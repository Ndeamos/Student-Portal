// registered-courses.js - Manages registered courses with edit functionality

// Configuration
const EDIT_DEADLINE_DAYS = 7; // Number of days after registration that editing is allowed

// Global variables
let registeredCourses = [];
let currentRegistration = null;
let currentUser = null;

// Initialize the page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (!currentUser.studentId) {
        window.location.href = 'login.html';
        return;
    }

    // Load registered courses
    loadRegisteredCourses();

    // Set up event listeners
    setupEventListeners();
});

// Set up event listeners
function setupEventListeners() {
    // Print button
    const printBtn = document.getElementById('printCoursesBtn');
    if (printBtn) {
        printBtn.addEventListener('click', handlePrint);
    }

    // View Form B button
    const viewFormBBtn = document.getElementById('viewFormBBtn');
    if (viewFormBBtn) {
        viewFormBBtn.addEventListener('click', () => {
            window.location.href = 'form-b.html';
        });
    }

    // Add more courses button
    const addCoursesBtn = document.getElementById('addCoursesBtn');
    if (addCoursesBtn) {
        addCoursesBtn.addEventListener('click', () => {
            window.location.href = 'courses.html';
        });
    }
}

// Calculate if editing is still allowed
function isEditingAllowed(registration) {
    if (!registration || !registration.registeredAt) return false;

    const registrationDate = new Date(registration.registeredAt);
    const deadline = new Date(registrationDate);
    deadline.setDate(deadline.getDate() + EDIT_DEADLINE_DAYS);

    return new Date() < deadline;
}

// Get time remaining for editing
function getTimeRemaining(registration) {
    if (!registration || !registration.registeredAt) return null;

    const registrationDate = new Date(registration.registeredAt);
    const deadline = new Date(registrationDate);
    deadline.setDate(deadline.getDate() + EDIT_DEADLINE_DAYS);

    const now = new Date();
    const diff = deadline - now;

    if (diff <= 0) return null;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    return { days, hours, minutes, deadline };
}

// Load registered courses from localStorage
function loadRegisteredCourses() {
    try {
        const tbody = document.getElementById('registeredCoursesBody');
        const noCoursesMessage = document.getElementById('noCoursesMessage');

        if (tbody) tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 20px;">Loading your registered courses...</td></tr>';

        // Get registered courses from localStorage
        const savedRegistrations = JSON.parse(localStorage.getItem('registeredCourses') || '[]');

        // Filter registrations for current user
        const userRegistrations = savedRegistrations.filter(r => r.studentId === currentUser.studentId);

        if (userRegistrations.length > 0) {
            // Get the most recent registration
            currentRegistration = userRegistrations[userRegistrations.length - 1];
            registeredCourses = currentRegistration.courses || [];

            if (registeredCourses.length > 0) {
                displayRegisteredCourses();
                updateDeadlineInfo();
                return;
            }
        }

        // No courses found
        if (tbody) tbody.innerHTML = '';
        if (noCoursesMessage) {
            noCoursesMessage.style.display = 'block';
            noCoursesMessage.innerHTML = `
                <i class="fas fa-info-circle" style="font-size: 48px; color: #3498db; margin-bottom: 15px;"></i>
                <p>No registered courses found.</p>
                <button onclick="window.location.href='courses.html'" class="btn btn-primary" style="margin-top: 15px;">
                    <i class="fas fa-plus"></i> Register Courses
                </button>
            `;
        }

        // Hide deadline info
        const deadlineInfo = document.getElementById('deadlineInfo');
        if (deadlineInfo) deadlineInfo.style.display = 'none';

    } catch (error) {
        console.error('Error loading registered courses:', error);
        showNotification('Error loading registered courses. Please try again.', 'error');
    }
}

// Update deadline information display
function updateDeadlineInfo() {
    const deadlineInfo = document.getElementById('deadlineInfo');
    if (!deadlineInfo || !currentRegistration) return;

    const timeRemaining = getTimeRemaining(currentRegistration);
    const canEdit = isEditingAllowed(currentRegistration);

    if (canEdit && timeRemaining) {
        deadlineInfo.style.display = 'block';
        deadlineInfo.className = 'deadline-info editable';
        deadlineInfo.innerHTML = `
            <div class="deadline-icon">
                <i class="fas fa-clock"></i>
            </div>
            <div class="deadline-content">
                <h4>Edit Period Active</h4>
                <p>You can modify your course registration until <strong>${timeRemaining.deadline.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong></p>
                <div class="countdown">
                    <span class="countdown-item"><strong>${timeRemaining.days}</strong> days</span>
                    <span class="countdown-item"><strong>${timeRemaining.hours}</strong> hours</span>
                    <span class="countdown-item"><strong>${timeRemaining.minutes}</strong> minutes</span>
                    remaining
                </div>
            </div>
        `;
    } else {
        deadlineInfo.style.display = 'block';
        deadlineInfo.className = 'deadline-info locked';
        deadlineInfo.innerHTML = `
            <div class="deadline-icon">
                <i class="fas fa-lock"></i>
            </div>
            <div class="deadline-content">
                <h4>Registration Locked</h4>
                <p>The edit period has ended. Your course registration is now final.</p>
                <p>Contact administration if you need to make changes.</p>
            </div>
        `;
    }
}

// Display registered courses in the table
function displayRegisteredCourses() {
    const tbody = document.getElementById('registeredCoursesBody');
    const noCoursesMessage = document.getElementById('noCoursesMessage');

    if (!tbody) return;

    tbody.innerHTML = '';

    if (!Array.isArray(registeredCourses) || registeredCourses.length === 0) {
        if (noCoursesMessage) {
            noCoursesMessage.style.display = 'block';
        }
        return;
    }

    if (noCoursesMessage) noCoursesMessage.style.display = 'none';

    const canEdit = isEditingAllowed(currentRegistration);

    // Add each course to the table
    registeredCourses.forEach((course, index) => {
        if (!course || (!course.code && !course.title)) return;

        const row = document.createElement('tr');
        const status = course.status || 'pending';
        const statusClass = getStatusClass(status);

        row.innerHTML = `
            <td><strong>${course.code || 'N/A'}</strong></td>
            <td>${course.title || 'Untitled Course'}</td>
            <td class="text-center">${course.credits || '0'}</td>
            <td><span class="status-badge ${statusClass}">${formatStatus(status)}</span></td>
            <td class="actions-cell">
                ${canEdit ? `
                    <button class="btn btn-sm btn-danger remove-course-btn" data-index="${index}" title="Remove course">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                ` : `
                    <span class="text-muted"><i class="fas fa-lock"></i></span>
                `}
            </td>
        `;

        tbody.appendChild(row);
    });

    // Add event listeners for remove buttons
    if (canEdit) {
        document.querySelectorAll('.remove-course-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                removeCourse(index);
            });
        });
    }

    // Add summary row
    const totalCredits = registeredCourses.reduce((sum, course) => sum + (parseInt(course.credits) || 0), 0);
    const summaryRow = document.createElement('tr');
    summaryRow.className = 'summary-row';
    summaryRow.innerHTML = `
        <td colspan="2" style="text-align: right; font-weight: bold;">Total Credits:</td>
        <td class="text-center" style="font-weight: bold; color: #2c3e50;">${totalCredits}</td>
        <td colspan="2"></td>
    `;
    tbody.appendChild(summaryRow);

    // Update stats
    updateStats(registeredCourses, totalCredits);
}

// Update registration stats
function updateStats(courses, totalCredits) {
    const totalCoursesEl = document.getElementById('totalCourses');
    const totalCreditsEl = document.getElementById('totalCredits');
    const registrationStatusEl = document.getElementById('registrationStatusText');

    if (totalCoursesEl) totalCoursesEl.textContent = courses.length;
    if (totalCreditsEl) totalCreditsEl.textContent = totalCredits;
    if (registrationStatusEl) {
        registrationStatusEl.textContent = currentRegistration.status === 'approved' ? 'Approved' : 'Pending';
    }
}

// Remove a course from registration
function removeCourse(index) {
    if (!isEditingAllowed(currentRegistration)) {
        showNotification('The edit period has ended. You cannot modify your registration.', 'error');
        return;
    }

    const course = registeredCourses[index];
    if (!course) return;

    if (!confirm(`Are you sure you want to remove "${course.code} - ${course.title}" from your registration?`)) {
        return;
    }

    // Remove course from array
    registeredCourses.splice(index, 1);

    // Update the registration in localStorage
    updateRegistrationInStorage();

    // Refresh display
    displayRegisteredCourses();
    updateDeadlineInfo();

    showNotification(`${course.code} has been removed from your registration.`, 'success');
}

// Update registration in localStorage
function updateRegistrationInStorage() {
    const savedRegistrations = JSON.parse(localStorage.getItem('registeredCourses') || '[]');

    // Find and update the current registration
    const index = savedRegistrations.findIndex(r =>
        r.studentId === currentUser.studentId &&
        r.registeredAt === currentRegistration.registeredAt
    );

    if (index !== -1) {
        savedRegistrations[index].courses = registeredCourses;
        savedRegistrations[index].totalCredits = registeredCourses.reduce((sum, c) => sum + (c.credits || 0), 0);
        savedRegistrations[index].lastModified = new Date().toISOString();
        localStorage.setItem('registeredCourses', JSON.stringify(savedRegistrations));
        currentRegistration = savedRegistrations[index];
    }
}

// Get status class for badge
function getStatusClass(status) {
    const statusMap = {
        'registered': 'status-registered',
        'pending': 'status-pending',
        'approved': 'status-approved',
        'rejected': 'status-rejected'
    };
    return statusMap[status.toLowerCase()] || 'status-pending';
}

// Format status for display
function formatStatus(status) {
    const statusMap = {
        'registered': 'Registered',
        'pending': 'Pending',
        'approved': 'Approved',
        'rejected': 'Rejected'
    };
    return statusMap[status.toLowerCase()] || status;
}

// Handle print functionality
function handlePrint() {
    window.print();
}

// Show notification
function showNotification(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast-notification ${type}`;
    toast.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Add styles
const styles = document.createElement('style');
styles.textContent = `
    .deadline-info {
        display: flex;
        align-items: flex-start;
        gap: 15px;
        padding: 20px;
        border-radius: 10px;
        margin-bottom: 20px;
    }

    .deadline-info.editable {
        background: linear-gradient(135deg, #d4edda, #c3e6cb);
        border-left: 4px solid #28a745;
    }

    .deadline-info.locked {
        background: linear-gradient(135deg, #f8d7da, #f5c6cb);
        border-left: 4px solid #dc3545;
    }

    .deadline-icon {
        font-size: 32px;
    }

    .deadline-info.editable .deadline-icon {
        color: #28a745;
    }

    .deadline-info.locked .deadline-icon {
        color: #dc3545;
    }

    .deadline-content h4 {
        margin: 0 0 5px 0;
        font-size: 1.1em;
    }

    .deadline-content p {
        margin: 5px 0;
        color: #555;
    }

    .countdown {
        margin-top: 10px;
        font-size: 0.95em;
    }

    .countdown-item {
        background: rgba(255,255,255,0.7);
        padding: 4px 10px;
        border-radius: 4px;
        margin-right: 5px;
    }

    .btn-sm {
        padding: 5px 10px;
        font-size: 12px;
    }

    .btn-danger {
        background-color: #dc3545;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        transition: background-color 0.2s;
    }

    .btn-danger:hover {
        background-color: #c82333;
    }

    .actions-cell {
        text-align: center;
        width: 80px;
    }

    .status-badge {
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 500;
    }

    .status-pending {
        background: #fff3cd;
        color: #856404;
    }

    .status-approved, .status-registered {
        background: #d4edda;
        color: #155724;
    }

    .status-rejected {
        background: #f8d7da;
        color: #721c24;
    }

    .summary-row {
        background: #f8f9fa;
        border-top: 2px solid #dee2e6;
    }

    .stats-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 15px;
        margin-bottom: 20px;
    }

    .stat-card {
        background: white;
        border-radius: 10px;
        padding: 20px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        text-align: center;
    }

    .stat-card .stat-value {
        font-size: 2em;
        font-weight: bold;
        color: #2c3e50;
    }

    .stat-card .stat-label {
        color: #777;
        font-size: 0.9em;
        margin-top: 5px;
    }

    .toast-notification {
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 8px;
        color: white;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        opacity: 0;
        transform: translateY(20px);
        transition: opacity 0.3s, transform 0.3s;
    }

    .toast-notification.show {
        opacity: 1;
        transform: translateY(0);
    }

    .toast-notification.success {
        background: linear-gradient(135deg, #28a745, #218838);
    }

    .toast-notification.error {
        background: linear-gradient(135deg, #dc3545, #c82333);
    }

    .toast-notification.info {
        background: linear-gradient(135deg, #17a2b8, #138496);
    }
`;
document.head.appendChild(styles);

// Make functions available globally
window.loadRegisteredCourses = loadRegisteredCourses;
window.removeCourse = removeCourse;
