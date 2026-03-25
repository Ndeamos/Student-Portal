// Initialize toastr
if (typeof toastr !== 'undefined') {
    toastr.options = {
        closeButton: true,
        progressBar: true,
        positionClass: 'toast-top-right',
        timeOut: 5000,
        extendedTimeOut: 2000,
        preventDuplicates: true
    };
}

// Initialize Socket.IO
let socket;

// DOM Elements
const newTicketBtn = document.getElementById('newTicketBtn');
const viewHistoryBtn = document.getElementById('viewHistoryBtn');
const createFirstTicketBtn = document.getElementById('createFirstTicket');
const ticketForm = document.getElementById('ticketForm');
const ticketList = document.getElementById('ticketList');
const noTickets = document.getElementById('noTickets');
const fileInput = document.getElementById('attachments');
const fileList = document.getElementById('fileList');

// User data
let currentUser = null;

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    // Load user data
    loadUserData();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initialize WebSocket connection
    initializeWebSocket();
    
    // Load tickets if on history tab
    if (window.location.hash === '#history') {
        switchTab('ticket-history');
    } else {
        // Check for saved draft
        loadDraft();
    }
    
    // Update user info in the top bar
    updateUserInfo();
});

// Load user data from localStorage
function loadUserData() {
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || {};
    
    if (!currentUser || !currentUser.id) {
        // Redirect to login if not authenticated
        window.location.href = 'index.html';
        return;
    }
    
    // Update UI with user data
    updateUserInfo();
}

// Update user info in the top bar
function updateUserInfo() {
    const userFullName = document.getElementById('userFullName');
    const userLogin = document.getElementById('userLogin');
    
    if (userFullName) userFullName.textContent = currentUser.fullName || 'Welcome';
    if (userLogin) userLogin.textContent = currentUser.email || 'Click to view profile';
}

// Setup event listeners
function setupEventListeners() {
    // Tab switching
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.getAttribute('data-tab');
            switchTab(tabId);
        });
    });
    
    // New Ticket button
    if (newTicketBtn) {
        newTicketBtn.addEventListener('click', () => {
            switchTab('new-ticket');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
    
    // View History button
    if (viewHistoryBtn) {
        viewHistoryBtn.addEventListener('click', () => {
            switchTab('ticket-history');
            loadTickets();
        });
    }
    
    // Create First Ticket button
    if (createFirstTicketBtn) {
        createFirstTicketBtn.addEventListener('click', () => {
            switchTab('new-ticket');
        });
    }
    
    // File input change
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelect);
    }
    
    // Form submission
    if (ticketForm) {
        ticketForm.addEventListener('submit', handleSubmitTicket);
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Save Draft button
    const saveDraftBtn = document.getElementById('saveDraftBtn');
    if (saveDraftBtn) {
        saveDraftBtn.addEventListener('click', saveAsDraft);
    }
}

// Switch between tabs
function switchTab(tabId) {
    // Update active tab
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        if (tab.getAttribute('data-tab') === tabId) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });
    
    // Show active tab content
    tabContents.forEach(content => {
        if (content.id === tabId) {
            content.classList.add('active');
        } else {
            content.classList.remove('active');
        }
    });
    
    // Update URL hash
    window.location.hash = tabId === 'ticket-history' ? 'history' : '';
    
    // Load tickets if switching to history tab
    if (tabId === 'ticket-history') {
        loadTickets();
    }
}

// Initialize WebSocket connection
function initializeWebSocket() {
    // In a real app, you would connect to your WebSocket server
    // socket = io('https://your-websocket-server.com');
    
    // socket.on('connect', () => {
    //     console.log('Connected to WebSocket server');
    //     
    //     // Join user's room for real-time updates
    //     if (currentUser && currentUser.id) {
    //         socket.emit('join_user_room', { userId: currentUser.id });
    //     }
    // });
    
    // // Handle new ticket created
    // socket.on('ticket_created', (data) => {
    //     if (data.userId === currentUser.id) {
    //         toastr.success('Your support ticket has been created successfully!');
    //         loadTickets();
    //     }
    // });
    
    // // Handle ticket status updates
    // socket.on('ticket_updated', (data) => {
    //     if (data.userId === currentUser.id) {
    //         toastr.info(`Ticket #${data.ticketId} has been updated: ${data.status}`);
    //         loadTickets();
    //     }
    // });
}

