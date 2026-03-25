class AdminDashboard {
    constructor() {
        this.apiBase = '/api/admin';
        this.init();
    }

    async init() {
        await this.loadDashboardStats();
        this.setupEventListeners();
    }

    async loadDashboardStats() {
        try {
            const [students, courses] = await Promise.all([
                this.fetchData('/students'),
                this.fetchData('/courses')
            ]);
            
            document.getElementById('totalStudents').textContent = students.count || 0;
            document.getElementById('totalCourses').textContent = courses.count || 0;
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to load dashboard data');
        }
    }

    async fetchData(endpoint) {
        const response = await fetch(`${this.apiBase}${endpoint}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        return await response.json();
    }

    setupEventListeners() {
        // Add event listeners for navigation, forms, etc.
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.loadSection(link.dataset.section);
            });
        });
    }

    async loadSection(section) {
        // Load content for the selected section
        console.log(`Loading ${section} section...`);
        // Implementation for loading different sections
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.admin = new AdminDashboard();
});