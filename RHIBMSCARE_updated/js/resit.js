// resit.js
document.addEventListener('DOMContentLoaded', function() {
    // Set current academic year and semester as default
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();
    const nextYear = currentYear + 1;
    
    // Set default academic year (e.g., 2024-2025)
    const defaultAcademicYear = `${currentYear}-${nextYear}`;
    const defaultSemester = currentMonth < 6 ? '1' : '2';
    
    // Set default values in dropdowns
    const academicYearSelect = document.getElementById('academicYear');
    const semesterSelect = document.getElementById('semester');
    
    if (academicYearSelect) {
        academicYearSelect.value = localStorage.getItem('currentAcademicYear') || defaultAcademicYear;
    }
    
    if (semesterSelect) {
        semesterSelect.value = localStorage.getItem('currentSemester') || defaultSemester;
    }
    
    // DOM Elements
    const failedCoursesList = document.getElementById('failedCoursesList');
    const registeredResitsList = document.getElementById('registeredResitsList');
    const resitResultsList = document.getElementById('resitResultsList');
    const registerResitBtn = document.getElementById('registerResitBtn');

    // Load data when page loads
    loadFailedCourses();
    loadRegisteredResits();
    loadResitResults();

    // Event Listeners
    if (semesterSelect) {
        semesterSelect.addEventListener('change', function() {
            loadFailedCourses();
            loadRegisteredResits();
            loadResitResults();
        });
    }

    if (academicYearSelect) {
        academicYearSelect.addEventListener('change', function() {
            loadFailedCourses();
            loadRegisteredResits();
            loadResitResults();
        });
    }

    if (registerResitBtn) {
        registerResitBtn.addEventListener('click', registerForResit);
    }
    
    // Add animation to the container
    const container = document.querySelector('.resit-container');
    if (container) {
        container.style.opacity = '1';
        container.style.transform = 'translateY(0)';
    }
});

// Load courses that can be registered for resit
function loadFailedCourses() {
    const semester = document.getElementById('semester').value;
    const academicYear = document.getElementById('academicYear').value;
    
    // In a real app, you would fetch this from your backend
    // For now, we'll use a mock function
    const failedCourses = getFailedCourses(semester, academicYear);
    
    const container = document.getElementById('failedCoursesList');
    if (!container) return;
    
    if (failedCourses.length === 0) {
        container.innerHTML = `
            <div class="no-data">
                <i class="fas fa-check-circle"></i>
                <p>No failed courses found for the selected semester and academic year.</p>
            </div>`;
        return;
    }
    
    let html = `
        <div class="table-responsive">
            <table class="courses-table">
                <thead>
                    <tr>
                        <th>Select</th>
                        <th>Course Code</th>
                        <th>Course Title</th>
                        <th>Credits</th>
                        <th>Score</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>`;
    
    failedCourses.forEach(course => {
        const statusClass = course.score >= 50 ? 'status-passed' : 'status-failed';
        const statusText = course.score >= 50 ? 'Passed' : 'Failed';
        
        html += `
            <tr>
                <td>
                    <input type="checkbox" class="resit-course" 
                           data-code="${course.code}" 
                           data-title="${course.title}"
                           data-credits="${course.credits}"
                           ${course.score >= 50 ? 'disabled' : ''}>
                </td>
                <td>${course.code}</td>
                <td>${course.title}</td>
                <td>${course.credits}</td>
                <td>${course.score}%</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            </tr>`;
    });
    
    html += `
                </tbody>
            </table>
        </div>`;
    
    container.innerHTML = html;
}

// Load registered resits
function loadRegisteredResits() {
    const academicYear = document.getElementById('academicYear')?.value;
    const semester = document.getElementById('semester')?.value;
    
    if (!academicYear || !semester) return;
    
    const registeredResits = JSON.parse(localStorage.getItem('registeredResits') || '[]');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    // Filter resits by academic year, semester, and current user
    const filteredResits = registeredResits.filter(r => 
        r.academicYear === academicYear && 
        r.semester === semester &&
        r.studentId === currentUser.studentId
    );
    
    const container = document.getElementById('registeredResitsList');
    if (!container) return;
    
    if (filteredResits.length === 0) {
        container.innerHTML = `
            <div class="no-data">
                <i class="fas fa-clipboard-list"></i>
                <p>No registered resits found for the selected academic year and semester.</p>
            </div>`;
        return;
    }
    
    let html = `
        <div class="table-responsive">
            <table class="courses-table">
                <thead>
                    <tr>
                        <th>Session</th>
                        <th>Course Code</th>
                        <th>Course Title</th>
                        <th>Credits</th>
                        <th>Status</th>
                        <th>Registration Date</th>
                    </tr>
                </thead>
                <tbody>`;
    
    // Flatten the courses from all resits
    const allCourses = [];
    filteredResits.forEach(resit => {
        if (resit.courses && Array.isArray(resit.courses)) {
            resit.courses.forEach(course => {
                allCourses.push({
                    ...course,
                    semester: resit.semester,
                    academicYear: resit.academicYear,
                    registrationDate: resit.registrationDate || 'N/A',
                    status: course.status || 'pending'
                });
            });
        }
    });
    
    // Display each course in the table
    allCourses.forEach(course => {
        const statusClass = `status-${course.status.toLowerCase()}`;
        html += `
            <tr>
                <td>${course.semester} ${course.academicYear}</td>
                <td>${course.code}</td>
                <td>${course.title}</td>
                <td>${course.credits || 'N/A'}</td>
                <td><span class="status-badge ${statusClass}">${formatStatus(course.status)}</span></td>
                <td>${course.registrationDate}</td>
            </tr>`;
    });
    
    html += `
                </tbody>
            </table>
        </div>`;
    
    container.innerHTML = html;
    
    // Add event listeners to view buttons if any
    document.querySelectorAll('.view-resit-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const resitId = this.getAttribute('data-resit-id');
            viewResitDetails(resitId);
        });
    });
}

