// Traveler Dashboard JavaScript
class TravelerDashboard {
    constructor() {
        this.myFlights = [];
        this.earnings = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSampleData();
        this.updateStats();
        this.renderMyFlights();
        this.renderEarnings();
    }

    setupEventListeners() {
        // List flight form
        document.getElementById('listFlightForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleListFlight();
        });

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
        this.myFlights = [
            {
                id: 1,
                airline: 'Emirates',
                flightNumber: 'EK308',
                departure: 'Shanghai',
                destination: 'Dubai',
                date: '2024-12-24',
                time: '18:00',
                availableWeight: 12,
                pricePerKg: 5.00,
                status: 'active',
                requests: 3
            },
            {
                id: 2,
                airline: 'Singapore Airlines',
                flightNumber: 'SQ321',
                departure: 'London',
                destination: 'Singapore',
                date: '2024-12-25',
                time: '14:30',
                availableWeight: 8,
                pricePerKg: 6.50,
                status: 'pending',
                requests: 1
            }
        ];

        this.earnings = [
            {
                id: 1,
                date: '2024-12-20',
                flight: 'EK308 - Shanghai to Dubai',
                weight: 8,
                rate: 5.00,
                amount: 40.00,
                status: 'completed'
            },
            {
                id: 2,
                date: '2024-12-18',
                flight: 'LH441 - New York to Frankfurt',
                weight: 12,
                rate: 4.75,
                amount: 57.00,
                status: 'completed'
            }
        ];
    }

    updateStats() {
        const activeFlights = this.myFlights.filter(flight => flight.status === 'active').length;
        const totalEarnings = this.earnings.reduce((sum, earning) => sum + earning.amount, 0);
        const completedBookings = this.earnings.filter(earning => earning.status === 'completed').length;

        document.getElementById('totalFlights').textContent = activeFlights;
        document.getElementById('totalEarnings').textContent = `$${totalEarnings.toFixed(2)}`;
        document.getElementById('totalBookings').textContent = completedBookings;
    }

    renderMyFlights() {
        const flightsList = document.getElementById('myFlightsList');
        flightsList.innerHTML = '';

        if (this.myFlights.length === 0) {
            flightsList.innerHTML = `
                <div class="no-flights">
                    <i class="fas fa-plane"></i>
                    <h3>No flights listed yet</h3>
                    <p>Start by listing your first flight to begin earning</p>
                    <button class="btn btn-primary" onclick="showListFlightModal()">
                        <i class="fas fa-plus"></i>
                        List Your First Flight
                    </button>
                </div>
            `;
            return;
        }

        this.myFlights.forEach(flight => {
            const flightCard = this.createMyFlightCard(flight);
            flightsList.appendChild(flightCard);
        });
    }

    createMyFlightCard(flight) {
        const card = document.createElement('div');
        card.className = 'my-flight-card';
        
        const formattedDate = new Date(flight.date).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        const statusClass = flight.status === 'active' ? 'status-active' : 'status-pending';

        card.innerHTML = `
            <div class="flight-header">
                <div class="airline-logo">${flight.airline.substring(0, 2).toUpperCase()}</div>
                <div class="flight-info">
                    <h3>${flight.airline} ${flight.flightNumber}</h3>
                    <p>${flight.departure} → ${flight.destination}</p>
                </div>
                <div class="flight-status">
                    <span class="status ${statusClass}">${flight.status}</span>
                </div>
            </div>
            <div class="flight-details">
                <div class="detail">
                    <i class="fas fa-calendar"></i>
                    <span>${formattedDate}</span>
                </div>
                <div class="detail">
                    <i class="fas fa-clock"></i>
                    <span>${flight.time}</span>
                </div>
                <div class="detail">
                    <i class="fas fa-weight-hanging"></i>
                    <span>${flight.availableWeight}kg available</span>
                </div>
                <div class="detail price">
                    <i class="fas fa-dollar-sign"></i>
                    <span>$${flight.pricePerKg}/kg</span>
                </div>
            </div>
            <div class="flight-actions">
                <div class="requests-info">
                    <i class="fas fa-handshake"></i>
                    <span>${flight.requests} booking requests</span>
                </div>
                <div class="action-buttons">
                    <button class="btn btn-outline btn-sm" onclick="viewRequests(${flight.id})">
                        <i class="fas fa-eye"></i>
                        View Requests
                    </button>
                    <button class="btn btn-outline btn-sm" onclick="editFlight(${flight.id})">
                        <i class="fas fa-edit"></i>
                        Edit
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteFlight(${flight.id})">
                        <i class="fas fa-trash"></i>
                        Delete
                    </button>
                </div>
            </div>
        `;

        return card;
    }

    renderEarnings() {
        const tableBody = document.getElementById('earningsTableBody');
        tableBody.innerHTML = '';

        this.earnings.forEach(earning => {
            const row = document.createElement('tr');
            const formattedDate = new Date(earning.date).toLocaleDateString('en-US');
            const statusClass = earning.status === 'completed' ? 'status-completed' : 'status-pending';

            row.innerHTML = `
                <td>${formattedDate}</td>
                <td>${earning.flight}</td>
                <td>${earning.weight}kg</td>
                <td>$${earning.rate}/kg</td>
                <td>$${earning.amount.toFixed(2)}</td>
                <td><span class="status ${statusClass}">${earning.status}</span></td>
            `;

            tableBody.appendChild(row);
        });
    }

    handleListFlight() {
        const flightData = {
            id: Date.now(),
            airline: document.getElementById('airline').value,
            flightNumber: document.getElementById('flightNumber').value,
            departure: document.getElementById('departure').value,
            destination: document.getElementById('destination').value,
            date: document.getElementById('flightDate').value,
            time: document.getElementById('flightTime').value,
            availableWeight: parseInt(document.getElementById('availableWeight').value),
            pricePerKg: parseFloat(document.getElementById('pricePerKg').value),
            status: 'active',
            requests: 0
        };

        this.myFlights.push(flightData);
        this.updateStats();
        this.renderMyFlights();
        this.hideModal('listFlightModal');
        this.showNotification('Flight listed successfully!', 'success');
        
        // Reset form
        document.getElementById('listFlightForm').reset();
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
function showListFlightModal() {
    window.travelerDashboard.showModal('listFlightModal');
}

function viewRequests(flightId) {
    window.travelerDashboard.showNotification('Viewing booking requests for flight ' + flightId, 'info');
}

function editFlight(flightId) {
    window.travelerDashboard.showNotification('Editing flight ' + flightId, 'info');
}

function deleteFlight(flightId) {
    if (confirm('Are you sure you want to delete this flight listing?')) {
        window.travelerDashboard.myFlights = window.travelerDashboard.myFlights.filter(f => f.id !== flightId);
        window.travelerDashboard.updateStats();
        window.travelerDashboard.renderMyFlights();
        window.travelerDashboard.showNotification('Flight deleted successfully', 'success');
    }
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = 'index.html';
    }
}

