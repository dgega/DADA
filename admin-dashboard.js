// Admin Dashboard JavaScript
class AdminDashboard {
    constructor() {
        this.users = [];
        this.transactions = [];
        this.disputes = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSampleData();
        this.updateStats();
        this.renderRecentActivity();
        this.renderTransactions();
        this.renderUsers();
        this.renderDisputes();
    }

    setupEventListeners() {
        // Transaction filter
        document.getElementById('transactionFilter').addEventListener('change', this.filterTransactions.bind(this));
        document.getElementById('dateFilter').addEventListener('change', this.filterTransactions.bind(this));

        // User filters
        document.getElementById('userTypeFilter').addEventListener('change', this.filterUsers.bind(this));
        document.getElementById('userStatusFilter').addEventListener('change', this.filterUsers.bind(this));

        // Modal controls
        this.setupModalControls();
    }

    setupModalControls() {
        // Close modals
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                this.hideModal(modal.id);
            });
        });

        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });
    }

    loadSampleData() {
        // Sample users
        this.users = [
            {
                id: 1,
                name: 'Sarah Chen',
                email: 'sarah@example.com',
                type: 'traveler',
                status: 'active',
                joinDate: '2024-01-15',
                totalFlights: 12,
                totalEarnings: 450.00,
                rating: 4.8
            },
            {
                id: 2,
                name: 'John Smith',
                email: 'john@example.com',
                type: 'agent',
                status: 'active',
                joinDate: '2024-02-20',
                totalBookings: 25,
                totalSpent: 1200.00,
                rating: 4.9
            },
            {
                id: 3,
                name: 'Maria Garcia',
                email: 'maria@example.com',
                type: 'traveler',
                status: 'active',
                joinDate: '2024-03-10',
                totalFlights: 8,
                totalEarnings: 320.00,
                rating: 4.7
            },
            {
                id: 4,
                name: 'Ahmed Al-Rashid',
                email: 'ahmed@example.com',
                type: 'agent',
                status: 'pending',
                joinDate: '2024-12-01',
                totalBookings: 0,
                totalSpent: 0.00,
                rating: 0
            }
        ];

        // Sample transactions
        this.transactions = [
            {
                id: 'txn_001',
                bookingId: 'book_001',
                agent: 'John Smith',
                traveler: 'Sarah Chen',
                amount: 40.00,
                status: 'released',
                date: '2024-12-20',
                serviceFee: 2.00
            },
            {
                id: 'txn_002',
                bookingId: 'book_002',
                agent: 'John Smith',
                traveler: 'Maria Garcia',
                amount: 57.00,
                status: 'confirmed',
                date: '2024-12-18',
                serviceFee: 2.85
            },
            {
                id: 'txn_003',
                bookingId: 'book_003',
                agent: 'Ahmed Al-Rashid',
                traveler: 'Sarah Chen',
                amount: 25.00,
                status: 'pending',
                date: '2024-12-22',
                serviceFee: 1.25
            }
        ];

        // Sample disputes
        this.disputes = [
            {
                id: 1,
                transactionId: 'txn_001',
                complainant: 'John Smith',
                respondent: 'Sarah Chen',
                reason: 'Item not delivered as described',
                status: 'open',
                date: '2024-12-21',
                description: 'The package was supposed to contain electronics but arrived damaged.'
            },
            {
                id: 2,
                transactionId: 'txn_002',
                complainant: 'Maria Garcia',
                respondent: 'John Smith',
                reason: 'Payment not released',
                status: 'resolved',
                date: '2024-12-19',
                description: 'Traveler claims delivery was successful but payment not released.'
            }
        ];
    }

    updateStats() {
        const totalUsers = this.users.length;
        const activeFlights = this.users.filter(u => u.type === 'traveler').reduce((sum, u) => sum + u.totalFlights, 0);
        const totalBookings = this.transactions.length;
        const totalRevenue = this.transactions.reduce((sum, t) => sum + t.serviceFee, 0);

        document.getElementById('totalUsers').textContent = totalUsers;
        document.getElementById('activeFlights').textContent = activeFlights;
        document.getElementById('totalBookings').textContent = totalBookings;
        document.getElementById('totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;
    }

    renderRecentActivity() {
        const activityList = document.getElementById('recentActivity');
        const activities = [
            { type: 'booking', message: 'New booking request from John Smith', time: '2 hours ago' },
            { type: 'payment', message: 'Payment confirmed for transaction txn_003', time: '4 hours ago' },
            { type: 'user', message: 'New user registration: Ahmed Al-Rashid', time: '1 day ago' },
            { type: 'dispute', message: 'Dispute opened for transaction txn_001', time: '2 days ago' },
            { type: 'completion', message: 'Delivery confirmed for booking book_001', time: '3 days ago' }
        ];

        activityList.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon activity-${activity.type}">
                    <i class="fas fa-${this.getActivityIcon(activity.type)}"></i>
                </div>
                <div class="activity-content">
                    <p>${activity.message}</p>
                    <span class="activity-time">${activity.time}</span>
                </div>
            </div>
        `).join('');
    }

    getActivityIcon(type) {
        const icons = {
            booking: 'handshake',
            payment: 'credit-card',
            user: 'user-plus',
            dispute: 'exclamation-triangle',
            completion: 'check-circle'
        };
        return icons[type] || 'info-circle';
    }

    renderTransactions() {
        const tableBody = document.getElementById('transactionsTableBody');
        tableBody.innerHTML = '';

        this.transactions.forEach(transaction => {
            const row = document.createElement('tr');
            const statusClass = `status-${transaction.status}`;
            const formattedDate = new Date(transaction.date).toLocaleDateString('en-US');

            row.innerHTML = `
                <td>${transaction.id}</td>
                <td>${transaction.bookingId}</td>
                <td>${transaction.agent}</td>
                <td>${transaction.traveler}</td>
                <td>$${transaction.amount.toFixed(2)}</td>
                <td><span class="status ${statusClass}">${transaction.status}</span></td>
                <td>${formattedDate}</td>
                <td>
                    <button class="btn btn-outline btn-sm" onclick="adminDashboard.viewTransaction('${transaction.id}')">
                        <i class="fas fa-eye"></i>
                        View
                    </button>
                </td>
            `;

            tableBody.appendChild(row);
        });
    }

    renderUsers() {
        const usersGrid = document.getElementById('usersGrid');
        usersGrid.innerHTML = '';

        this.users.forEach(user => {
            const userCard = this.createUserCard(user);
            usersGrid.appendChild(userCard);
        });
    }

    createUserCard(user) {
        const card = document.createElement('div');
        card.className = 'user-card';
        
        const statusClass = `status-${user.status}`;
        const joinDate = new Date(user.joinDate).toLocaleDateString('en-US');
        const userTypeIcon = user.type === 'traveler' ? 'plane' : 'box';

        card.innerHTML = `
            <div class="user-header">
                <div class="user-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="user-info">
                    <h3>${user.name}</h3>
                    <p>${user.email}</p>
                    <span class="user-type">
                        <i class="fas fa-${userTypeIcon}"></i>
                        ${user.type.charAt(0).toUpperCase() + user.type.slice(1)}
                    </span>
                </div>
                <div class="user-status">
                    <span class="status ${statusClass}">${user.status}</span>
                </div>
            </div>
            <div class="user-stats">
                <div class="stat">
                    <span class="stat-label">Joined</span>
                    <span class="stat-value">${joinDate}</span>
                </div>
                <div class="stat">
                    <span class="stat-label">Rating</span>
                    <span class="stat-value">${user.rating}/5.0</span>
                </div>
                ${user.type === 'traveler' ? `
                    <div class="stat">
                        <span class="stat-label">Flights</span>
                        <span class="stat-value">${user.totalFlights}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Earnings</span>
                        <span class="stat-value">$${user.totalEarnings.toFixed(2)}</span>
                    </div>
                ` : `
                    <div class="stat">
                        <span class="stat-label">Bookings</span>
                        <span class="stat-value">${user.totalBookings}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Spent</span>
                        <span class="stat-value">$${user.totalSpent.toFixed(2)}</span>
                    </div>
                `}
            </div>
            <div class="user-actions">
                <button class="btn btn-outline btn-sm" onclick="adminDashboard.viewUser(${user.id})">
                    <i class="fas fa-eye"></i>
                    View
                </button>
                <button class="btn btn-outline btn-sm" onclick="adminDashboard.editUser(${user.id})">
                    <i class="fas fa-edit"></i>
                    Edit
                </button>
                <button class="btn btn-${user.status === 'active' ? 'warning' : 'success'} btn-sm" onclick="adminDashboard.toggleUserStatus(${user.id})">
                    <i class="fas fa-${user.status === 'active' ? 'pause' : 'play'}"></i>
                    ${user.status === 'active' ? 'Suspend' : 'Activate'}
                </button>
            </div>
        `;

        return card;
    }

    renderDisputes() {
        const disputesList = document.getElementById('disputesList');
        disputesList.innerHTML = '';

        if (this.disputes.length === 0) {
            disputesList.innerHTML = `
                <div class="no-disputes">
                    <i class="fas fa-gavel"></i>
                    <h3>No disputes</h3>
                    <p>All transactions are running smoothly</p>
                </div>
            `;
            return;
        }

        this.disputes.forEach(dispute => {
            const disputeCard = this.createDisputeCard(dispute);
            disputesList.appendChild(disputeCard);
        });
    }

    createDisputeCard(dispute) {
        const card = document.createElement('div');
        card.className = 'dispute-card';
        
        const statusClass = `status-${dispute.status}`;
        const disputeDate = new Date(dispute.date).toLocaleDateString('en-US');

        card.innerHTML = `
            <div class="dispute-header">
                <div class="dispute-info">
                    <h3>Dispute #${dispute.id}</h3>
                    <p>Transaction: ${dispute.transactionId}</p>
                </div>
                <div class="dispute-status">
                    <span class="status ${statusClass}">${dispute.status}</span>
                </div>
            </div>
            <div class="dispute-details">
                <div class="dispute-parties">
                    <div class="party">
                        <strong>Complainant:</strong> ${dispute.complainant}
                    </div>
                    <div class="party">
                        <strong>Respondent:</strong> ${dispute.respondent}
                    </div>
                </div>
                <div class="dispute-reason">
                    <strong>Reason:</strong> ${dispute.reason}
                </div>
                <div class="dispute-description">
                    <strong>Description:</strong> ${dispute.description}
                </div>
                <div class="dispute-date">
                    <strong>Date:</strong> ${disputeDate}
                </div>
            </div>
            <div class="dispute-actions">
                <button class="btn btn-primary btn-sm" onclick="adminDashboard.resolveDispute(${dispute.id})">
                    <i class="fas fa-check"></i>
                    Resolve
                </button>
                <button class="btn btn-outline btn-sm" onclick="adminDashboard.viewDispute(${dispute.id})">
                    <i class="fas fa-eye"></i>
                    View Details
                </button>
            </div>
        `;

        return card;
    }

    filterTransactions() {
        const statusFilter = document.getElementById('transactionFilter').value;
        const dateFilter = document.getElementById('dateFilter').value;

        let filteredTransactions = this.transactions;

        if (statusFilter) {
            filteredTransactions = filteredTransactions.filter(t => t.status === statusFilter);
        }

        if (dateFilter) {
            filteredTransactions = filteredTransactions.filter(t => t.date === dateFilter);
        }

        this.renderFilteredTransactions(filteredTransactions);
    }

    renderFilteredTransactions(transactions) {
        const tableBody = document.getElementById('transactionsTableBody');
        tableBody.innerHTML = '';

        transactions.forEach(transaction => {
            const row = document.createElement('tr');
            const statusClass = `status-${transaction.status}`;
            const formattedDate = new Date(transaction.date).toLocaleDateString('en-US');

            row.innerHTML = `
                <td>${transaction.id}</td>
                <td>${transaction.bookingId}</td>
                <td>${transaction.agent}</td>
                <td>${transaction.traveler}</td>
                <td>$${transaction.amount.toFixed(2)}</td>
                <td><span class="status ${statusClass}">${transaction.status}</span></td>
                <td>${formattedDate}</td>
                <td>
                    <button class="btn btn-outline btn-sm" onclick="adminDashboard.viewTransaction('${transaction.id}')">
                        <i class="fas fa-eye"></i>
                        View
                    </button>
                </td>
            `;

            tableBody.appendChild(row);
        });
    }

    filterUsers() {
        const typeFilter = document.getElementById('userTypeFilter').value;
        const statusFilter = document.getElementById('userStatusFilter').value;

        let filteredUsers = this.users;

        if (typeFilter) {
            filteredUsers = filteredUsers.filter(u => u.type === typeFilter);
        }

        if (statusFilter) {
            filteredUsers = filteredUsers.filter(u => u.status === statusFilter);
        }

        this.renderFilteredUsers(filteredUsers);
    }

    renderFilteredUsers(users) {
        const usersGrid = document.getElementById('usersGrid');
        usersGrid.innerHTML = '';

        users.forEach(user => {
            const userCard = this.createUserCard(user);
            usersGrid.appendChild(userCard);
        });
    }

    viewTransaction(transactionId) {
        const transaction = this.transactions.find(t => t.id === transactionId);
        if (!transaction) return;

        const details = document.getElementById('transactionDetails');
        details.innerHTML = `
            <div class="transaction-details">
                <div class="detail-group">
                    <h3>Transaction Information</h3>
                    <div class="detail-item">
                        <span class="label">Transaction ID:</span>
                        <span class="value">${transaction.id}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">Booking ID:</span>
                        <span class="value">${transaction.bookingId}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">Status:</span>
                        <span class="value status-${transaction.status}">${transaction.status}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">Amount:</span>
                        <span class="value">$${transaction.amount.toFixed(2)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">Service Fee:</span>
                        <span class="value">$${transaction.serviceFee.toFixed(2)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">Date:</span>
                        <span class="value">${new Date(transaction.date).toLocaleDateString('en-US')}</span>
                    </div>
                </div>
                <div class="detail-group">
                    <h3>Parties Involved</h3>
                    <div class="detail-item">
                        <span class="label">Agent:</span>
                        <span class="value">${transaction.agent}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">Traveler:</span>
                        <span class="value">${transaction.traveler}</span>
                    </div>
                </div>
            </div>
        `;

        this.showModal('transactionModal');
    }

    viewUser(userId) {
        const user = this.users.find(u => u.id === userId);
        if (!user) return;

        const details = document.getElementById('userDetails');
        const joinDate = new Date(user.joinDate).toLocaleDateString('en-US');

        details.innerHTML = `
            <div class="user-details">
                <div class="detail-group">
                    <h3>User Information</h3>
                    <div class="detail-item">
                        <span class="label">Name:</span>
                        <span class="value">${user.name}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">Email:</span>
                        <span class="value">${user.email}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">Type:</span>
                        <span class="value">${user.type.charAt(0).toUpperCase() + user.type.slice(1)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">Status:</span>
                        <span class="value status-${user.status}">${user.status}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">Join Date:</span>
                        <span class="value">${joinDate}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">Rating:</span>
                        <span class="value">${user.rating}/5.0</span>
                    </div>
                </div>
                <div class="detail-group">
                    <h3>Activity Summary</h3>
                    ${user.type === 'traveler' ? `
                        <div class="detail-item">
                            <span class="label">Total Flights:</span>
                            <span class="value">${user.totalFlights}</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">Total Earnings:</span>
                            <span class="value">$${user.totalEarnings.toFixed(2)}</span>
                        </div>
                    ` : `
                        <div class="detail-item">
                            <span class="label">Total Bookings:</span>
                            <span class="value">${user.totalBookings}</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">Total Spent:</span>
                            <span class="value">$${user.totalSpent.toFixed(2)}</span>
                        </div>
                    `}
                </div>
            </div>
        `;

        this.showModal('userModal');
    }

    editUser(userId) {
        this.showNotification('Edit user functionality would open here', 'info');
    }

    toggleUserStatus(userId) {
        const user = this.users.find(u => u.id === userId);
        if (!user) return;

        const newStatus = user.status === 'active' ? 'suspended' : 'active';
        user.status = newStatus;
        
        this.renderUsers();
        this.showNotification(`User ${user.name} ${newStatus === 'active' ? 'activated' : 'suspended'}`, 'success');
    }

    resolveDispute(disputeId) {
        const dispute = this.disputes.find(d => d.id === disputeId);
        if (!dispute) return;

        dispute.status = 'resolved';
        this.renderDisputes();
        this.showNotification(`Dispute #${disputeId} resolved`, 'success');
    }

    viewDispute(disputeId) {
        this.showNotification('View dispute details functionality would open here', 'info');
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${this.getNotificationIcon(type)}"></i>
            <span>${message}</span>
        `;

        notification.style.cssText = `
            position: fixed;
            top: 90px;
            right: 20px;
            background: ${this.getNotificationColor(type)};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 3000;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    getNotificationColor(type) {
        const colors = {
            success: '#059669',
            error: '#dc2626',
            warning: '#d97706',
            info: '#2563eb'
        };
        return colors[type] || '#2563eb';
    }
}

// Global functions
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = 'index.html';
    }
}

// Initialize the dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.adminDashboard = new AdminDashboard();
});