// Handle file selection
function handleFileSelect(event) {
    const files = event.target.files;
    fileList.innerHTML = '';
    
    if (files.length > 5) {
        toastr.warning('You can upload a maximum of 5 files');
        return;
    }
    
    for (let i = 0; i < Math.min(files.length, 5); i++) {
        const file = files[i];
        const fileSize = (file.size / (1024 * 1024)).toFixed(2); // Convert to MB
        
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            toastr.warning(`File ${file.name} exceeds the 5MB size limit`);
            continue;
        }
        
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <i class="fas fa-file"></i>
            <span>${file.name} (${fileSize} MB)</span>
            <button type="button" class="remove-file" data-index="${i}" style="margin-left: auto; background: none; border: none; color: #dc3545; cursor: pointer;">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        fileList.appendChild(fileItem);
    }
    
    // Add event listeners to remove buttons
    document.querySelectorAll('.remove-file').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            removeFile(index);
        });
    });
}

// Remove file from the file list
function removeFile(index) {
    const dt = new DataTransfer();
    const input = fileInput;
    const { files } = input;
    
    for (let i = 0; i < files.length; i++) {
        if (index !== i) {
            dt.items.add(files[i]);
        }
    }
    
    input.files = dt.files;
    
    // Trigger change event to update the UI
    const event = new Event('change');
    fileInput.dispatchEvent(event);
}

// Handle form submission
function handleSubmitTicket(e) {
    e.preventDefault();
    
    // Get form data
    const subject = document.getElementById('subject').value.trim();
    const department = document.getElementById('department').value;
    const priority = document.getElementById('priority').value;
    const message = document.getElementById('message').value.trim();
    const files = fileInput.files;
    
    // Simple validation
    if (!subject || !department || !message) {
        toastr.error('Please fill in all required fields');
        return;
    }
    
    // Disable submit button
    const submitBtn = document.getElementById('submitTicketBtn');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    }
    
    // Create form data for file upload
    const formData = new FormData();
    formData.append('subject', subject);
    formData.append('department', department);
    formData.append('priority', priority);
    formData.append('message', message);
    
    // Append files if any
    for (let i = 0; i < files.length; i++) {
        formData.append('attachments', files[i]);
    }
    
    // In a real app, you would send this to your backend API
    // For now, we'll simulate an API call
    setTimeout(() => {
        // Create ticket object
        const ticket = {
            id: 'TKT-' + Date.now().toString().slice(-6),
            subject,
            department,
            priority,
            status: 'open',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            userId: currentUser.id,
            userName: currentUser.fullName || 'User',
            message,
            files: Array.from(files).map(file => ({
                name: file.name,
                size: file.size,
                type: file.type
            }))
        };
        
        // Save to localStorage (simulating database)
        const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        tickets.unshift(ticket);
        localStorage.setItem('supportTickets', JSON.stringify(tickets));
        
        // Clear draft if exists
        localStorage.removeItem('supportDraft');
        
        // Show success message
        toastr.success('Your support ticket has been submitted successfully!');
        
        // Reset form
        if (ticketForm) ticketForm.reset();
        if (fileList) fileList.innerHTML = '';
        
        // Switch to ticket history
        switchTab('ticket-history');
        loadTickets();
        
        // Re-enable submit button
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Ticket';
        }
        
    }, 1500);
}

// Save ticket as draft
function saveAsDraft() {
    // Get form data
    const subject = document.getElementById('subject').value.trim();
    const department = document.getElementById('department').value;
    const priority = document.getElementById('priority').value;
    const message = document.getElementById('message').value.trim();
    
    // Create draft object
    const draft = {
        subject,
        department,
        priority,
        message,
        lastSaved: new Date().toISOString()
    };
    
    // Save to localStorage
    localStorage.setItem('supportDraft', JSON.stringify(draft));
    
    // Show success message
    toastr.info('Draft saved successfully');
}

