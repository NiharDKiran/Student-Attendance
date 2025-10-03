// dashboard.js

// This function runs as soon as the page loads
document.addEventListener('DOMContentLoaded', () => {
    const statusDiv = document.getElementById('status');
    const logoutButton = document.getElementById('logoutButton');

    // 1. Check for authentication token
    const token = localStorage.getItem('token');
    
    if (!token) {
        // If no token is found, redirect to the login page
        statusDiv.innerText = 'Access Denied. Redirecting to login...';
        statusDiv.style.color = '#ff4d4d'; // Change color to indicate error
        
        // Redirect after a short delay
        setTimeout(() => {
            window.location.href = '/'; // Assuming your login page is at the root
        }, 2000);

        return; // Stop further execution
    }

    // 2. If token exists, update the status message
    if (statusDiv) statusDiv.innerText = 'Login successful. Attendance has been recorded.';
    const userBadge = document.getElementById('user-badge');
    if (userBadge) userBadge.textContent = localStorage.getItem('student_id') ? `ID: ${localStorage.getItem('student_id')}` : 'Welcome';

    // 3. Add functionality to the logout button
    if (logoutButton) logoutButton.addEventListener('click', () => {
        // Clear user data from local storage
        localStorage.removeItem('token');
        localStorage.removeItem('student_id'); // Also clear student_id if you stored it

        // Update status and redirect
        if (statusDiv) statusDiv.innerText = 'Logging out...';
        setTimeout(() => {
            window.location.href = '/'; // Redirect to login page
        }, 1500);
    });
});

// Toast helper
function showToast(msg, timeout = 2500) {
    let toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(12px)'; }, timeout);
}

// Keep a single renderStudents that supports both table and cards for small screens
function renderStudents() {
    const studentsTbody = document.getElementById('students-tbody');
    const cardsWrap = document.getElementById('students-cards');
    if (!studentsTbody || !cardsWrap) return;
    const isMobile = window.matchMedia && window.matchMedia('(max-width:520px)').matches;
    // Render table rows
    studentsTbody.innerHTML = '';
    students.forEach(s => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${s.name}</td><td>${s.time}</td><td>${s.heartRate}</td>`;
        studentsTbody.appendChild(tr);
    });
    // Render cards for mobile
    cardsWrap.innerHTML = '';
    if (isMobile) {
        students.forEach(s => {
            const card = document.createElement('div');
            card.className = 'student-card';
            card.innerHTML = `<div class="student-card-row"><strong>${escapeHtml(s.name)}</strong></div><div class="student-card-row small">${s.time}</div><div class="student-card-row small">Heart: ${s.heartRate}</div>`;
            cardsWrap.appendChild(card);
        });
    }
}

function escapeHtml(str){
    return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[s]));
}

// Small UX improvements: show toast on capture and export
document.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'capture-btn') showToast('Captured image. Enter name to complete attendance.');
    if (e.target && e.target.id === 'export-csv-btn') showToast('Preparing CSV for download...');
});