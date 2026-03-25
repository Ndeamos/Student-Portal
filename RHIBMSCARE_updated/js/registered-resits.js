// registered-resits.js
document.addEventListener('DOMContentLoaded', function() {
    // Profile Dropdown Functionality
    // Get current user data
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    // Set user info in the dropdown
    if (document.getElementById('userName')) {
        document.getElementById('userName').textContent = currentUser.name || 'User';
    }
    
    if (document.getElementById('dropdownUserName')) {
        document.getElementById('dropdownUserName').textContent = currentUser.name || 'User';
    }
    
    if (document.getElementById('dropdownUserEmail')) {
        document.getElementById('dropdownUserEmail').textContent = 
            currentUser.email || (currentUser.studentId ? currentUser.studentId + '@student.rhbims.edu.ng' : 'user@example.com');
    }
    
    // Toggle dropdown
    const profileButton = document.getElementById('profileButton');
    const profileDropdown = document.getElementById('profileDropdown');
    
    if (profileButton && profileDropdown) {
        profileButton.addEventListener('click', function(e) {
            e.stopPropagation();
            profileDropdown.classList.toggle('show');
        });
    }
    
    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (profileDropdown && profileDropdown.classList.contains('show') && 
            !profileButton.contains(e.target) && !profileDropdown.contains(e.target)) {
            profileDropdown.classList.remove('show');
        }
    });
    
    // Logout functionality
    const logoutButton = document.getElementById('logoutButton');
    if (logoutButton) {
        logoutButton.addEventListener('click', function(e) {
            e.preventDefault();
            // Clear any user session data
            localStorage.removeItem('currentUser');
            // Redirect to login page
            window.location.href = 'login.html';
        });
    }

    // Initialize the page
    init();
    
    // Load registered resits when page loads
    loadRegisteredResits();
    
    // Check if we're coming from a successful resit registration
    const registrationSuccess = sessionStorage.getItem('resitRegistrationSuccess');
    if (registrationSuccess) {
        showToast('Resit registration successful!', 'success');
        sessionStorage.removeItem('resitRegistrationSuccess');
    }
});

// DOM Elements
const registeredResitsBody = document.getElementById('registeredResitsBody');
const noResitsMessage = document.getElementById('noResitsMessage');
const semesterSelect = document.getElementById('semester');
const academicYearSelect = document.getElementById('academicYear');

// Initialize the page
function init() {
    // Set default values for filters if not set
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();
    
    // Set default academic year (e.g., 2024-2025)
    if (!localStorage.getItem('currentAcademicYear')) {
        const nextYear = currentYear + 1;
        localStorage.setItem('currentAcademicYear', `${currentYear}-${nextYear}`);
    }
    
    // Set default semester (1 = Jan-Jun, 2 = Jul-Dec)
    if (!localStorage.getItem('currentSemester')) {
        const semester = currentMonth < 6 ? '1' : '2';
        localStorage.setItem('currentSemester', semester);
    }
    
    // Set form values
    if (academicYearSelect) {
        academicYearSelect.value = localStorage.getItem('currentAcademicYear') || `${currentYear}-${currentYear + 1}`;
        academicYearSelect.addEventListener('change', loadRegisteredResits);
    }

    if (semesterSelect) {
        semesterSelect.value = localStorage.getItem('currentSemester') || (currentMonth < 6 ? '1' : '2');
        semesterSelect.addEventListener('change', loadRegisteredResits);
    }
}

// Load registered resits from localStorage
function loadRegisteredResits() {
    const semester = semesterSelect?.value || 'all';
    const academicYear = academicYearSelect?.value || 'all';
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    // Get registered resits from localStorage
    const registeredResits = JSON.parse(localStorage.getItem('registeredResits') || '[]');
    const tbody = document.getElementById('registeredResitsBody');
    const noResitsMessage = document.getElementById('noResitsMessage');
    
    if (!tbody) return;
    
    // Clear existing rows
    tbody.innerHTML = '';
    
    // Filter resits by selected semester, academic year, and current user
    const filteredResits = registeredResits.filter(resit => 
        (resit.semester === semester || semester === 'all') && 
        (resit.academicYear === academicYear || academicYear === 'all') &&
        resit.studentId === currentUser.studentId // Only show resits for current user
    );
    
    if (filteredResits.length === 0) {
        noResitsMessage.style.display = 'block';
        return;
    }
    
    noResitsMessage.style.display = 'none';
    
    // Add each resit to the table
    filteredResits.forEach((resit) => {
        if (resit.courses && Array.isArray(resit.courses)) {
            resit.courses.forEach((course) => {
                const row = document.createElement('tr');
                const statusClass = `status-${course.status || 'pending'}`;
                
                row.innerHTML = `
                    <td>${resit.semester} ${resit.academicYear}</td>
                    <td>${course.code || 'N/A'}</td>
                    <td>${course.title || 'N/A'}</td>
                    <td>${course.credits || '0'}</td>
                    <td><span class="status-badge ${statusClass}">${formatStatus(course.status)}</span></td>
                    <td>
                        <button class="btn btn-sm btn-secondary" onclick="viewResitDetails('${resit.id}')">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </td>`;
                
                tbody.appendChild(row);
            });
        }
    });
}

// Format status for display
function formatStatus(status) {
    const statusMap = {
        'pending': 'Pending Approval',
        'approved': 'Approved',
        'rejected': 'Rejected',
        'passed': 'Passed',
        'failed': 'Failed'
    };
    return statusMap[status] || status;
}

// View resit details
function viewResitDetails(resitId) {
    // In a real app, this would navigate to a detailed view
    alert(`Viewing details for resit registration #${resitId}`);
    // Example: window.location.href = `resit-details.html?id=${resitId}`;
}

// Show toast notification
function showToast(message, type = 'info') {
    // Create toast element if it doesn't exist
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container';
        document.body.appendChild(toastContainer);
        
        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            .toast-container {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 9999;
            }
            .toast {
                padding: 12px 20px;
                margin-bottom: 10px;
                border-radius: 4px;
                color: white;
                display: flex;
                align-items: center;
                justify-content: space-between;
                min-width: 250px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                animation: slideIn 0.3s ease-out;
            }
            .toast-success {
                background-color: #4CAF50;
            }
            .toast-error {
                background-color: #F44336;
            }
            .toast-info {
                background-color: #2196F3;
            }
            .toast-warning {
                background-color: #FF9800;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Create toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" style="background: none; border: none; color: white; cursor: pointer; margin-left: 10px;">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add to container
    toastContainer.insertBefore(toast, toastContainer.firstChild);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}