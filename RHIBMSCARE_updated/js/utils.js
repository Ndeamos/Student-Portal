// utils.js
function getCurrentRegistration() {
    const registeredCourses = JSON.parse(localStorage.getItem('registeredCourses') || '[]');
    // Get the most recent registration
    return registeredCourses.length > 0 ? registeredCourses[registeredCourses.length - 1] : null;
}

function calculateGrade(score) {
    if (score >= 70) return 'A';
    if (score >= 60) return 'B';
    if (score >= 50) return 'C';
    if (score >= 45) return 'D';
    if (score >= 40) return 'E';
    return 'F';
}

function calculateStatus(score) {
    return score >= 40 ? 'Passed' : 'Failed';
}

export { getCurrentRegistration, calculateGrade, calculateStatus };