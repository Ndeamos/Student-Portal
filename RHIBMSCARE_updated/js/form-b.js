// Form B JavaScript - Auto-populates from registered courses

// Global variables
let currentUser = null;
let currentRegistration = null;

// Initialize the page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (!currentUser.studentId) {
        window.location.href = 'login.html';
        return;
    }

    // Set current date
    const now = new Date();
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const dateElement = document.getElementById('formDate');
    if (dateElement) {
        dateElement.textContent = now.toLocaleDateString('en-US', options);
    }

    // Load user data
    loadUserData();

    // Load registered courses
    loadRegisteredCourses();

    // Set up event listeners
    setupEventListeners();
});

// Set up event listeners
function setupEventListeners() {
    // Print button
    const printBtn = document.getElementById('printFormB');
    if (printBtn) {
        printBtn.addEventListener('click', handlePrint);
    }

    // Download PDF button
    const downloadPdfBtn = document.getElementById('downloadFormB');
    if (downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', handleDownloadPdf);
    }

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
}

// Handle print functionality
function handlePrint() {
    window.print();
}

// Handle PDF download - creates a proper Form B PDF
async function handleDownloadPdf() {
    const button = document.getElementById('downloadFormB');
    if (!button) return;

    // Show loading state
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating PDF...';
    button.disabled = true;

    try {
        // Create PDF using jsPDF
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 15;
        let yPos = margin;

        // Helper function to add centered text
        const addCenteredText = (text, y, fontSize = 12, fontStyle = 'normal') => {
            pdf.setFontSize(fontSize);
            pdf.setFont('helvetica', fontStyle);
            const textWidth = pdf.getTextWidth(text);
            pdf.text(text, (pageWidth - textWidth) / 2, y);
        };

        // Header
        pdf.setFillColor(44, 62, 80);
        pdf.rect(0, 0, pageWidth, 35, 'F');

        pdf.setTextColor(255, 255, 255);
        addCenteredText('RHIBMS UNIVERSITY INSTITUTE - BUEA', 12, 14, 'bold');
        addCenteredText('STUDENT COURSE REGISTRATION FORM (FORM B)', 22, 12, 'bold');
        addCenteredText(`Academic Year: ${currentUser.academicYear || '2024/2025'} - ${currentUser.semester || 'First Semester'}`, 30, 10, 'normal');

        yPos = 45;
        pdf.setTextColor(0, 0, 0);

        // Student Information Section
        pdf.setFillColor(240, 240, 240);
        pdf.rect(margin, yPos, pageWidth - 2 * margin, 8, 'F');
        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'bold');
        pdf.text('STUDENT INFORMATION', margin + 3, yPos + 6);
        yPos += 12;

        // Student details in two columns
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');

        const leftCol = margin + 3;
        const rightCol = pageWidth / 2 + 5;

        const addLabelValue = (label, value, x, y) => {
            pdf.setFont('helvetica', 'bold');
            pdf.text(label + ':', x, y);
            pdf.setFont('helvetica', 'normal');
            pdf.text(value || 'N/A', x + pdf.getTextWidth(label + ': ') + 2, y);
        };

        addLabelValue('Full Name', currentUser.fullName, leftCol, yPos);
        addLabelValue('Student ID', currentUser.studentId, rightCol, yPos);
        yPos += 7;

        addLabelValue('Program', currentUser.program, leftCol, yPos);
        addLabelValue('Level', currentUser.level ? `Level ${currentUser.level}` : 'N/A', rightCol, yPos);
        yPos += 7;

        addLabelValue('School', currentUser.school || 'N/A', leftCol, yPos);
        addLabelValue('Email', currentUser.email, rightCol, yPos);
        yPos += 7;

        const registrationDate = currentRegistration ? new Date(currentRegistration.registeredAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A';
        addLabelValue('Registration Date', registrationDate, leftCol, yPos);
        yPos += 15;

        // Registered Courses Section
        pdf.setFillColor(240, 240, 240);
        pdf.rect(margin, yPos, pageWidth - 2 * margin, 8, 'F');
        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'bold');
        pdf.text('REGISTERED COURSES', margin + 3, yPos + 6);
        yPos += 12;

        // Get courses
        const courses = currentRegistration ? currentRegistration.courses : [];

        if (courses.length > 0) {
            // Table header
            const colWidths = [15, 30, 90, 20, 25];
            const colX = [margin, margin + 15, margin + 45, margin + 135, margin + 155];

            pdf.setFillColor(52, 73, 94);
            pdf.rect(margin, yPos, pageWidth - 2 * margin, 8, 'F');
            pdf.setTextColor(255, 255, 255);
            pdf.setFontSize(9);
            pdf.setFont('helvetica', 'bold');

            pdf.text('S/N', colX[0] + 2, yPos + 6);
            pdf.text('Code', colX[1] + 2, yPos + 6);
            pdf.text('Course Title', colX[2] + 2, yPos + 6);
            pdf.text('Credits', colX[3] + 2, yPos + 6);
            pdf.text('Status', colX[4] + 2, yPos + 6);

            yPos += 8;
            pdf.setTextColor(0, 0, 0);
            pdf.setFont('helvetica', 'normal');

            // Table rows
            let totalCredits = 0;
            courses.forEach((course, index) => {
                // Alternate row colors
                if (index % 2 === 0) {
                    pdf.setFillColor(249, 249, 249);
                    pdf.rect(margin, yPos, pageWidth - 2 * margin, 7, 'F');
                }

                pdf.text(String(index + 1), colX[0] + 2, yPos + 5);
                pdf.text(course.code || 'N/A', colX[1] + 2, yPos + 5);

                // Truncate long titles
                let title = course.title || 'Untitled';
                if (pdf.getTextWidth(title) > 85) {
                    while (pdf.getTextWidth(title + '...') > 85) {
                        title = title.slice(0, -1);
                    }
                    title += '...';
                }
                pdf.text(title, colX[2] + 2, yPos + 5);

                pdf.text(String(course.credits || 0), colX[3] + 5, yPos + 5);
                pdf.text(course.status || 'Pending', colX[4] + 2, yPos + 5);

                totalCredits += parseInt(course.credits) || 0;
                yPos += 7;

                // Check if we need a new page
                if (yPos > pageHeight - 50) {
                    pdf.addPage();
                    yPos = margin;
                }
            });

            // Total row
            pdf.setFillColor(44, 62, 80);
            pdf.rect(margin, yPos, pageWidth - 2 * margin, 8, 'F');
            pdf.setTextColor(255, 255, 255);
            pdf.setFont('helvetica', 'bold');
            pdf.text('TOTAL CREDITS:', colX[2] + 50, yPos + 6);
            pdf.text(String(totalCredits), colX[3] + 5, yPos + 6);

            yPos += 15;
            pdf.setTextColor(0, 0, 0);
        } else {
            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'italic');
            pdf.text('No courses registered yet.', margin + 3, yPos + 5);
            yPos += 15;
        }

        // Signature Section
        if (yPos > pageHeight - 60) {
            pdf.addPage();
            yPos = margin;
        }

        yPos += 10;
        pdf.setFillColor(240, 240, 240);
        pdf.rect(margin, yPos, pageWidth - 2 * margin, 8, 'F');
        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'bold');
        pdf.text('SIGNATURES', margin + 3, yPos + 6);
        yPos += 15;

        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');

        // Student signature
        pdf.text('Student Signature:', margin + 3, yPos);
        pdf.line(margin + 40, yPos, margin + 90, yPos);
        pdf.text('Date:', margin + 95, yPos);
        pdf.line(margin + 110, yPos, margin + 140, yPos);

        yPos += 15;

        // Academic Advisor signature
        pdf.text('Academic Advisor:', margin + 3, yPos);
        pdf.line(margin + 40, yPos, margin + 90, yPos);
        pdf.text('Date:', margin + 95, yPos);
        pdf.line(margin + 110, yPos, margin + 140, yPos);

        yPos += 15;

        // Department Head signature
        pdf.text('Department Head:', margin + 3, yPos);
        pdf.line(margin + 40, yPos, margin + 90, yPos);
        pdf.text('Date:', margin + 95, yPos);
        pdf.line(margin + 110, yPos, margin + 140, yPos);

        // Footer
        pdf.setFontSize(8);
        pdf.setTextColor(128, 128, 128);
        const footerText = `Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })} | RHIBMSCARE Student Portal`;
        addCenteredText(footerText, pageHeight - 10, 8, 'normal');

        // Save the PDF
        const fileName = `Form-B_${currentUser.studentId}_${currentUser.academicYear?.replace('/', '-') || 'Academic-Year'}.pdf`;
        pdf.save(fileName);

        showNotification('Form B downloaded successfully!', 'success');

    } catch (error) {
        console.error('Error generating PDF:', error);
        showNotification('Error generating PDF. Please try again.', 'error');
    } finally {
        button.innerHTML = originalText;
        button.disabled = false;
    }
}