// Load resit results
function loadResitResults() {
    const academicYear = document.getElementById('academicYear')?.value;
    const semester = document.getElementById('semester')?.value;
    
    if (!academicYear || !semester) return;
    
    const resitResults = JSON.parse(localStorage.getItem('resitResults') || '[]');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    // Filter results by academic year, semester, and current user
    const filteredResults = resitResults.filter(r => 
        r.academicYear === academicYear && 
        r.semester === semester &&
        r.studentId === currentUser.studentId
    );
    
    const container = document.getElementById('resitResultsList');
    if (!container) return;
    
    if (filteredResults.length === 0) {
        container.innerHTML = `
            <div class="no-data">
                <i class="fas fa-chart-line"></i>
                <p>No resit results found for the selected academic year and semester.</p>
            </div>`;
        return;
    }
    
    let html = `
        <div class="table-responsive">
            <table class="courses-table">
                <thead>
                    <tr>
                        <th>Session</th>
                        <th>Course Code</th>
                        <th>Course Title</th>
                        <th>Credits</th>
                        <th>Resit Score</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>`;
    
    filteredResults.forEach(result => {
        const statusClass = result.passed ? 'status-passed' : 'status-failed';
        const statusText = result.passed ? 'Passed' : 'Failed';
        
        html += `
            <tr>
                <td>${result.semester} ${result.academicYear}</td>
                <td>${result.courseCode}</td>
                <td>${result.courseTitle}</td>
                <td>${result.credits || 'N/A'}</td>
                <td>${result.score}%</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            </tr>`;
    });
    
    html += `
                </tbody>
            </table>
        </div>`;
    
    container.innerHTML = html;
}

// Register for resit
function registerForResit() {
    const semester = document.getElementById('semester')?.value;
    const academicYear = document.getElementById('academicYear')?.value;
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    if (!semester || !academicYear) {
        showToast('Please select both semester and academic year.', 'error');
        return;
    }
    
    if (!currentUser || !currentUser.studentId) {
        showToast('Please log in to register for resits.', 'error');
        window.location.href = 'login.html';
        return;
    }
    
    // Get selected courses
    const selectedCourses = [];
    document.querySelectorAll('.resit-course:checked').forEach(checkbox => {
        selectedCourses.push({
            code: checkbox.getAttribute('data-code'),
            title: checkbox.getAttribute('data-title'),
            credits: parseInt(checkbox.getAttribute('data-credits') || '0'),
            status: 'pending'
        });
    });
    
    if (selectedCourses.length === 0) {
        showToast('Please select at least one course for resit.', 'error');
        return;
    }
    
    try {
        // Create resit registration with student ID
        const registration = {
            id: 'resit-' + Date.now(),
            studentId: currentUser.studentId,
            semester: semester,
            academicYear: academicYear,
            registrationDate: new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            }),
            status: 'pending',
            courses: selectedCourses
        };
        
        // Save to localStorage
        const registeredResits = JSON.parse(localStorage.getItem('registeredResits') || '[]');
        registeredResits.push(registration);
        localStorage.setItem('registeredResits', JSON.stringify(registeredResits));
        
        // Set success flag in session storage
        sessionStorage.setItem('resitRegistrationSuccess', 'true');
        
        // Redirect to registered resits page
        window.location.href = 'registered-resits.html';
        
    } catch (error) {
        console.error('Error saving resit registration:', error);
        showToast('An error occurred while saving your registration. Please try again.', 'error');
    }
}

