// update-navigation.js
document.addEventListener('DOMContentLoaded', function() {
    // Find the navigation container
    const navLinks = document.querySelector('.nav-links ul');
    
    if (!navLinks) return;
    
    // Create the resit registration link
    const resitRegistrationLink = document.createElement('li');
    resitRegistrationLink.innerHTML = `
        <a href="resit-registration.html">
            <i class="fas fa-redo"></i>
            <span>Resit Registration</span>
        </a>
    `;
    
    // Find the position to insert the new link (after Registered Courses)
    const registeredCoursesLink = Array.from(navLinks.children).find(li => 
        li.querySelector('a[href*="registered-courses.html"]')
    );
    
    if (registeredCoursesLink) {
        // Insert after Registered Courses
        registeredCoursesLink.parentNode.insertBefore(
            resitRegistrationLink,
            registeredCoursesLink.nextElementSibling
        );
    } else {
        // Fallback: append to the end
        navLinks.appendChild(resitRegistrationLink);
    }
    
    // Highlight the current page in the navigation
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navLinksList = navLinks.querySelectorAll('a');
    
    navLinksList.forEach(link => {
        const href = link.getAttribute('href');
        if (href && currentPath.includes(href)) {
            link.classList.add('active');
            
            // Also ensure the parent li has active class if needed
            const parentLi = link.closest('li');
            if (parentLi) {
                parentLi.classList.add('active');
            }
        } else {
            link.classList.remove('active');
            const parentLi = link.closest('li');
            if (parentLi) {
                parentLi.classList.remove('active');
            }
        }
    });
});