// Load user data from localStorage
function loadUserData() {
    try {
        if (!currentUser || !currentUser.studentId) {
            window.location.href = 'login.html';
            return;
        }

        // Update the UI with user data
        updateUserInfo(currentUser);

    } catch (error) {
        console.error('Error loading user data:', error);
        showNotification('Error loading user data. Please try again.', 'error');
    }
}

// Update user information in the form
function updateUserInfo(user) {
    // Update header user name
    const userFullNameElement = document.getElementById('userFullName');
    if (userFullNameElement) {
        userFullNameElement.textContent = user.fullName || 'User';
    }

    // Update student information section
    const elements = {
        'studentName': user.fullName || 'Not Available',
        'studentRegNo': user.studentId || 'Not Available',
        'studentProgram': user.program || 'Not Available',
        'studentLevel': user.level ? `Level ${user.level}` : 'Not Available',
        'academicYearValue': user.academicYear || '2024/2025',
        'semesterValue': user.semester || 'First Semester'
    };

    Object.entries(elements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    });

    // Update page title
    document.title = `Form B - ${user.fullName || 'Student'} | RHIBMSCARE`;
}

// Load registered courses
function loadRegisteredCourses() {
    try {
        const savedRegistrations = JSON.parse(localStorage.getItem('registeredCourses') || '[]');

        // Filter for current user
        const userRegistrations = savedRegistrations.filter(r => r.studentId === currentUser.studentId);

        if (userRegistrations.length > 0) {
            currentRegistration = userRegistrations[userRegistrations.length - 1];
            displayRegisteredCourses(currentRegistration.courses || []);
            updateDashboardStats(currentRegistration.courses || []);
        } else {
            displayRegisteredCourses([]);
            updateDashboardStats([]);
        }

    } catch (error) {
        console.error('Error loading registered courses:', error);
        showNotification('Error loading courses. Please try again.', 'error');
    }
}