// Helper function to format status
function formatStatus(status) {
    if (!status) return 'Pending';
    const statusMap = {
        'pending': 'Pending',
        'approved': 'Approved',
        'rejected': 'Rejected',
        'passed': 'Passed',
        'failed': 'Failed'
    };
    return statusMap[status.toLowerCase()] || status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

// Helper function to show toast notifications
function showToast(message, type = 'info') {
    // Check if toast container exists, if not create it
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.style.position = 'fixed';
        toastContainer.style.top = '20px';
        toastContainer.style.right = '20px';
        toastContainer.style.zIndex = '1000';
        document.body.appendChild(toastContainer);
    }
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.padding = '12px 20px';
    toast.style.marginBottom = '10px';
    toast.style.borderRadius = '4px';
    toast.style.color = 'white';
    toast.style.backgroundColor = type === 'error' ? '#dc3545' : 
                                type === 'success' ? '#28a745' : 
                                type === 'warning' ? '#ffc107' : '#17a2b8';
    toast.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    toast.style.transition = 'opacity 0.3s, transform 0.3s';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-20px)';
    toast.textContent = message;
    
    // Add to container
    toastContainer.appendChild(toast);
    
    // Trigger reflow
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
    }, 10);
    
    // Auto remove after delay
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 5000);
}

// Helper function to view resit details
function viewResitDetails(resitId) {
    // In a real app, this would open a modal or navigate to a details page
    console.log('Viewing resit details for ID:', resitId);
    // For now, just show a toast
    showToast('Viewing resit details for ID: ' + resitId, 'info');
}

// Mock function to get failed courses - replace with actual API call
function getFailedCourses(semester, academicYear) {
    // This is just sample data - replace with actual API call
    const courses = [
        { code: 'CS101', title: 'Introduction to Computer Science', credits: 3, score: 45, passMark: 50 },
        { code: 'MATH201', title: 'Advanced Mathematics', credits: 4, score: 42, passMark: 50 },
        { code: 'PHYS101', title: 'Physics Fundamentals', credits: 4, score: 38, passMark: 50 },
        { code: 'CHEM101', title: 'Chemistry Basics', credits: 3, score: 47, passMark: 50 },
        { code: 'ENG101', title: 'English Composition', credits: 3, score: 52, passMark: 50 },
        { code: 'HIST101', title: 'World History', credits: 3, score: 48, passMark: 50 },
        { code: 'BIO101', title: 'Biology Fundamentals', credits: 4, score: 43, passMark: 50 },
        { code: 'PSYCH101', title: 'Introduction to Psychology', credits: 3, score: 49, passMark: 50 },
        { code: 'ECON101', title: 'Principles of Economics', credits: 3, score: 41, passMark: 50 },
        { code: 'ART101', title: 'Art Appreciation', credits: 2, score: 39, passMark: 50 }
    ];
    
    // Filter out courses that are already registered for resit
    const registeredResits = JSON.parse(localStorage.getItem('registeredResits') || '[]');
    const registeredCourseCodes = new Set();
    
    registeredResits.forEach(resit => {
        if (resit.courses && Array.isArray(resit.courses)) {
            resit.courses.forEach(course => {
                registeredCourseCodes.add(course.code);
            });
        }
    });
    
    return courses.filter(course => {
        // Only show courses that are failed and not already registered for resit
        return course.score < course.passMark && !registeredCourseCodes.has(course.code);
    });
}

// Initialize with some sample data if none exists
function initializeSampleData() {
    // Initialize current user if not exists
    if (!localStorage.getItem('currentUser')) {
        const defaultUser = {
            studentId: 'STU' + Math.floor(1000 + Math.random() * 9000),
            name: 'John Doe',
            email: 'john.doe@student.rhbims.edu.ng',
            department: 'Computer Science',
            level: '400'
        };
        localStorage.setItem('currentUser', JSON.stringify(defaultUser));
    }
    if (!localStorage.getItem('registeredResits')) {
        const sampleResits = [
            {
                id: 1,
                semester: 'first',
                academicYear: '2023/2024',
                registrationDate: '2023-12-15',
                courses: [
                    { code: 'MTH101', title: 'Introduction to Mathematics', credits: 3, status: 'approved' }
                ],
                status: 'approved'
            }
        ];
        localStorage.setItem('registeredResits', JSON.stringify(sampleResits));
    }
    
    if (!localStorage.getItem('resitResults')) {
        const sampleResults = [
            {
                id: 1,
                semester: 'first',
                academicYear: '2022/2023',
                publicationDate: '2023-03-20',
                courses: [
                    { code: 'PHY101', title: 'Physics I', score: 65, passMark: 40, status: 'passed' },
                    { code: 'CHM101', title: 'Chemistry I', score: 55, passMark: 40, status: 'passed' }
                ]
            }
        ];
        localStorage.setItem('resitResults', JSON.stringify(sampleResults));
    }
}

// Initialize sample data on first load
initializeSampleData();

// Profile Dropdown Functionality
document.addEventListener('DOMContentLoaded', function() {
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
        document.getElementById('dropdownUserEmail').textContent = currentUser.email || (currentUser.studentId ? currentUser.studentId + '@student.rhbims.edu.ng' : 'user@example.com');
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
});

// Check if we're coming from a successful resit registration
const registrationSuccess = sessionStorage.getItem('resitRegistrationSuccess');
if (registrationSuccess) {
    showToast('Resit registration submitted successfully!', 'success');
    sessionStorage.removeItem('resitRegistrationSuccess');
}
