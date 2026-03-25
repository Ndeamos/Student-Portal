// This script will update the navigation in all HTML files to include the Resit Registration link
const fs = require('fs');
const path = require('path');

// List of HTML files to update
const htmlFiles = [
    'dashboard.html',
    'form-b.html',
    'registered-courses.html',
    'resit-registration.html',
    'profile.html',
    'support.html',
    'account-settings.html',
    'ticket-history.html',
    'courses.html',
    'ca.html',
    'final-results.html',
    'notifications.html'
];

// The navigation script to add
const navScript = '\n    <!-- Navigation Script -->\n    <script src="js/update-navigation.js"></script>';

// Update each HTML file
htmlFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    
    // Check if file exists
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Check if the script is already added
        if (!content.includes('update-navigation.js')) {
            // Add the script before the closing body tag
            if (content.includes('</body>')) {
                content = content.replace('</body>', `${navScript}\n</body>`);
                fs.writeFileSync(filePath, content, 'utf8');
                console.log(`Updated navigation in ${file}`);
            } else {
                console.warn(`Could not find </body> tag in ${file}`);
            }
        } else {
            console.log(`Navigation already up to date in ${file}`);
        }
    } else {
        console.warn(`File not found: ${file}`);
    }
});

console.log('Navigation update complete!');