// Additional CSS for admin dashboard
const adminStyles = `
    .dashboard-header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 120px 0 60px;
    }

    .dashboard-title {
        text-align: center;
        margin-bottom: 3rem;
    }

    .dashboard-title h1 {
        font-size: 2.5rem;
        margin-bottom: 1rem;
    }

    .dashboard-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 2rem;
    }

    .stat-card {
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(10px);
        border-radius: 16px;
        padding: 2rem;
        text-align: center;
        border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .stat-icon {
        width: 60px;
        height: 60px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 1rem;
        font-size: 1.5rem;
    }

    .stat-content h3 {
        font-size: 2rem;
        margin-bottom: 0.5rem;
    }

    .dashboard-section {
        padding: 60px 0;
    }

    .overview-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 2rem;
        margin-bottom: 2rem;
    }

    .overview-card {
        background: white;
        border-radius: 16px;
        padding: 1.5rem;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    }

    .overview-card h3 {
        margin-bottom: 1rem;
        color: #1e293b;
    }

    .activity-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .activity-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 0.75rem;
        background: #f8fafc;
        border-radius: 8px;
    }

    .activity-icon {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
    }

    .activity-booking { background: #2563eb; }
    .activity-payment { background: #059669; }
    .activity-user { background: #7c3aed; }
    .activity-dispute { background: #dc2626; }
    .activity-completion { background: #059669; }

    .activity-content p {
        margin: 0;
        font-weight: 500;
        color: #374151;
    }

    .activity-time {
        font-size: 0.8rem;
        color: #64748b;
    }

    .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
    }

    .filter-controls {
        display: flex;
        gap: 1rem;
    }

    .filter-controls select,
    .filter-controls input {
        padding: 0.5rem;
        border: 1px solid #d1d5db;
        border-radius: 6px;
        font-size: 0.9rem;
    }

    .transactions-table {
        background: white;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    }

    .transactions-table table {
        width: 100%;
        border-collapse: collapse;
    }

    .transactions-table th,
    .transactions-table td {
        padding: 1rem;
        text-align: left;
        border-bottom: 1px solid #e5e7eb;
    }

    .transactions-table th {
        background: #f8fafc;
        font-weight: 600;
        color: #374151;
    }

    .users-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
        gap: 1.5rem;
    }

    .user-card {
        background: white;
        border-radius: 16px;
        padding: 1.5rem;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        border: 1px solid #e5e7eb;
    }

    .user-header {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 1rem;
    }

    .user-avatar {
        width: 50px;
        height: 50px;
        background: #f3f4f6;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #6b7280;
        font-size: 1.5rem;
    }

    .user-info h3 {
        margin: 0 0 0.25rem 0;
        color: #1e293b;
    }

    .user-info p {
        margin: 0 0 0.25rem 0;
        color: #64748b;
        font-size: 0.9rem;
    }

    .user-type {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        font-size: 0.8rem;
        color: #6b7280;
    }

    .user-status {
        margin-left: auto;
    }

    .user-stats {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 0.75rem;
        margin-bottom: 1rem;
    }

    .stat {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
    }

    .stat-label {
        font-size: 0.8rem;
        color: #64748b;
    }

    .stat-value {
        font-weight: 600;
        color: #1e293b;
    }

    .user-actions {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
    }

    .btn-sm {
        padding: 0.5rem 1rem;
        font-size: 0.8rem;
    }

    .disputes-list {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }

    .dispute-card {
        background: white;
        border-radius: 16px;
        padding: 1.5rem;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        border: 1px solid #e5e7eb;
    }

    .dispute-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 1rem;
    }

    .dispute-info h3 {
        margin: 0 0 0.25rem 0;
        color: #1e293b;
    }

    .dispute-info p {
        margin: 0;
        color: #64748b;
        font-size: 0.9rem;
    }

    .dispute-details {
        margin-bottom: 1rem;
    }

    .dispute-parties {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
        margin-bottom: 1rem;
    }

    .party {
        font-size: 0.9rem;
        color: #374151;
    }

    .dispute-reason,
    .dispute-description,
    .dispute-date {
        margin-bottom: 0.5rem;
        font-size: 0.9rem;
        color: #374151;
    }

    .dispute-actions {
        display: flex;
        gap: 0.5rem;
        justify-content: flex-end;
    }

    .no-disputes {
        text-align: center;
        padding: 3rem;
        color: #64748b;
    }

    .no-disputes i {
        font-size: 3rem;
        margin-bottom: 1rem;
        color: #cbd5e1;
    }

    .status-pending {
        background: #fef3c7;
        color: #92400e;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .status-confirmed {
        background: #dcfce7;
        color: #166534;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .status-released {
        background: #dcfce7;
        color: #166534;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .status-refunded {
        background: #fef2f2;
        color: #dc2626;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .status-active {
        background: #dcfce7;
        color: #166534;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .status-suspended {
        background: #fef2f2;
        color: #dc2626;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .status-open {
        background: #fef3c7;
        color: #92400e;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .status-resolved {
        background: #dcfce7;
        color: #166534;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .transaction-details,
    .user-details {
        padding: 1rem 0;
    }

    .detail-group {
        margin-bottom: 2rem;
    }

    .detail-group h3 {
        margin-bottom: 1rem;
        color: #1e293b;
        border-bottom: 2px solid #e5e7eb;
        padding-bottom: 0.5rem;
    }

    .detail-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem 0;
        border-bottom: 1px solid #f3f4f6;
    }

    .detail-item:last-child {
        border-bottom: none;
    }

    .detail-item .label {
        font-weight: 500;
        color: #374151;
    }

    .detail-item .value {
        color: #1e293b;
    }

    @media (max-width: 768px) {
        .dashboard-stats {
            grid-template-columns: 1fr;
        }

        .overview-grid {
            grid-template-columns: 1fr;
        }

        .section-header {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
        }

        .filter-controls {
            flex-direction: column;
            width: 100%;
        }

        .users-grid {
            grid-template-columns: 1fr;
        }

        .dispute-parties {
            grid-template-columns: 1fr;
        }

        .user-actions {
            justify-content: space-between;
        }
    }
`;

// Inject admin styles
const styleSheet = document.createElement('style');
styleSheet.textContent = adminStyles;
document.head.appendChild(styleSheet);