// Display registered courses in the table
function displayRegisteredCourses(courses) {
    const tbody = document.getElementById('registeredCoursesList');
    const noCoursesMessage = document.getElementById('noCoursesMessage');

    if (!tbody) return;

    tbody.innerHTML = '';

    if (!courses || courses.length === 0) {
        if (noCoursesMessage) {
            noCoursesMessage.style.display = 'block';
            noCoursesMessage.innerHTML = `
                <div style="text-align: center; padding: 30px;">
                    <i class="fas fa-info-circle" style="font-size: 48px; color: #3498db; margin-bottom: 15px;"></i>
                    <p>No courses registered yet.</p>
                    <p style="color: #666; margin-top: 10px;">Please register your courses first to generate Form B.</p>
                    <button onclick="window.location.href='courses.html'" class="btn btn-primary" style="margin-top: 15px;">
                        <i class="fas fa-plus"></i> Register Courses
                    </button>
                </div>
            `;
        }
        return;
    }

    if (noCoursesMessage) noCoursesMessage.style.display = 'none';

    let totalCredits = 0;

    courses.forEach((course, index) => {
        const row = document.createElement('tr');
        const credits = parseInt(course.credits) || 0;
        totalCredits += credits;

        row.innerHTML = `
            <td><strong>${course.code || 'N/A'}</strong></td>
            <td>${course.title || 'Untitled Course'}</td>
            <td class="text-center">${credits}</td>
            <td><span class="course-type">Core</span></td>
        `;

        tbody.appendChild(row);
    });

    // Add total row
    const totalRow = document.createElement('tr');
    totalRow.className = 'total-row';
    totalRow.innerHTML = `
        <td colspan="2" style="text-align: right; font-weight: bold;">Total Credits:</td>
        <td class="text-center" style="font-weight: bold; color: #2c3e50;">${totalCredits}</td>
        <td></td>
    `;
    tbody.appendChild(totalRow);
}

