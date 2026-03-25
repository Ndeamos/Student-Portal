// School to program mapping
const schoolPrograms = {
    'health': [
        'HND Physiotherapy',
        'B.Sc Physiotherapy',
        'HND Nursing',
        'B.Sc Nursing',
        'HND Pharmacy Technology',
        'B.Sc Pharmacy Technology',
        'HND Mid-Wifery',
        'B.Sc Mid-Wifery',
        'HND LAB-Tech',
        'B.Sc LAB-Tech'
    ],
    'engineering': [
        'HND Computer Software Engineering',
        'B.Sc Computer Software Engineering',
        'HND Computer Science & Networks',
        'B.Sc Computer Science & Networks',
        'HND Database Management',
        'B.Sc Database Management',
        'HND Hardware Maintenance',
        'B.Sc Hardware Maintenance',
        'HND Computer Graphics & Web Design',
        'B.Sc Computer Graphics & Web Design',
        'HND E-Commerce & Digital Marketing',
        'B.Sc E-Commerce & Digital Marketing',
        'HND Electrotechnics',
        'B.Sc Electrotechnics',
        'HND Electronics',
        'B.Sc Electronics',
        'HND Electrical Power System',
        'B.Sc Electrical Power System',
        'HND Industrial Computing & Automation',
        'B.Sc Industrial Computing & Automation',
        'HND Telecommunication',
        'B.Sc Telecommunication',
        'HND Network & Security',
        'B.Sc Network & Security'
    ],
    'agriculture': [
        'HND Agro Pastoral Adviser',
        'B.Sc Agro Pastoral Adviser',
        'HND Agro Pastoral Entrepreneurship',
        'B.Sc Agro Pastoral Entrepreneurship',
        'HND Food Technology',
        'B.Sc Food Technology',
        'HND Animal Production Technology',
        'B.Sc Animal Production Technology',
        'HND Crop Production & Technology',
        'B.Sc Crop Production & Technology'
    ],
    'management': [
        'HND Management',
        'B.Sc Management',
        'HND Accounting',
        'B.Sc Accounting',
        'HND Marketing',
        'B.Sc Marketing',
        'HND Project Management',
        'B.Sc Project Management',
        'HND Human Resource Management',
        'B.Sc Human Resource Management',
        'HND Banking & Finance',
        'B.Sc Banking & Finance',
        'HND Logistics & Transport',
        'B.Sc Logistics & Transport',
        'HND Assistant Manager',
        'HND Public Service & Administration'
    ],
    'civil': [
        'HND Civil Engineering Technology',
        'B.Sc Civil Engineering Technology',
        'HND Topography',
        'B.Sc Topography',
        'HND Urban Planning',
        'B.Sc Urban Planning',
        'HND Geotechnics',
        'B.Sc Geotechnics',
        'HND Sanitary Installation & Plumbing',
        'B.Sc Sanitary Installation & Plumbing',
        'HND Building Science & Technology',
        'B.Sc Building Science & Technology',
        'HND Wood Work',
        'B.Sc Wood Work'
    ]
};

// Generate a unique ID
function generateUniqueId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substring(2, 11);
}

// Function to toggle program visibility based on selected school
function togglePrograms() {
    const schoolSelect = document.getElementById('school');
    const programSelect = document.getElementById('program');
    const levelSelect = document.getElementById('level');
    const programContainer = document.getElementById('programContainer');

    if (!schoolSelect || !programSelect || !levelSelect || !programContainer) {
        console.error('Required elements not found');
        return;
    }

    // Clear existing options except the first one
    programSelect.innerHTML = '<option value="" selected disabled>-- Select Program --</option>';

    // Reset level selection and disable it
    levelSelect.innerHTML = '<option value="" selected disabled>-- Select Level --</option>';
    levelSelect.disabled = true;

    // If a school is selected, populate the programs
    const selectedSchool = schoolSelect.value;

    if (selectedSchool && schoolPrograms[selectedSchool]) {
        // Show the program container when a school is selected
        programContainer.style.display = 'block';

        // Get programs for the selected school
        const programs = schoolPrograms[selectedSchool];

        // Add programs to the dropdown
        programs.forEach(program => {
            const option = document.createElement('option');
            option.value = program;
            option.textContent = program;
            programSelect.appendChild(option);
        });

        // Enable program selection
        programSelect.disabled = false;
    } else {
        // Hide program container if no school is selected or school has no programs
        programContainer.style.display = 'none';
        programSelect.disabled = true;
    }
}

