document.addEventListener('DOMContentLoaded', function() {
    // Check if already logged in
    if (localStorage.getItem('currentUser')) {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        // Redirect based on user type
        if (currentUser.userType === 'super') {
            window.location.href = 'admin_portal.html';
        } else {
            window.location.href = 'dashboard.html';
        }
        return;
    }

    // Initialize users array in localStorage if it doesn't exist
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }

    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

    // Toggle password visibility
    const togglePasswordBtns = document.querySelectorAll('.password-toggle');
    togglePasswordBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const input = this.previousElementSibling || document.getElementById('password');
            const icon = this.querySelector('i');

            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.replace('fa-eye', 'fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.replace('fa-eye-slash', 'fa-eye');
            }
        });
    });

    // Also handle the old toggle-password class for backwards compatibility
    const togglePassword = document.querySelector('.toggle-password');
    const password = document.getElementById('password');

    if (togglePassword && password) {
        togglePassword.addEventListener('click', function() {
            const type = password.getAttribute('type') === 'password' ? 'text' : 'password';
            password.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const studentIdInput = document.getElementById('studentId');
            const passwordInput = document.getElementById('password');
            const submitBtn = this.querySelector('button[type="submit"]');

            const studentId = studentIdInput.value.trim();
            const passwordValue = passwordInput.value;

            // Show loading state
            if (submitBtn) {
                submitBtn.classList.add('loading');
                submitBtn.disabled = true;
            }

            // Hide previous error
            if (errorMessage) {
                errorMessage.style.display = 'none';
                errorMessage.classList.remove('visible');
            }

            try {
                const users = JSON.parse(localStorage.getItem('users') || '[]');
                const user = users.find(u =>
                    (u.studentId === studentId || u.email === studentId) &&
                    u.password === passwordValue
                );

                if (user) {
                    // Store current user in session (excluding password for security)
                    localStorage.setItem('currentUser', JSON.stringify({
                        id: user.id,
                        fullName: user.fullName,
                        email: user.email,
                        studentId: user.studentId,
                        school: user.school,
                        program: user.program,
                        level: user.level,
                        phone: user.phone,
                        userType: user.userType || 'student',
                        dateOfBirth: user.dateOfBirth,
                        gender: user.gender,
                        academicYear: user.academicYear || '2024/2025',
                        semester: user.semester || 'First Semester'
                    }));

                    // Redirect based on user type
                    if (user.userType === 'super') {
                        window.location.href = 'admin_portal.html';
                    } else {
                        window.location.href = 'dashboard.html';
                    }
                } else {
                    showError('Invalid student ID/email or password');
                    if (submitBtn) {
                        submitBtn.classList.remove('loading');
                        submitBtn.disabled = false;
                    }
                }
            } catch (error) {
                console.error('Login error:', error);
                showError('An error occurred during login. Please try again.');
                if (submitBtn) {
                    submitBtn.classList.remove('loading');
                    submitBtn.disabled = false;
                }
            }
        });
    }

    function showError(message) {
        if (errorMessage) {
            errorMessage.textContent = message;
            errorMessage.style.display = 'block';
            errorMessage.classList.add('visible');
            errorMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
});
