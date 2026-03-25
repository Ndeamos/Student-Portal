// /js/admin.js
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Fetch and display dashboard stats
        await loadDashboardStats();
        
        // Set up navigation
        setupNavigation();
        
        // Load initial content
        loadSection('students');
    } catch (error) {
        console.error('Error initializing admin panel:', error);
        showError('Failed to initialize admin panel');
    }
});

async function loadDashboardStats() {
    try {
        const response = await fetch('/api/admin/dashboard/stats', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        if (!response.ok) throw new Error('Failed to load stats');
        
        const { students, courses } = await response.json();
        document.getElementById('totalStudents').textContent = students;
        document.getElementById('totalCourses').textContent = courses;
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
        throw error;
    }
}

function setupNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = e.target.dataset.section;
            loadSection(section);
        });
    });
}

async function loadSection(section) {
    const contentDiv = document.getElementById('content');
    contentDiv.innerHTML = '<p>Loading...</p>';
    
    try {
        let html = '';
        switch(section) {
            case 'students':
                html = await loadStudents();
                break;
            case 'courses':
                html = await loadCourses();
                break;
            case 'settings':
                html = '<h2>Settings</h2><p>Settings management coming soon</p>';
                break;
            default:
                html = '<h2>Section not found</h2>';
        }
        contentDiv.innerHTML = html;
    } catch (error) {
        console.error(`Error loading section ${section}:`, error);
        contentDiv.innerHTML = '<p>Error loading content</p>';
    }
}

async function loadStudents() {
    const response = await fetch('/api/admin/students', {
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
    });
    
    if (!response.ok) throw new Error('Failed to load students');
    
    const students = await response.json();
    
    let html = `
        <h2>Manage Students</h2>
        <table class="data-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    students.forEach(student => {
        html += `
            <tr>
                <td>${student._id}</td>
                <td>${student.name}</td>
                <td>${student.email}</td>
                <td>
                    <button class="btn-edit" data-id="${student._id}">Edit</button>
                    <button class="btn-delete" data-id="${student._id}">Delete</button>
                </td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
        <button id="addStudentBtn" class="btn-primary">Add New Student</button>
    `;
    
    return html;
}

async function loadCourses() {
    // Similar implementation for courses
    return `
        <h2>Manage Courses</h2>
        <p>Course management coming soon</p>
    `;
}

function showError(message) {
    // Simple error notification
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    document.body.prepend(errorDiv);
    setTimeout(() => errorDiv.remove(), 5000);
}