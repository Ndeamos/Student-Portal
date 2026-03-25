console.log('courses.js loaded');

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM fully loaded, initializing courses...');

    // Check if user is logged in
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (!currentUser.studentId) {
        window.location.href = 'login.html';
        return;
    }

    // DOM Elements
    const coursesList = document.getElementById('coursesList');
    const selectedCoursesList = document.getElementById('selectedCoursesList');
    const selectedCount = document.querySelectorAll('#selectedCount');
    const creditsCount = document.querySelectorAll('#creditsCount');
    const registerBtn = document.querySelectorAll('#registerBtn');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const noCourses = document.getElementById('noCourses');
    const confirmationModal = document.getElementById('confirmationModal');
    const closeModal = document.querySelector('.close-modal');
    const cancelRegistration = document.getElementById('cancelRegistration');
    const confirmRegistration = document.getElementById('confirmRegistration');
    const modalCourseCount = document.getElementById('modalCourseCount');
    const modalCreditCount = document.getElementById('modalCreditCount');

    // Get user's program and level
    const userProgram = currentUser.program || '';
    const userLevel = currentUser.level || '';

    // State
    let allCourses = [];
    let filteredCourses = [];
    let selectedCourses = JSON.parse(localStorage.getItem('selectedCourses') || '[]');

    // Initialize the page
    init();

    function init() {
        console.log('Initializing courses for user:', currentUser.fullName);
        console.log('User program:', userProgram);
        console.log('User level:', userLevel);

        // Update user info in header
        if (document.getElementById('userFullName')) {
            document.getElementById('userFullName').textContent = currentUser.fullName || 'Student';
        }
        if (document.getElementById('userEmail')) {
            document.getElementById('userEmail').textContent = currentUser.email || '';
        }

        // Set academic year info
        if (!currentUser.academicYear) {
            const now = new Date();
            const year = now.getFullYear();
            currentUser.academicYear = `${year}/${year + 1}`;
            currentUser.semester = now.getMonth() >= 8 ? 'First Semester' : 'Second Semester';
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }

        // Update academic year display
        const academicYearDisplay = document.getElementById('academicYearDisplay');
        const semesterDisplay = document.getElementById('semesterDisplay');
        const currentAcademicYear = document.getElementById('currentAcademicYear');
        const currentSemester = document.getElementById('currentSemester');

        if (academicYearDisplay) academicYearDisplay.textContent = currentUser.academicYear;
        if (semesterDisplay) semesterDisplay.textContent = currentUser.semester;
        if (currentAcademicYear) currentAcademicYear.textContent = currentUser.academicYear;
        if (currentSemester) currentSemester.textContent = currentUser.semester;

        // Setup filters section to show user info
        setupUserInfoDisplay();

        // Load courses
        loadCourses();

        // Setup event listeners
        setupEventListeners();

        // Update UI
        updateSelectedCoursesCount();
        updateSelectedCoursesList();
    }

    function setupUserInfoDisplay() {
        const filtersContainer = document.querySelector('.filters');
        if (filtersContainer) {
            filtersContainer.innerHTML = `
                <div class="filter-group user-info-display">
                    <label>Your Program</label>
                    <div class="info-value">
                        <i class="fas fa-graduation-cap"></i>
                        <span>${userProgram || 'Not set'}</span>
                    </div>
                </div>
                <div class="filter-group user-info-display">
                    <label>Your Level</label>
                    <div class="info-value">
                        <i class="fas fa-layer-group"></i>
                        <span>Level ${userLevel || 'Not set'}</span>
                    </div>
                </div>
                <div class="filter-group">
                    <label for="searchInput">Search Courses</label>
                    <input type="text" id="searchInput" class="form-control" placeholder="Search by course code or title...">
                </div>
            `;

            // Add styles for the info display
            const style = document.createElement('style');
            style.textContent = `
                .user-info-display .info-value {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 12px 15px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border-radius: 8px;
                    font-weight: 600;
                    font-size: 14px;
                }
                .user-info-display .info-value i {
                    font-size: 18px;
                }
                .course-info-header {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 20px;
                    border-radius: 10px;
                    margin-bottom: 20px;
                    text-align: center;
                }
                .course-info-header h2 {
                    margin: 0 0 5px 0;
                    font-size: 1.3rem;
                }
                .course-info-header p {
                    margin: 0;
                    opacity: 0.9;
                    font-size: 0.95rem;
                }
            `;
            document.head.appendChild(style);

            // Add search listener
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                searchInput.addEventListener('input', filterCourses);
            }
        }
    }

    function setupEventListeners() {
        // Course add/remove
        document.addEventListener('click', function(e) {
            if (e.target.closest('.add-course')) {
                handleAddCourse(e.target.closest('.add-course'));
            }
        });

        // Register button(s)
        registerBtn.forEach(btn => {
            btn.addEventListener('click', function() {
                if (selectedCourses.length === 0) {
                    showToast('Please select at least one course', 'error');
                    return;
                }
                showConfirmationModal();
            });
        });

        // Modal events
        if (closeModal) {
            closeModal.addEventListener('click', hideConfirmationModal);
        }
        if (cancelRegistration) {
            cancelRegistration.addEventListener('click', hideConfirmationModal);
        }
        if (confirmRegistration) {
            confirmRegistration.addEventListener('click', registerCourses);
        }

        // Close modal on outside click
        window.addEventListener('click', (e) => {
            if (e.target === confirmationModal) {
                hideConfirmationModal();
            }
        });

        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                localStorage.removeItem('currentUser');
                window.location.href = 'index.html';
            });
        }
    }

    function loadCourses() {
        console.log('Loading courses...');
        if (loadingIndicator) loadingIndicator.style.display = 'block';

        allCourses = [];

        const savedCourses = localStorage.getItem('courses');

        if (savedCourses) {
            allCourses = JSON.parse(savedCourses);
            console.log(`Loaded ${allCourses.length} courses from localStorage`);
        } else {
            console.log('No courses found in localStorage, generating sample data...');
            allCourses = getSampleCourses();
            console.log(`Generated ${allCourses.length} sample courses`);
            localStorage.setItem('courses', JSON.stringify(allCourses));
        }

        // Filter to user's program and level immediately
        filterCourses();
    }

    function filterCourses() {
        const searchInput = document.getElementById('searchInput');
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

        if (loadingIndicator) loadingIndicator.style.display = 'none';
        if (noCourses) noCourses.style.display = 'none';

        // Filter by user's program and level
        filteredCourses = allCourses.filter(course => {
            const matchesProgram = course.department === userProgram;
            const matchesLevel = course.level === userLevel;
            const matchesSearch = !searchTerm ||
                course.code.toLowerCase().includes(searchTerm) ||
                course.title.toLowerCase().includes(searchTerm);

            return matchesProgram && matchesLevel && matchesSearch;
        });

        console.log(`Found ${filteredCourses.length} courses for ${userProgram} at level ${userLevel}`);

        if (filteredCourses.length === 0) {
            if (coursesList) coursesList.innerHTML = '';
            if (noCourses) {
                noCourses.innerHTML = `
                    <div class="no-courses-message">
                        <i class="fas fa-book-open"></i>
                        <h3>No courses found</h3>
                        <p>No courses are available for <strong>${userProgram}</strong> at <strong>Level ${userLevel}</strong>.</p>
                        <p style="color: #666; font-size: 0.9em; margin-top: 10px;">
                            Please contact the administration if you believe this is an error.
                        </p>
                    </div>
                `;
                noCourses.style.display = 'block';
            }
        } else {
            displayCourses(filteredCourses);
        }
    }

    function displayCourses(courses) {
        if (!coursesList) return;

        // Add course info header
        coursesList.innerHTML = `
            <div class="course-info-header" style="grid-column: 1 / -1;">
                <h2><i class="fas fa-book"></i> ${userProgram}</h2>
                <p>Level ${userLevel} - ${courses.length} course${courses.length !== 1 ? 's' : ''} available</p>
            </div>
        `;

        courses.forEach(course => {
            const courseCard = createCourseCard(course);
            coursesList.appendChild(courseCard);
        });
    }

    function createCourseCard(course) {
        const card = document.createElement('div');
        card.className = 'course-card';

        const isSelected = selectedCourses.some(c => c.code === course.code);

        card.innerHTML = `
            <div class="course-header">
                <h3 class="course-code">${course.code}</h3>
                <span class="course-credits">${course.credits} credits</span>
            </div>
            <div class="course-body">
                <h4 class="course-title">${course.title}</h4>
                <div class="course-actions">
                    <button class="btn ${isSelected ? 'btn-success' : 'btn-primary'} add-course"
                            data-course='${JSON.stringify(course).replace(/'/g, "&#39;")}'>
                        <i class="fas fa-${isSelected ? 'check' : 'plus'}"></i>
                        ${isSelected ? 'Added' : 'Add Course'}
                    </button>
                </div>
            </div>
        `;

        return card;
    }

    function handleAddCourse(button) {
        try {
            const courseData = JSON.parse(button.getAttribute('data-course').replace(/&#39;/g, "'"));
            toggleCourseSelection(courseData);
        } catch (error) {
            console.error('Error parsing course data:', error);
        }
    }

    function toggleCourseSelection(course) {
        const index = selectedCourses.findIndex(c => c.code === course.code);

        if (index > -1) {
            selectedCourses.splice(index, 1);
            showToast(`${course.code} removed from selection`, 'info');
        } else {
            selectedCourses.push(course);
            showToast(`${course.code} added to selection`, 'success');
        }

        localStorage.setItem('selectedCourses', JSON.stringify(selectedCourses));

        updateSelectedCoursesCount();
        updateSelectedCoursesList();
        filterCourses(); // Refresh to update button states
    }

    function updateSelectedCoursesCount() {
        const count = selectedCourses.length;
        const totalCredits = selectedCourses.reduce((sum, course) => sum + (course.credits || 0), 0);

        selectedCount.forEach(el => {
            if (el) el.textContent = count;
        });
        creditsCount.forEach(el => {
            if (el) el.textContent = totalCredits;
        });

        const totalCreditsEl = document.getElementById('totalCredits');
        if (totalCreditsEl) totalCreditsEl.textContent = totalCredits;

        registerBtn.forEach(btn => {
            if (btn) btn.disabled = count === 0;
        });
    }

    function updateSelectedCoursesList() {
        if (!selectedCoursesList) return;

        if (selectedCourses.length === 0) {
            selectedCoursesList.innerHTML = '<p class="text-muted">No courses selected yet</p>';
        } else {
            selectedCoursesList.innerHTML = selectedCourses.map(course => `
                <div class="selected-course">
                    <div>
                        <strong>${course.code}</strong> - ${course.title}
                        <small class="text-muted">(${course.credits} credits)</small>
                    </div>
                    <button class="course-remove add-course" data-course='${JSON.stringify(course).replace(/'/g, "&#39;")}'>
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `).join('');
        }
    }

    function showConfirmationModal() {
        if (confirmationModal) {
            const courseCount = selectedCourses.length;
            const totalCredits = selectedCourses.reduce((sum, course) => sum + (course.credits || 0), 0);

            if (modalCourseCount) modalCourseCount.textContent = courseCount;
            if (modalCreditCount) modalCreditCount.textContent = totalCredits;

            // Populate modal course list
            const modalCoursesList = confirmationModal.querySelector('.selected-courses-list');
            if (modalCoursesList) {
                modalCoursesList.innerHTML = selectedCourses.map(course => `
                    <div class="selected-course-item">
                        <div>
                            <span class="selected-course-code">${course.code}</span>
                            <span class="selected-course-title"> - ${course.title}</span>
                        </div>
                        <span class="selected-course-credits">${course.credits} cr</span>
                    </div>
                `).join('');
            }

            confirmationModal.classList.add('show');
        }
    }

    function hideConfirmationModal() {
        if (confirmationModal) {
            confirmationModal.classList.remove('show');
        }
    }

    function registerCourses() {
        console.log('Registering courses:', selectedCourses);

        // Save registration to localStorage
        const registrations = JSON.parse(localStorage.getItem('registeredCourses') || '[]');
        const newRegistration = {
            id: 'reg_' + Date.now(),
            studentId: currentUser.studentId,
            studentName: currentUser.fullName,
            program: userProgram,
            level: userLevel,
            courses: [...selectedCourses],
            totalCredits: selectedCourses.reduce((sum, c) => sum + (c.credits || 0), 0),
            academicYear: currentUser.academicYear,
            semester: currentUser.semester,
            registeredAt: new Date().toISOString(),
            status: 'pending'
        };

        registrations.push(newRegistration);
        localStorage.setItem('registeredCourses', JSON.stringify(registrations));

        showToast(`Successfully registered ${selectedCourses.length} courses!`, 'success');

        // Clear selection
        selectedCourses = [];
        localStorage.setItem('selectedCourses', JSON.stringify(selectedCourses));

        updateSelectedCoursesCount();
        updateSelectedCoursesList();
        filterCourses();

        hideConfirmationModal();

        // Redirect to registered courses page after a delay
        setTimeout(() => {
            window.location.href = 'registered-courses.html';
        }, 1500);
    }

    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast-notification ${type}`;
        toast.textContent = message;

        document.body.appendChild(toast);

        // Trigger reflow for animation
        toast.offsetHeight;

        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    // Add toast styles
    const toastStyles = document.createElement('style');
    toastStyles.textContent = `
        .toast-notification {
            position: fixed;
            bottom: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 8px;
            color: white;
            font-family: Arial, sans-serif;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 0.3s ease, transform 0.3s ease;
            max-width: 350px;
        }

        .toast-notification.show {
            opacity: 1;
            transform: translateY(0);
        }

        .toast-notification.success {
            background: linear-gradient(135deg, #2ecc71, #27ae60);
        }

        .toast-notification.error {
            background: linear-gradient(135deg, #e74c3c, #c0392b);
        }

        .toast-notification.info {
            background: linear-gradient(135deg, #3498db, #2980b9);
        }

        .toast-notification.warning {
            background: linear-gradient(135deg, #f39c12, #e67e22);
        }
    `;
    document.head.appendChild(toastStyles);
});

// Make getSampleCourses globally available
window.getSampleCourses = function getSampleCourses() {
    console.log('Generating sample courses...');

    const programCourses = {
        '200': {
            'HND Physiotherapy': [
                { code: 'PHT201', title: 'Human Anatomy I', credits: 3 },
                { code: 'PHT202', title: 'Human Physiology I', credits: 3 },
                { code: 'PHT203', title: 'Introduction to Physiotherapy', credits: 3 },
                { code: 'PHT204', title: 'Basic Medical Sciences', credits: 2 },
                { code: 'PHT205', title: 'Communication Skills', credits: 2 },
                { code: 'PHT206', title: 'General Psychology', credits: 2 },
                { code: 'PHT207', title: 'Biochemistry for Health Sciences', credits: 3 },
                { code: 'PHT208', title: 'Introduction to Research Methods', credits: 2 },
                { code: 'PHT209', title: 'Medical Terminology', credits: 2 },
                { code: 'PHT210', title: 'Introduction to Healthcare Systems', credits: 2 }
            ],
            'B.Sc Physiotherapy': [
                { code: 'PHT211', title: 'Advanced Human Anatomy', credits: 3 },
                { code: 'PHT212', title: 'Human Physiology II', credits: 3 },
                { code: 'PHT213', title: 'Introduction to Clinical Practice', credits: 3 },
                { code: 'PHT214', title: 'Medical Biochemistry', credits: 3 },
                { code: 'PHT215', title: 'Research Methodology', credits: 3 },
                { code: 'PHT216', title: 'Behavioral Sciences', credits: 2 },
                { code: 'PHT217', title: 'Biomechanics', credits: 3 },
                { code: 'PHT218', title: 'Basic Pharmacology', credits: 3 },
                { code: 'PHT219', title: 'Professional Ethics in Healthcare', credits: 2 },
                { code: 'PHT220', title: 'Information Technology in Healthcare', credits: 2 }
            ],
            'HND Nursing': [
                { code: 'NUR201', title: 'Fundamentals of Nursing', credits: 4 },
                { code: 'NUR202', title: 'Medical-Surgical Nursing I', credits: 4 },
                { code: 'NUR203', title: 'Maternal & Child Health Nursing', credits: 3 },
                { code: 'NUR204', title: 'Community Health Nursing', credits: 3 },
                { code: 'NUR205', title: 'Mental Health Nursing', credits: 3 },
                { code: 'NUR206', title: 'Nursing Ethics & Law', credits: 2 },
                { code: 'NUR207', title: 'Pharmacology for Nurses', credits: 3 },
                { code: 'NUR208', title: 'Nursing Research', credits: 2 },
                { code: 'NUR209', title: 'Emergency & Critical Care Nursing', credits: 3 },
                { code: 'NUR210', title: 'Nursing Leadership', credits: 2 }
            ],
            'B.Sc Nursing': [
                { code: 'NUR211', title: 'Advanced Nursing Practice', credits: 4 },
                { code: 'NUR212', title: 'Pathophysiology', credits: 3 },
                { code: 'NUR213', title: 'Advanced Medical-Surgical Nursing', credits: 4 },
                { code: 'NUR214', title: 'Pediatric Nursing', credits: 3 },
                { code: 'NUR215', title: 'Geriatric Nursing', credits: 3 },
                { code: 'NUR216', title: 'Nursing Management', credits: 3 },
                { code: 'NUR217', title: 'Public Health Nursing', credits: 3 },
                { code: 'NUR218', title: 'Nursing Informatics', credits: 3 },
                { code: 'NUR219', title: 'Advanced Pharmacology', credits: 3 },
                { code: 'NUR220', title: 'Nursing Research Methods', credits: 3 }
            ],
            'HND Computer Science & Networks': [
                { code: 'CSN201', title: 'Programming Fundamentals', credits: 4 },
                { code: 'CSN202', title: 'Computer Systems Architecture', credits: 3 },
                { code: 'CSN203', title: 'Web Development I', credits: 3 },
                { code: 'CSN204', title: 'Mathematics for Computing', credits: 3 },
                { code: 'CSN205', title: 'Database Fundamentals', credits: 3 },
                { code: 'CSN206', title: 'Networking Basics', credits: 3 },
                { code: 'CSN207', title: 'Operating Systems Fundamentals', credits: 3 },
                { code: 'CSN208', title: 'Professional Skills for IT', credits: 2 },
                { code: 'CSN209', title: 'Introduction to Algorithms', credits: 3 },
                { code: 'CSN210', title: 'Discrete Mathematics', credits: 3 }
            ],
            'B.Sc Computer Science & Networks': [
                { code: 'CSN211', title: 'Advanced Programming Concepts', credits: 4 },
                { code: 'CSN212', title: 'Computer Architecture', credits: 3 },
                { code: 'CSN213', title: 'Advanced Web Development', credits: 3 },
                { code: 'CSN214', title: 'Advanced Mathematics', credits: 3 },
                { code: 'CSN215', title: 'Advanced Database Systems', credits: 3 },
                { code: 'CSN216', title: 'Network Administration', credits: 3 },
                { code: 'CSN217', title: 'Advanced Operating Systems', credits: 3 },
                { code: 'CSN218', title: 'Software Engineering Principles', credits: 3 },
                { code: 'CSN219', title: 'Algorithm Design & Analysis', credits: 3 },
                { code: 'CSN220', title: 'Linear Algebra for Computing', credits: 3 }
            ],
            'HND Computer Software Engineering': [
                { code: 'CSE201', title: 'Introduction to Software Engineering', credits: 3 },
                { code: 'CSE202', title: 'Programming Fundamentals I', credits: 4 },
                { code: 'CSE203', title: 'Software Development Lifecycle', credits: 3 },
                { code: 'CSE204', title: 'Introduction to Databases', credits: 3 },
                { code: 'CSE205', title: 'Web Development Fundamentals', credits: 3 },
                { code: 'CSE206', title: 'Software Testing Basics', credits: 3 },
                { code: 'CSE207', title: 'Object-Oriented Programming', credits: 4 },
                { code: 'CSE208', title: 'Software Project Management', credits: 3 },
                { code: 'CSE209', title: 'Version Control Systems', credits: 2 },
                { code: 'CSE210', title: 'Software Documentation', credits: 2 }
            ],
            'B.Sc Computer Software Engineering': [
                { code: 'CSE211', title: 'Advanced Software Engineering', credits: 3 },
                { code: 'CSE212', title: 'Advanced Programming II', credits: 4 },
                { code: 'CSE213', title: 'Software Architecture Basics', credits: 3 },
                { code: 'CSE214', title: 'Database Design', credits: 3 },
                { code: 'CSE215', title: 'Full Stack Development', credits: 3 },
                { code: 'CSE216', title: 'Quality Assurance', credits: 3 },
                { code: 'CSE217', title: 'Design Patterns', credits: 3 },
                { code: 'CSE218', title: 'Agile Methodologies', credits: 3 },
                { code: 'CSE219', title: 'DevOps Fundamentals', credits: 3 },
                { code: 'CSE220', title: 'Technical Writing', credits: 2 }
            ],
            'HND Accounting': [
                { code: 'ACC201', title: 'Financial Accounting I', credits: 3 },
                { code: 'ACC202', title: 'Cost Accounting', credits: 3 },
                { code: 'ACC203', title: 'Business Mathematics', credits: 3 },
                { code: 'ACC204', title: 'Business Law', credits: 3 },
                { code: 'ACC205', title: 'Business Communication', credits: 2 },
                { code: 'ACC206', title: 'Principles of Economics', credits: 3 },
                { code: 'ACC207', title: 'Introduction to Management', credits: 3 },
                { code: 'ACC208', title: 'Business Statistics', credits: 3 },
                { code: 'ACC209', title: 'Computer Applications in Accounting', credits: 3 },
                { code: 'ACC210', title: 'Introduction to Taxation', credits: 3 }
            ],
            'B.Sc Accounting': [
                { code: 'ACC211', title: 'Advanced Financial Accounting I', credits: 3 },
                { code: 'ACC212', title: 'Managerial Accounting', credits: 3 },
                { code: 'ACC213', title: 'Quantitative Methods', credits: 3 },
                { code: 'ACC214', title: 'Corporate Law', credits: 3 },
                { code: 'ACC215', title: 'Professional Communication', credits: 2 },
                { code: 'ACC216', title: 'Microeconomics', credits: 3 },
                { code: 'ACC217', title: 'Management Principles', credits: 3 },
                { code: 'ACC218', title: 'Statistical Analysis', credits: 3 },
                { code: 'ACC219', title: 'Accounting Information Systems', credits: 3 },
                { code: 'ACC220', title: 'Tax Fundamentals', credits: 3 }
            ],
            'HND Management': [
                { code: 'MGT201', title: 'Principles of Management', credits: 3 },
                { code: 'MGT202', title: 'Business Communication', credits: 2 },
                { code: 'MGT203', title: 'Organizational Behavior', credits: 3 },
                { code: 'MGT204', title: 'Business Mathematics', credits: 3 },
                { code: 'MGT205', title: 'Introduction to Marketing', credits: 3 },
                { code: 'MGT206', title: 'Business Law', credits: 3 },
                { code: 'MGT207', title: 'Human Resource Management', credits: 3 },
                { code: 'MGT208', title: 'Business Statistics', credits: 3 },
                { code: 'MGT209', title: 'Entrepreneurship', credits: 3 },
                { code: 'MGT210', title: 'Business Ethics', credits: 2 }
            ],
            'B.Sc Management': [
                { code: 'MGT211', title: 'Management Theory', credits: 3 },
                { code: 'MGT212', title: 'Corporate Communication', credits: 2 },
                { code: 'MGT213', title: 'Organizational Development', credits: 3 },
                { code: 'MGT214', title: 'Quantitative Methods', credits: 3 },
                { code: 'MGT215', title: 'Marketing Management', credits: 3 },
                { code: 'MGT216', title: 'Corporate Law', credits: 3 },
                { code: 'MGT217', title: 'Strategic HRM', credits: 3 },
                { code: 'MGT218', title: 'Research Methods', credits: 3 },
                { code: 'MGT219', title: 'Business Planning', credits: 3 },
                { code: 'MGT220', title: 'Corporate Ethics', credits: 2 }
            ],
            'HND Civil Engineering Technology': [
                { code: 'CET201', title: 'Engineering Mathematics I', credits: 3 },
                { code: 'CET202', title: 'Engineering Drawing', credits: 3 },
                { code: 'CET203', title: 'Surveying I', credits: 3 },
                { code: 'CET204', title: 'Construction Materials', credits: 3 },
                { code: 'CET205', title: 'Structural Analysis I', credits: 3 },
                { code: 'CET206', title: 'Soil Mechanics', credits: 3 },
                { code: 'CET207', title: 'Fluid Mechanics', credits: 3 },
                { code: 'CET208', title: 'Engineering Geology', credits: 3 },
                { code: 'CET209', title: 'Computer Applications in Engineering', credits: 2 },
                { code: 'CET210', title: 'Engineering Workshop', credits: 2 }
            ],
            'B.Sc Civil Engineering Technology': [
                { code: 'CET211', title: 'Advanced Engineering Mathematics', credits: 3 },
                { code: 'CET212', title: 'CAD for Civil Engineering', credits: 3 },
                { code: 'CET213', title: 'Advanced Surveying', credits: 3 },
                { code: 'CET214', title: 'Advanced Construction Materials', credits: 3 },
                { code: 'CET215', title: 'Structural Analysis II', credits: 3 },
                { code: 'CET216', title: 'Geotechnical Engineering', credits: 3 },
                { code: 'CET217', title: 'Hydraulics', credits: 3 },
                { code: 'CET218', title: 'Environmental Engineering', credits: 3 },
                { code: 'CET219', title: 'Project Management', credits: 2 },
                { code: 'CET220', title: 'Engineering Economics', credits: 2 }
            ]
        },
        '300': {
            'HND Physiotherapy': [
                { code: 'PHT301', title: 'Therapeutic Exercise', credits: 3 },
                { code: 'PHT302', title: 'Electrotherapy', credits: 3 },
                { code: 'PHT303', title: 'Manual Therapy', credits: 3 },
                { code: 'PHT304', title: 'Clinical Practice I', credits: 4 },
                { code: 'PHT305', title: 'Pathology', credits: 3 },
                { code: 'PHT306', title: 'Pharmacology I', credits: 3 },
                { code: 'PHT307', title: 'Kinesiology', credits: 3 },
                { code: 'PHT308', title: 'Cardiorespiratory Physiotherapy', credits: 3 },
                { code: 'PHT309', title: 'Musculoskeletal Physiotherapy I', credits: 3 },
                { code: 'PHT310', title: 'Research Methods in Health', credits: 3 }
            ],
            'B.Sc Physiotherapy': [
                { code: 'PHT311', title: 'Advanced Therapeutic Exercise', credits: 3 },
                { code: 'PHT312', title: 'Advanced Electrotherapy', credits: 3 },
                { code: 'PHT313', title: 'Advanced Manual Therapy', credits: 3 },
                { code: 'PHT314', title: 'Clinical Practice II', credits: 4 },
                { code: 'PHT315', title: 'Advanced Pathology', credits: 3 },
                { code: 'PHT316', title: 'Advanced Pharmacology', credits: 3 },
                { code: 'PHT317', title: 'Advanced Kinesiology', credits: 3 },
                { code: 'PHT318', title: 'Cardiorespiratory Rehabilitation', credits: 3 },
                { code: 'PHT319', title: 'Musculoskeletal Physiotherapy II', credits: 3 },
                { code: 'PHT320', title: 'Healthcare Research Methods', credits: 3 }
            ],
            'HND Nursing': [
                { code: 'NUR301', title: 'Advanced Medical-Surgical Nursing', credits: 4 },
                { code: 'NUR302', title: 'Advanced Maternal & Child Health', credits: 3 },
                { code: 'NUR303', title: 'Advanced Community Health Nursing', credits: 3 },
                { code: 'NUR304', title: 'Advanced Mental Health Nursing', credits: 3 },
                { code: 'NUR305', title: 'Nursing Administration', credits: 3 },
                { code: 'NUR306', title: 'Nursing Education', credits: 3 },
                { code: 'NUR307', title: 'Advanced Pharmacology for Nurses', credits: 3 },
                { code: 'NUR308', title: 'Nursing Research Methods', credits: 3 },
                { code: 'NUR309', title: 'Critical Care Nursing', credits: 3 },
                { code: 'NUR310', title: 'Nursing Informatics', credits: 3 }
            ],
            'B.Sc Nursing': [
                { code: 'NUR311', title: 'Advanced Critical Care Nursing', credits: 4 },
                { code: 'NUR312', title: 'Advanced Pediatric Nursing', credits: 3 },
                { code: 'NUR313', title: 'Advanced Geriatric Nursing', credits: 3 },
                { code: 'NUR314', title: 'Nursing Leadership & Management', credits: 3 },
                { code: 'NUR315', title: 'Nursing Education Principles', credits: 3 },
                { code: 'NUR316', title: 'Advanced Nursing Research', credits: 3 },
                { code: 'NUR317', title: 'Healthcare Informatics', credits: 3 },
                { code: 'NUR318', title: 'Advanced Healthcare Ethics', credits: 3 },
                { code: 'NUR319', title: 'Public Health Nursing Practice', credits: 3 },
                { code: 'NUR320', title: 'Nursing Quality Improvement', credits: 3 }
            ],
            'HND Computer Science & Networks': [
                { code: 'CSN301', title: 'Advanced Programming', credits: 4 },
                { code: 'CSN302', title: 'Database Management Systems', credits: 4 },
                { code: 'CSN303', title: 'Web Application Development', credits: 3 },
                { code: 'CSN304', title: 'Data Structures & Algorithms', credits: 4 },
                { code: 'CSN305', title: 'Operating Systems Administration', credits: 3 },
                { code: 'CSN306', title: 'Network Security', credits: 3 },
                { code: 'CSN307', title: 'Software Engineering', credits: 3 },
                { code: 'CSN308', title: 'Mobile Application Development', credits: 3 },
                { code: 'CSN309', title: 'Cloud Computing', credits: 3 },
                { code: 'CSN310', title: 'IT Project Management', credits: 3 }
            ],
            'B.Sc Computer Science & Networks': [
                { code: 'CSN311', title: 'Advanced Database Systems', credits: 4 },
                { code: 'CSN312', title: 'Enterprise Web Applications', credits: 3 },
                { code: 'CSN313', title: 'Advanced Data Structures', credits: 4 },
                { code: 'CSN314', title: 'Distributed Systems', credits: 3 },
                { code: 'CSN315', title: 'Advanced Network Security', credits: 3 },
                { code: 'CSN316', title: 'Advanced Software Engineering', credits: 3 },
                { code: 'CSN317', title: 'Cross-Platform Development', credits: 3 },
                { code: 'CSN318', title: 'Cloud Architecture', credits: 3 },
                { code: 'CSN319', title: 'IT Governance', credits: 3 },
                { code: 'CSN320', title: 'Computer Networks II', credits: 3 }
            ],
            'HND Computer Software Engineering': [
                { code: 'CSE301', title: 'Advanced Software Engineering', credits: 3 },
                { code: 'CSE302', title: 'Advanced Programming II', credits: 4 },
                { code: 'CSE303', title: 'Advanced Database Systems', credits: 3 },
                { code: 'CSE304', title: 'Advanced Web Development', credits: 3 },
                { code: 'CSE305', title: 'Software Testing & QA', credits: 3 },
                { code: 'CSE306', title: 'Advanced OOP', credits: 4 },
                { code: 'CSE307', title: 'Advanced Project Management', credits: 3 },
                { code: 'CSE308', title: 'CI/CD Pipelines', credits: 2 },
                { code: 'CSE309', title: 'Software Architecture', credits: 3 },
                { code: 'CSE310', title: 'Software Quality Assurance', credits: 3 }
            ],
            'B.Sc Computer Software Engineering': [
                { code: 'CSE311', title: 'Enterprise Software Engineering', credits: 3 },
                { code: 'CSE312', title: 'Functional Programming', credits: 4 },
                { code: 'CSE313', title: 'Database Optimization', credits: 3 },
                { code: 'CSE314', title: 'Microservices Architecture', credits: 3 },
                { code: 'CSE315', title: 'Performance Testing', credits: 3 },
                { code: 'CSE316', title: 'Domain-Driven Design', credits: 4 },
                { code: 'CSE317', title: 'Scaled Agile Framework', credits: 3 },
                { code: 'CSE318', title: 'Infrastructure as Code', credits: 3 },
                { code: 'CSE319', title: 'System Design', credits: 3 },
                { code: 'CSE320', title: 'Security Engineering', credits: 3 }
            ],
            'HND Accounting': [
                { code: 'ACC301', title: 'Intermediate Accounting', credits: 3 },
                { code: 'ACC302', title: 'Management Accounting', credits: 3 },
                { code: 'ACC303', title: 'Corporate Finance', credits: 3 },
                { code: 'ACC304', title: 'Auditing Principles', credits: 3 },
                { code: 'ACC305', title: 'Taxation II', credits: 3 },
                { code: 'ACC306', title: 'Financial Management', credits: 3 },
                { code: 'ACC307', title: 'Accounting Information Systems', credits: 3 },
                { code: 'ACC308', title: 'Business Ethics', credits: 2 },
                { code: 'ACC309', title: 'Advanced Financial Reporting', credits: 3 },
                { code: 'ACC310', title: 'Cost Management Systems', credits: 3 }
            ],
            'B.Sc Accounting': [
                { code: 'ACC311', title: 'Advanced Financial Accounting II', credits: 3 },
                { code: 'ACC312', title: 'Strategic Management Accounting', credits: 3 },
                { code: 'ACC313', title: 'Investment Analysis', credits: 3 },
                { code: 'ACC314', title: 'Internal Auditing', credits: 3 },
                { code: 'ACC315', title: 'International Taxation', credits: 3 },
                { code: 'ACC316', title: 'Treasury Management', credits: 3 },
                { code: 'ACC317', title: 'ERP Systems', credits: 3 },
                { code: 'ACC318', title: 'Professional Ethics', credits: 2 },
                { code: 'ACC319', title: 'Consolidated Financial Statements', credits: 3 },
                { code: 'ACC320', title: 'Activity-Based Costing', credits: 3 }
            ],
            'HND Management': [
                { code: 'MGT301', title: 'Advanced Management', credits: 3 },
                { code: 'MGT302', title: 'Strategic Management', credits: 3 },
                { code: 'MGT303', title: 'Advanced Organizational Behavior', credits: 3 },
                { code: 'MGT304', title: 'Advanced Marketing', credits: 3 },
                { code: 'MGT305', title: 'Financial Management', credits: 3 },
                { code: 'MGT306', title: 'Operations Management', credits: 3 },
                { code: 'MGT307', title: 'Advanced Human Resource Management', credits: 3 },
                { code: 'MGT308', title: 'Business Analytics', credits: 3 },
                { code: 'MGT309', title: 'International Business', credits: 3 },
                { code: 'MGT310', title: 'Business Strategy', credits: 3 }
            ],
            'B.Sc Management': [
                { code: 'MGT311', title: 'Strategic Leadership', credits: 3 },
                { code: 'MGT312', title: 'Corporate Strategy', credits: 3 },
                { code: 'MGT313', title: 'Change Management', credits: 3 },
                { code: 'MGT314', title: 'Digital Marketing', credits: 3 },
                { code: 'MGT315', title: 'Corporate Finance', credits: 3 },
                { code: 'MGT316', title: 'Supply Chain Management', credits: 3 },
                { code: 'MGT317', title: 'Talent Management', credits: 3 },
                { code: 'MGT318', title: 'Data-Driven Decision Making', credits: 3 },
                { code: 'MGT319', title: 'Global Business', credits: 3 },
                { code: 'MGT320', title: 'Competitive Strategy', credits: 3 }
            ],
            'HND Civil Engineering Technology': [
                { code: 'CET301', title: 'Engineering Mathematics II', credits: 3 },
                { code: 'CET302', title: 'Advanced Surveying', credits: 3 },
                { code: 'CET303', title: 'Structural Analysis II', credits: 3 },
                { code: 'CET304', title: 'Advanced Construction Materials', credits: 3 },
                { code: 'CET305', title: 'Foundation Engineering', credits: 3 },
                { code: 'CET306', title: 'Hydraulics', credits: 3 },
                { code: 'CET307', title: 'Transportation Engineering', credits: 3 },
                { code: 'CET308', title: 'Construction Management', credits: 3 },
                { code: 'CET309', title: 'Advanced Computer Applications', credits: 2 },
                { code: 'CET310', title: 'Engineering Project', credits: 3 }
            ],
            'B.Sc Civil Engineering Technology': [
                { code: 'CET311', title: 'Numerical Methods', credits: 3 },
                { code: 'CET312', title: 'GPS & GIS Applications', credits: 3 },
                { code: 'CET313', title: 'Structural Design I', credits: 3 },
                { code: 'CET314', title: 'Construction Technology', credits: 3 },
                { code: 'CET315', title: 'Deep Foundation Engineering', credits: 3 },
                { code: 'CET316', title: 'Hydrology', credits: 3 },
                { code: 'CET317', title: 'Highway Engineering', credits: 3 },
                { code: 'CET318', title: 'Construction Planning', credits: 3 },
                { code: 'CET319', title: 'BIM Applications', credits: 2 },
                { code: 'CET320', title: 'Engineering Research', credits: 3 }
            ]
        },
        '400': {
            'HND Physiotherapy': [
                { code: 'PHT401', title: 'Advanced Clinical Practice', credits: 4 },
                { code: 'PHT402', title: 'Sports Physiotherapy', credits: 3 },
                { code: 'PHT403', title: 'Pediatric Physiotherapy', credits: 3 },
                { code: 'PHT404', title: 'Geriatric Physiotherapy', credits: 3 },
                { code: 'PHT405', title: 'Research Project', credits: 6 },
                { code: 'PHT406', title: 'Healthcare Management', credits: 3 },
                { code: 'PHT407', title: 'Evidence-Based Practice', credits: 3 },
                { code: 'PHT408', title: 'Clinical Specialization', credits: 4 },
                { code: 'PHT409', title: 'Professional Development', credits: 2 },
                { code: 'PHT410', title: 'Clinical Internship', credits: 6 }
            ],
            'B.Sc Physiotherapy': [
                { code: 'PHT411', title: 'Advanced Clinical Practice II', credits: 4 },
                { code: 'PHT412', title: 'Advanced Sports Physiotherapy', credits: 3 },
                { code: 'PHT413', title: 'Advanced Pediatric Physiotherapy', credits: 3 },
                { code: 'PHT414', title: 'Advanced Geriatric Physiotherapy', credits: 3 },
                { code: 'PHT415', title: 'Advanced Research Project', credits: 6 },
                { code: 'PHT416', title: 'Healthcare Administration', credits: 3 },
                { code: 'PHT417', title: 'Advanced Evidence-Based Practice', credits: 3 },
                { code: 'PHT418', title: 'Specialist Clinical Practice', credits: 4 },
                { code: 'PHT419', title: 'Professional Leadership', credits: 2 },
                { code: 'PHT420', title: 'Advanced Clinical Internship', credits: 6 }
            ],
            'HND Nursing': [
                { code: 'NUR401', title: 'Advanced Nursing Practice', credits: 4 },
                { code: 'NUR402', title: 'Nursing Research Project', credits: 6 },
                { code: 'NUR403', title: 'Nursing Management', credits: 3 },
                { code: 'NUR404', title: 'Nursing Education', credits: 3 },
                { code: 'NUR405', title: 'Advanced Clinical Practice', credits: 4 },
                { code: 'NUR406', title: 'Nursing Leadership', credits: 3 },
                { code: 'NUR407', title: 'Nursing Quality Improvement', credits: 3 },
                { code: 'NUR408', title: 'Advanced Nursing Ethics', credits: 2 },
                { code: 'NUR409', title: 'Nursing Internship', credits: 6 },
                { code: 'NUR410', title: 'Professional Development', credits: 2 }
            ],
            'B.Sc Nursing': [
                { code: 'NUR411', title: 'Expert Nursing Practice', credits: 4 },
                { code: 'NUR412', title: 'Advanced Research Project', credits: 6 },
                { code: 'NUR413', title: 'Healthcare Administration', credits: 3 },
                { code: 'NUR414', title: 'Nursing Curriculum Development', credits: 3 },
                { code: 'NUR415', title: 'Specialist Clinical Practice', credits: 4 },
                { code: 'NUR416', title: 'Executive Nursing Leadership', credits: 3 },
                { code: 'NUR417', title: 'Healthcare Quality Systems', credits: 3 },
                { code: 'NUR418', title: 'Bioethics', credits: 2 },
                { code: 'NUR419', title: 'Advanced Nursing Internship', credits: 6 },
                { code: 'NUR420', title: 'Professional Leadership', credits: 2 }
            ],
            'HND Computer Science & Networks': [
                { code: 'CSN401', title: 'Software Engineering', credits: 3 },
                { code: 'CSN402', title: 'Artificial Intelligence', credits: 4 },
                { code: 'CSN403', title: 'Cloud Native Applications', credits: 3 },
                { code: 'CSN404', title: 'Advanced Cybersecurity', credits: 3 },
                { code: 'CSN405', title: 'Data Mining', credits: 3 },
                { code: 'CSN406', title: 'Distributed Systems', credits: 3 },
                { code: 'CSN407', title: 'Research Project', credits: 6 },
                { code: 'CSN408', title: 'Professional Practice', credits: 3 },
                { code: 'CSN409', title: 'Emerging Technologies', credits: 3 },
                { code: 'CSN410', title: 'Industry Project', credits: 6 }
            ],
            'B.Sc Computer Science & Networks': [
                { code: 'CSN411', title: 'Advanced Software Architecture', credits: 3 },
                { code: 'CSN412', title: 'Machine Learning', credits: 4 },
                { code: 'CSN413', title: 'Serverless Computing', credits: 3 },
                { code: 'CSN414', title: 'Ethical Hacking', credits: 3 },
                { code: 'CSN415', title: 'Big Data Analytics', credits: 3 },
                { code: 'CSN416', title: 'Microservices', credits: 3 },
                { code: 'CSN417', title: 'Advanced Research Project', credits: 6 },
                { code: 'CSN418', title: 'Professional Ethics', credits: 3 },
                { code: 'CSN419', title: 'Innovation & Technology', credits: 3 },
                { code: 'CSN420', title: 'Capstone Project', credits: 6 }
            ],
            'HND Computer Software Engineering': [
                { code: 'CSE401', title: 'Advanced Software Architecture', credits: 3 },
                { code: 'CSE402', title: 'Advanced Software Design', credits: 3 },
                { code: 'CSE403', title: 'Software Testing & QA II', credits: 3 },
                { code: 'CSE404', title: 'DevOps Practices', credits: 3 },
                { code: 'CSE405', title: 'Software Project Management II', credits: 3 },
                { code: 'CSE406', title: 'Software Security', credits: 3 },
                { code: 'CSE407', title: 'Software Research Project', credits: 6 },
                { code: 'CSE408', title: 'Software Professional Practice', credits: 3 },
                { code: 'CSE409', title: 'Software Industry Trends', credits: 3 },
                { code: 'CSE410', title: 'Software Capstone Project', credits: 6 }
            ],
            'B.Sc Computer Software Engineering': [
                { code: 'CSE411', title: 'Enterprise Architecture', credits: 3 },
                { code: 'CSE412', title: 'Software Product Management', credits: 3 },
                { code: 'CSE413', title: 'Automated Testing', credits: 3 },
                { code: 'CSE414', title: 'Site Reliability Engineering', credits: 3 },
                { code: 'CSE415', title: 'Technical Program Management', credits: 3 },
                { code: 'CSE416', title: 'Secure Software Development', credits: 3 },
                { code: 'CSE417', title: 'Advanced Research Project', credits: 6 },
                { code: 'CSE418', title: 'Engineering Leadership', credits: 3 },
                { code: 'CSE419', title: 'Emerging Technologies', credits: 3 },
                { code: 'CSE420', title: 'Industry Capstone', credits: 6 }
            ],
            'HND Accounting': [
                { code: 'ACC401', title: 'Advanced Financial Accounting', credits: 4 },
                { code: 'ACC402', title: 'Auditing II', credits: 3 },
                { code: 'ACC403', title: 'Taxation III', credits: 3 },
                { code: 'ACC404', title: 'Financial Management II', credits: 3 },
                { code: 'ACC405', title: 'Corporate Reporting', credits: 3 },
                { code: 'ACC406', title: 'Research Project', credits: 4 },
                { code: 'ACC407', title: 'Industry Internship', credits: 6 },
                { code: 'ACC408', title: 'Professional Practice', credits: 3 },
                { code: 'ACC409', title: 'Accounting Information Systems II', credits: 3 },
                { code: 'ACC410', title: 'Capstone Project', credits: 6 }
            ],
            'B.Sc Accounting': [
                { code: 'ACC411', title: 'Advanced Corporate Accounting', credits: 4 },
                { code: 'ACC412', title: 'Forensic Accounting', credits: 3 },
                { code: 'ACC413', title: 'Tax Planning', credits: 3 },
                { code: 'ACC414', title: 'Financial Strategy', credits: 3 },
                { code: 'ACC415', title: 'IFRS Applications', credits: 3 },
                { code: 'ACC416', title: 'Advanced Research Project', credits: 4 },
                { code: 'ACC417', title: 'Professional Internship', credits: 6 },
                { code: 'ACC418', title: 'CPA Preparation', credits: 3 },
                { code: 'ACC419', title: 'Business Intelligence', credits: 3 },
                { code: 'ACC420', title: 'Capstone Experience', credits: 6 }
            ],
            'HND Management': [
                { code: 'MGT401', title: 'Strategic Management II', credits: 3 },
                { code: 'MGT402', title: 'Business Analytics', credits: 3 },
                { code: 'MGT403', title: 'International Business Management', credits: 3 },
                { code: 'MGT404', title: 'Advanced Financial Management', credits: 3 },
                { code: 'MGT405', title: 'Business Research Project', credits: 4 },
                { code: 'MGT406', title: 'Management Internship', credits: 6 },
                { code: 'MGT407', title: 'Professional Management Practice', credits: 3 },
                { code: 'MGT408', title: 'Business Strategy Implementation', credits: 3 },
                { code: 'MGT409', title: 'Management Capstone', credits: 6 },
                { code: 'MGT410', title: 'Leadership Development', credits: 3 }
            ],
            'B.Sc Management': [
                { code: 'MGT411', title: 'Strategic Planning', credits: 3 },
                { code: 'MGT412', title: 'Advanced Analytics', credits: 3 },
                { code: 'MGT413', title: 'Global Strategy', credits: 3 },
                { code: 'MGT414', title: 'Investment Management', credits: 3 },
                { code: 'MGT415', title: 'Advanced Research Project', credits: 4 },
                { code: 'MGT416', title: 'Executive Internship', credits: 6 },
                { code: 'MGT417', title: 'Consulting Practice', credits: 3 },
                { code: 'MGT418', title: 'Strategy Execution', credits: 3 },
                { code: 'MGT419', title: 'Capstone Experience', credits: 6 },
                { code: 'MGT420', title: 'Executive Leadership', credits: 3 }
            ],
            'HND Civil Engineering Technology': [
                { code: 'CET401', title: 'Advanced Structural Analysis', credits: 3 },
                { code: 'CET402', title: 'Advanced Geotechnics', credits: 3 },
                { code: 'CET403', title: 'Advanced Transportation Engineering', credits: 3 },
                { code: 'CET404', title: 'Construction Project Management', credits: 3 },
                { code: 'CET405', title: 'Engineering Research Project', credits: 4 },
                { code: 'CET406', title: 'Engineering Internship', credits: 6 },
                { code: 'CET407', title: 'Professional Engineering Practice', credits: 3 },
                { code: 'CET408', title: 'Engineering Capstone Project', credits: 6 },
                { code: 'CET409', title: 'Advanced Engineering Design', credits: 3 },
                { code: 'CET410', title: 'Engineering Management', credits: 3 }
            ],
            'B.Sc Civil Engineering Technology': [
                { code: 'CET411', title: 'Structural Design II', credits: 3 },
                { code: 'CET412', title: 'Advanced Geotechnical Design', credits: 3 },
                { code: 'CET413', title: 'Traffic Engineering', credits: 3 },
                { code: 'CET414', title: 'Construction Risk Management', credits: 3 },
                { code: 'CET415', title: 'Advanced Research Project', credits: 4 },
                { code: 'CET416', title: 'Professional Internship', credits: 6 },
                { code: 'CET417', title: 'Engineering Consultancy', credits: 3 },
                { code: 'CET418', title: 'Capstone Experience', credits: 6 },
                { code: 'CET419', title: 'Sustainable Design', credits: 3 },
                { code: 'CET420', title: 'Project Leadership', credits: 3 }
            ]
        },
        '500': {
            'HND Physiotherapy': [
                { code: 'PHT501', title: 'Expert Clinical Practice', credits: 4 },
                { code: 'PHT502', title: 'Research Thesis', credits: 6 },
                { code: 'PHT503', title: 'Professional Practice II', credits: 3 },
                { code: 'PHT504', title: 'Clinical Internship II', credits: 6 },
                { code: 'PHT505', title: 'Healthcare Systems Management', credits: 3 },
                { code: 'PHT506', title: 'Evidence-Based Practice II', credits: 3 },
                { code: 'PHT507', title: 'Advanced Clinical Specialization', credits: 4 },
                { code: 'PHT508', title: 'Professional Development II', credits: 2 },
                { code: 'PHT509', title: 'Healthcare Policy', credits: 3 },
                { code: 'PHT510', title: 'Capstone Experience', credits: 6 }
            ],
            'B.Sc Physiotherapy': [
                { code: 'PHT511', title: 'Expert Clinical Practice II', credits: 4 },
                { code: 'PHT512', title: 'Advanced Research Thesis', credits: 6 },
                { code: 'PHT513', title: 'Advanced Professional Practice', credits: 3 },
                { code: 'PHT514', title: 'Expert Clinical Internship', credits: 6 },
                { code: 'PHT515', title: 'Healthcare Systems Leadership', credits: 3 },
                { code: 'PHT516', title: 'Expert Evidence-Based Practice', credits: 3 },
                { code: 'PHT517', title: 'Expert Clinical Specialization', credits: 4 },
                { code: 'PHT518', title: 'Professional Leadership', credits: 2 },
                { code: 'PHT519', title: 'Healthcare Policy & Advocacy', credits: 3 },
                { code: 'PHT520', title: 'Doctoral Capstone', credits: 6 }
            ],
            'HND Nursing': [
                { code: 'NUR501', title: 'Expert Nursing Practice', credits: 4 },
                { code: 'NUR502', title: 'Nursing Research Thesis', credits: 6 },
                { code: 'NUR503', title: 'Advanced Professional Practice', credits: 3 },
                { code: 'NUR504', title: 'Expert Clinical Internship', credits: 6 },
                { code: 'NUR505', title: 'Healthcare Systems Leadership', credits: 3 },
                { code: 'NUR506', title: 'Expert Evidence-Based Practice', credits: 3 },
                { code: 'NUR507', title: 'Nursing Specialization', credits: 4 },
                { code: 'NUR508', title: 'Expert Professional Development', credits: 2 },
                { code: 'NUR509', title: 'Healthcare Policy & Advocacy', credits: 3 },
                { code: 'NUR510', title: 'Nursing Capstone', credits: 6 }
            ],
            'B.Sc Nursing': [
                { code: 'NUR511', title: 'Expert Nursing Practice II', credits: 4 },
                { code: 'NUR512', title: 'Doctoral Research', credits: 6 },
                { code: 'NUR513', title: 'Expert Professional Practice', credits: 3 },
                { code: 'NUR514', title: 'Advanced Expert Internship', credits: 6 },
                { code: 'NUR515', title: 'Advanced Healthcare Leadership', credits: 3 },
                { code: 'NUR516', title: 'Advanced Evidence-Based Practice', credits: 3 },
                { code: 'NUR517', title: 'Advanced Nursing Specialization', credits: 4 },
                { code: 'NUR518', title: 'Advanced Professional Development', credits: 2 },
                { code: 'NUR519', title: 'Advanced Healthcare Policy', credits: 3 },
                { code: 'NUR520', title: 'Nursing Doctoral Capstone', credits: 6 }
            ],
            'HND Computer Science & Networks': [
                { code: 'CSN501', title: 'Capstone Project', credits: 6 },
                { code: 'CSN502', title: 'Advanced Research Topics', credits: 4 },
                { code: 'CSN503', title: 'Industry Internship', credits: 6 },
                { code: 'CSN504', title: 'Professional Practice II', credits: 3 },
                { code: 'CSN505', title: 'Emerging Technologies II', credits: 3 },
                { code: 'CSN506', title: 'Advanced Project Management', credits: 3 },
                { code: 'CSN507', title: 'Research Thesis', credits: 6 },
                { code: 'CSN508', title: 'Industry Project II', credits: 6 },
                { code: 'CSN509', title: 'Professional Certification', credits: 3 },
                { code: 'CSN510', title: 'Graduate Seminar', credits: 2 }
            ],
            'B.Sc Computer Science & Networks': [
                { code: 'CSN511', title: 'Advanced Capstone', credits: 6 },
                { code: 'CSN512', title: 'Research Innovation', credits: 4 },
                { code: 'CSN513', title: 'Advanced Industry Internship', credits: 6 },
                { code: 'CSN514', title: 'Professional Leadership', credits: 3 },
                { code: 'CSN515', title: 'Technology Futures', credits: 3 },
                { code: 'CSN516', title: 'Strategic IT Management', credits: 3 },
                { code: 'CSN517', title: 'Doctoral Research', credits: 6 },
                { code: 'CSN518', title: 'Enterprise Project', credits: 6 },
                { code: 'CSN519', title: 'Industry Certification', credits: 3 },
                { code: 'CSN520', title: 'Doctoral Seminar', credits: 2 }
            ],
            'HND Computer Software Engineering': [
                { code: 'CSE501', title: 'Software Capstone Project', credits: 6 },
                { code: 'CSE502', title: 'Advanced Software Research', credits: 4 },
                { code: 'CSE503', title: 'Software Industry Internship', credits: 6 },
                { code: 'CSE504', title: 'Advanced Software Practice', credits: 3 },
                { code: 'CSE505', title: 'Software Innovation', credits: 3 },
                { code: 'CSE506', title: 'Advanced Software Management', credits: 3 },
                { code: 'CSE507', title: 'Software Research Thesis', credits: 6 },
                { code: 'CSE508', title: 'Advanced Software Project', credits: 6 },
                { code: 'CSE509', title: 'Software Professional Certification', credits: 3 },
                { code: 'CSE510', title: 'Software Graduate Seminar', credits: 2 }
            ],
            'B.Sc Computer Software Engineering': [
                { code: 'CSE511', title: 'Advanced Software Capstone', credits: 6 },
                { code: 'CSE512', title: 'Software Research Innovation', credits: 4 },
                { code: 'CSE513', title: 'Expert Industry Internship', credits: 6 },
                { code: 'CSE514', title: 'Software Leadership', credits: 3 },
                { code: 'CSE515', title: 'Software Entrepreneurship', credits: 3 },
                { code: 'CSE516', title: 'Engineering Management', credits: 3 },
                { code: 'CSE517', title: 'Doctoral Software Research', credits: 6 },
                { code: 'CSE518', title: 'Enterprise Software Project', credits: 6 },
                { code: 'CSE519', title: 'Expert Certification', credits: 3 },
                { code: 'CSE520', title: 'Doctoral Engineering Seminar', credits: 2 }
            ],
            'HND Accounting': [
                { code: 'ACC501', title: 'Advanced Accounting Research', credits: 6 },
                { code: 'ACC502', title: 'Professional Practice II', credits: 3 },
                { code: 'ACC503', title: 'Industry Internship II', credits: 6 },
                { code: 'ACC504', title: 'Advanced Taxation', credits: 3 },
                { code: 'ACC505', title: 'Financial Strategy', credits: 3 },
                { code: 'ACC506', title: 'Corporate Governance', credits: 3 },
                { code: 'ACC507', title: 'Research Thesis', credits: 6 },
                { code: 'ACC508', title: 'Professional Ethics II', credits: 2 },
                { code: 'ACC509', title: 'Industry Project', credits: 6 },
                { code: 'ACC510', title: 'Capstone Experience', credits: 6 }
            ],
            'B.Sc Accounting': [
                { code: 'ACC511', title: 'Doctoral Accounting Research', credits: 6 },
                { code: 'ACC512', title: 'Expert Professional Practice', credits: 3 },
                { code: 'ACC513', title: 'Executive Internship', credits: 6 },
                { code: 'ACC514', title: 'International Tax Strategy', credits: 3 },
                { code: 'ACC515', title: 'CFO Leadership', credits: 3 },
                { code: 'ACC516', title: 'Governance & Compliance', credits: 3 },
                { code: 'ACC517', title: 'Doctoral Thesis', credits: 6 },
                { code: 'ACC518', title: 'Professional Leadership', credits: 2 },
                { code: 'ACC519', title: 'Strategic Project', credits: 6 },
                { code: 'ACC520', title: 'Doctoral Capstone', credits: 6 }
            ],
            'HND Management': [
                { code: 'MGT501', title: 'Advanced Management Research', credits: 6 },
                { code: 'MGT502', title: 'Executive Management Practice', credits: 3 },
                { code: 'MGT503', title: 'Advanced Management Internship', credits: 6 },
                { code: 'MGT504', title: 'Strategic Business Analysis', credits: 3 },
                { code: 'MGT505', title: 'Global Business Strategy', credits: 3 },
                { code: 'MGT506', title: 'Advanced Corporate Governance', credits: 3 },
                { code: 'MGT507', title: 'Management Research Thesis', credits: 6 },
                { code: 'MGT508', title: 'Executive Leadership', credits: 3 },
                { code: 'MGT509', title: 'Advanced Industry Project', credits: 6 },
                { code: 'MGT510', title: 'Management Capstone Experience', credits: 6 }
            ],
            'B.Sc Management': [
                { code: 'MGT511', title: 'Doctoral Management Research', credits: 6 },
                { code: 'MGT512', title: 'C-Suite Practice', credits: 3 },
                { code: 'MGT513', title: 'Executive Internship', credits: 6 },
                { code: 'MGT514', title: 'Enterprise Analysis', credits: 3 },
                { code: 'MGT515', title: 'Global Leadership', credits: 3 },
                { code: 'MGT516', title: 'Board Governance', credits: 3 },
                { code: 'MGT517', title: 'Doctoral Thesis', credits: 6 },
                { code: 'MGT518', title: 'Transformational Leadership', credits: 3 },
                { code: 'MGT519', title: 'Strategic Enterprise Project', credits: 6 },
                { code: 'MGT520', title: 'Doctoral Capstone', credits: 6 }
            ],
            'HND Civil Engineering Technology': [
                { code: 'CET501', title: 'Advanced Engineering Research', credits: 6 },
                { code: 'CET502', title: 'Professional Engineering Practice II', credits: 3 },
                { code: 'CET503', title: 'Advanced Engineering Internship', credits: 6 },
                { code: 'CET504', title: 'Engineering Innovation', credits: 3 },
                { code: 'CET505', title: 'Advanced Engineering Management', credits: 3 },
                { code: 'CET506', title: 'Engineering Project Leadership', credits: 3 },
                { code: 'CET507', title: 'Engineering Research Thesis', credits: 6 },
                { code: 'CET508', title: 'Professional Engineering Certification', credits: 3 },
                { code: 'CET509', title: 'Advanced Industry Project', credits: 6 },
                { code: 'CET510', title: 'Engineering Capstone Experience', credits: 6 }
            ],
            'B.Sc Civil Engineering Technology': [
                { code: 'CET511', title: 'Doctoral Engineering Research', credits: 6 },
                { code: 'CET512', title: 'Expert Engineering Practice', credits: 3 },
                { code: 'CET513', title: 'Executive Engineering Internship', credits: 6 },
                { code: 'CET514', title: 'Engineering Entrepreneurship', credits: 3 },
                { code: 'CET515', title: 'Engineering Executive Management', credits: 3 },
                { code: 'CET516', title: 'Program Leadership', credits: 3 },
                { code: 'CET517', title: 'Doctoral Engineering Thesis', credits: 6 },
                { code: 'CET518', title: 'Chartered Engineer Preparation', credits: 3 },
                { code: 'CET519', title: 'Enterprise Engineering Project', credits: 6 },
                { code: 'CET520', title: 'Doctoral Engineering Capstone', credits: 6 }
            ]
        }
    };

    const allCourses = [];
    let courseId = 1;

    Object.entries(programCourses).forEach(([level, programs]) => {
        Object.entries(programs).forEach(([program, courses]) => {
            courses.forEach(course => {
                allCourses.push({
                    id: `course_${courseId++}`,
                    code: course.code,
                    title: course.title,
                    credits: course.credits || 3,
                    department: program,
                    level: level,
                    description: course.description || `${course.title} - Part of the ${program} program at level ${level}.`
                });
            });
        });
    });

    console.log(`Generated ${allCourses.length} total courses`);
    return allCourses;
};