// Function to update level selection
function updateLevels() {
    const programSelect = document.getElementById('program');
    const levelSelect = document.getElementById('level');

    // Clear existing options except the first one
    levelSelect.innerHTML = '<option value="" selected disabled>-- Select Level --</option>';

    // If a program is selected, enable and populate levels
    if (programSelect.value) {
        // Add level options
        const levels = ['200', '300', '400', '500'];
        levels.forEach(level => {
            const option = document.createElement('option');
            option.value = level;
            option.textContent = `Level ${level}`;
            levelSelect.appendChild(option);
        });
        levelSelect.disabled = false;
    }
}

// Show error message
function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    if (errorMessage) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
        errorMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// Hide error message
function hideError() {
    const errorMessage = document.getElementById('errorMessage');
    if (errorMessage) {
        errorMessage.style.display = 'none';
    }
}

// Show/hide loading state
function setLoading(loading) {
    const loadingEl = document.getElementById('loading');
    if (loadingEl) {
        loadingEl.style.display = loading ? 'block' : 'none';
    }
    document.body.style.opacity = loading ? 0.7 : 1;
    document.body.style.pointerEvents = loading ? 'none' : 'auto';
}

// Initialize event listeners when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check if already logged in
    if (localStorage.getItem('currentUser')) {
        window.location.href = 'dashboard.html';
        return;
    }

    // Initialize users array in localStorage if it doesn't exist
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }

    // Get all form elements
    const schoolSelect = document.getElementById('school');
    const programSelect = document.getElementById('program');
    const programContainer = document.getElementById('programContainer');
    const registerForm = document.getElementById('registerForm');

    // Initialize program container as hidden
    if (programContainer) {
        programContainer.style.display = 'none';
    }

    // Set up event listeners for dropdowns
    if (schoolSelect) {
        schoolSelect.addEventListener('change', togglePrograms);
    }

    if (programSelect) {
        programSelect.addEventListener('change', updateLevels);
    }

    // Toggle password visibility
    const togglePassword = document.querySelector('.toggle-password');
    const passwordInput = document.getElementById('password');

    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }

    // Form submission handler
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            hideError();

            // Get form values
            const fullName = document.getElementById('fullName').value.trim();
            const studentId = document.getElementById('studentId').value.trim();
            const userType = document.getElementById('userType').value;
            const school = document.getElementById('school');
            const schoolValue = school.value;
            const schoolText = school.options[school.selectedIndex].text;
            const program = document.getElementById('program').value;
            const level = document.getElementById('level').value;
            const email = document.getElementById('email').value.trim();
            const dateOfBirth = document.getElementById('dateOfBirth').value;
            const gender = document.getElementById('gender').value;
            const phone = document.getElementById('phone').value.trim();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;

            // Validation
            if (!fullName || !studentId || !userType || !schoolValue || !program || !level || !email || !dateOfBirth || !gender || !phone || !password || !confirmPassword) {
                showError('Please fill in all required fields.');
                return;
            }

            // Password validation
            if (password.length < 6) {
                showError('Password must be at least 6 characters long.');
                return;
            }

            if (password !== confirmPassword) {
                showError('Passwords do not match.');
                return;
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                showError('Please enter a valid email address.');
                return;
            }

            // Check if user already exists
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const existingUser = users.find(u => u.studentId === studentId || u.email === email);

            if (existingUser) {
                if (existingUser.studentId === studentId) {
                    showError('A user with this Student ID already exists.');
                } else {
                    showError('A user with this email already exists.');
                }
                return;
            }

            setLoading(true);

            // Create user data object
            const userData = {
                id: generateUniqueId(),
                fullName: fullName,
                studentId: studentId,
                userType: userType,
                school: schoolText,
                schoolCode: schoolValue,
                program: program,
                level: level,
                email: email,
                dateOfBirth: dateOfBirth,
                gender: gender,
                phone: phone,
                password: password, // In production, this should be hashed
                academicYear: '2024/2025',
                semester: 'First Semester',
                registrationDate: new Date().toISOString(),
                createdAt: new Date().toISOString()
            };

            // Save to users array
            users.push(userData);
            localStorage.setItem('users', JSON.stringify(users));

            // Save current user (without password for security)
            const currentUserData = { ...userData };
            delete currentUserData.password;
            localStorage.setItem('currentUser', JSON.stringify(currentUserData));

            // Simulate a brief delay for better UX
            setTimeout(() => {
                setLoading(false);
                // Redirect based on user type
                if (userType === 'super') {
                    window.location.href = 'admin_portal.html';
                } else {
                    window.location.href = 'dashboard.html';
                }
            }, 500);
        });
    }
});