// Initialize the dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.travelerDashboard = new TravelerDashboard();
});

// Additional CSS for traveler dashboard
const travelerStyles = `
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

    .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
    }

    .my-flight-card {
        background: white;
        border-radius: 16px;
        padding: 1.5rem;
        margin-bottom: 1.5rem;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        border: 1px solid #e5e7eb;
    }

    .flight-status .status {
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .status-active {
        background: #dcfce7;
        color: #166534;
    }

    .status-pending {
        background: #fef3c7;
        color: #92400e;
    }

    .status-completed {
        background: #dcfce7;
        color: #166534;
    }

    .flight-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 1rem;
        padding-top: 1rem;
        border-top: 1px solid #e5e7eb;
    }

    .requests-info {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: #64748b;
        font-size: 0.9rem;
    }

    .action-buttons {
        display: flex;
        gap: 0.5rem;
    }

    .btn-sm {
        padding: 0.5rem 1rem;
        font-size: 0.8rem;
    }

    .btn-danger {
        background: #dc2626;
        color: white;
    }

    .btn-danger:hover {
        background: #b91c1c;
    }

    .no-flights {
        text-align: center;
        padding: 3rem;
        color: #64748b;
    }

    .no-flights i {
        font-size: 3rem;
        margin-bottom: 1rem;
        color: #cbd5e1;
    }

    .earnings-table {
        background: white;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    }

    .earnings-table table {
        width: 100%;
        border-collapse: collapse;
    }

    .earnings-table th,
    .earnings-table td {
        padding: 1rem;
        text-align: left;
        border-bottom: 1px solid #e5e7eb;
    }

    .earnings-table th {
        background: #f8fafc;
        font-weight: 600;
        color: #374151;
    }

    .messages-container {
        background: white;
        border-radius: 16px;
        padding: 1.5rem;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    }

    .message-thread {
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        padding: 1.5rem;
        margin-bottom: 1rem;
    }

    .message-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
    }

    .message-sender {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-weight: 500;
    }

    .message-time {
        color: #64748b;
        font-size: 0.9rem;
    }

    .message-content {
        margin-bottom: 1rem;
        color: #374151;
    }

    .message-actions {
        display: flex;
        gap: 0.5rem;
    }

    .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
    }

    @media (max-width: 768px) {
        .dashboard-stats {
            grid-template-columns: 1fr;
        }

        .section-header {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
        }

        .flight-actions {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
        }

        .action-buttons {
            width: 100%;
            justify-content: space-between;
        }

        .form-row {
            grid-template-columns: 1fr;
        }
    }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = travelerStyles;
document.head.appendChild(styleSheet);