// Update dashboard statistics
function updateDashboardStats(courses = []) {
    const totalCredits = courses.reduce((sum, course) => sum + (parseInt(course.credits) || 0), 0);
    const requiredCredits = 15; // Minimum required credits

    // Update stats
    const totalCreditsEl = document.getElementById('totalCreditsCard');
    const coursesCountEl = document.getElementById('coursesCount');
    const creditsProgressEl = document.getElementById('creditsProgress');
    const registrationStatusEl = document.getElementById('registrationStatus');

    if (totalCreditsEl) totalCreditsEl.textContent = totalCredits;
    if (coursesCountEl) coursesCountEl.textContent = courses.length;

    // Update progress bar
    if (creditsProgressEl) {
        const progress = Math.min(100, (totalCredits / requiredCredits) * 100);
        creditsProgressEl.style.width = `${progress}%`;
    }

    // Update registration status
    if (registrationStatusEl) {
        const statusValue = registrationStatusEl.querySelector('.stat-value');
        if (statusValue) {
            if (totalCredits >= requiredCredits) {
                statusValue.textContent = 'Complete';
                registrationStatusEl.classList.add('success');
                registrationStatusEl.classList.remove('warning');
            } else if (totalCredits > 0) {
                statusValue.textContent = 'In Progress';
                registrationStatusEl.classList.add('warning');
                registrationStatusEl.classList.remove('success');
            } else {
                statusValue.textContent = 'Not Started';
                registrationStatusEl.classList.remove('success', 'warning');
            }
        }
    }
}

// Show notification
function showNotification(message, type = 'info') {
    let container = document.getElementById('notification-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'notification-container';
        container.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 10000;';
        document.body.appendChild(container);
    }

    const notification = document.createElement('div');
    notification.style.cssText = `
        background: ${type === 'error' ? '#f8d7da' : type === 'success' ? '#d4edda' : '#d1ecf1'};
        color: ${type === 'error' ? '#721c24' : type === 'success' ? '#155724' : '#0c5460'};
        padding: 15px 20px;
        margin-bottom: 10px;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 300px;
        opacity: 0;
        transform: translateX(100%);
        transition: opacity 0.3s, transform 0.3s;
    `;

    const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle';
    notification.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span style="flex: 1;">${message}</span>
        <button onclick="this.parentElement.remove()" style="background: none; border: none; cursor: pointer; font-size: 1.2em;">&times;</button>
    `;

    container.prepend(notification);

    // Animate in
    requestAnimationFrame(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    });

    // Auto-remove after 5 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Handle logout
function handleLogout(e) {
    if (e) e.preventDefault();
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Make functions available globally
window.loadRegisteredCourses = loadRegisteredCourses;