// Load saved draft
function loadDraft() {
    const draft = JSON.parse(localStorage.getItem('supportDraft') || '{}');
    
    if (draft.subject || draft.message) {
        document.getElementById('subject').value = draft.subject || '';
        document.getElementById('department').value = draft.department || '';
        document.getElementById('priority').value = draft.priority || 'medium';
        document.getElementById('message').value = draft.message || '';
        
        // Show a message that a draft was loaded
        toastr.info('Draft loaded. You can continue editing your ticket.');
    }
}

// Load tickets for the current user
function loadTickets() {
    // In a real app, you would fetch this from your API
    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const userTickets = tickets.filter(ticket => ticket.userId === currentUser.id);
    
    // Clear current list
    if (ticketList) {
        ticketList.innerHTML = '';
        
        if (userTickets.length === 0) {
            // Show no tickets message
            noTickets.style.display = 'block';
            ticketList.appendChild(noTickets);
            return;
        }
        
        // Hide no tickets message
        noTickets.style.display = 'none';
        
        // Add tickets to the list
        userTickets.forEach(ticket => {
            const ticketElement = createTicketElement(ticket);
            ticketList.appendChild(ticketElement);
        });
    }
}

// Create ticket element for the ticket list
function createTicketElement(ticket) {
    const ticketElement = document.createElement('div');
    ticketElement.className = 'ticket-item';
    
    // Format dates
    const createdAt = new Date(ticket.createdAt);
    const formattedDate = createdAt.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Get priority class
    let priorityClass = '';
    switch(ticket.priority) {
        case 'high':
        case 'urgent':
            priorityClass = 'priority-high';
            break;
        case 'medium':
            priorityClass = 'priority-medium';
            break;
        case 'low':
        default:
            priorityClass = 'priority-low';
    }
    
    // Get status class
    let statusClass = 'status-' + (ticket.status || 'open');
    let statusText = (ticket.status || 'open').charAt(0).toUpperCase() + (ticket.status || 'open').slice(1);
    
    // Create ticket HTML
    ticketElement.innerHTML = `
        <div class="ticket-info">
            <h4>${ticket.subject || 'No Subject'}</h4>
            <div class="ticket-meta">
                <span class="ticket-department">${ticket.department || 'No Department'}</span>
                <span class="ticket-status ${statusClass}">${statusText}</span>
                <span class="ticket-priority ${priorityClass}">
                    <i class="fas fa-${ticket.priority === 'urgent' ? 'exclamation-triangle' : 'flag'}"></i>
                    ${ticket.priority || 'medium'}
                </span>
                <span class="ticket-date">${formattedDate}</span>
            </div>
            <p>${ticket.message ? (ticket.message.length > 150 ? ticket.message.substring(0, 150) + '...' : ticket.message) : 'No description'}</p>
            ${ticket.files && ticket.files.length > 0 ? 
                `<div class="ticket-files" style="margin-top: 0.5rem;">
                    <i class="fas fa-paperclip" style="margin-right: 0.5rem;"></i>
                    <span>${ticket.files.length} ${ticket.files.length === 1 ? 'file' : 'files'} attached</span>
                </div>` : ''
            }
        </div>
        <div class="ticket-actions">
            <span class="ticket-id">#${ticket.id || 'N/A'}</span>
            <button class="btn btn-secondary btn-sm view-ticket" data-ticket-id="${ticket.id}" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;">
                <i class="fas fa-eye"></i> View
            </button>
        </div>
    `;
    
    // Add event listener to view button
    const viewBtn = ticketElement.querySelector('.view-ticket');
    if (viewBtn) {
        viewBtn.addEventListener('click', (e) => {
            e.preventDefault();
            viewTicketDetails(ticket.id);
        });
    }
    
    return ticketElement;
}

// View ticket details
function viewTicketDetails(ticketId) {
    // In a real app, you would navigate to a ticket details page
    // or show a modal with the ticket details
    toastr.info(`Viewing ticket #${ticketId} - This would show ticket details in a real app`);
    
    // For demo purposes, we'll just log the ticket
    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const ticket = tickets.find(t => t.id === ticketId);
    console.log('Ticket details:', ticket);
}

// Handle logout
function handleLogout(e) {
    if (e) e.preventDefault();
    
    // Call the logout function from auth.js if it exists
    if (typeof handleLogout === 'function') {
        handleLogout();
    } else {
        // Fallback logout
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

// Make functions available globally
window.switchTab = switchTab;
