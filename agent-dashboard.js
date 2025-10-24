// Agent Dashboard JavaScript
class AgentDashboard {
    constructor() {
        this.availableFlights = [];
        this.myBookings = [];
        this.currentBooking = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSampleData();
        this.updateStats();
        this.renderFlights();
        this.renderBookings();
    }

    setupEventListeners() {
        // Search functionality
        document.getElementById('searchBtn').addEventListener('click', this.searchFlights.bind(this));
        
        // Booking form
        document.getElementById('bookingForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleBookingRequest();
        });

        // Weight change handler for booking
        document.getElementById('shipmentWeight').addEventListener('input', this.updateBookingTotal.bind(this));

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
        this.availableFlights = [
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
                traveler: 'Sarah Chen',
                status: 'available'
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
                traveler: 'James Wilson',
                status: 'available'
            },
            {
                id: 3,
                airline: 'Lufthansa',
                flightNumber: 'LH441',
                departure: 'New York',
                destination: 'Frankfurt',
                date: '2024-12-26',
                time: '22:15',
                availableWeight: 15,
                pricePerKg: 4.75,
                traveler: 'Maria Garcia',
                status: 'available'
            },
            {
                id: 4,
                airline: 'Qatar Airways',
                flightNumber: 'QR815',
                departure: 'Dubai',
                destination: 'Doha',
                date: '2024-12-27',
                time: '09:45',
                availableWeight: 6,
                pricePerKg: 7.00,
                traveler: 'Ahmed Al-Rashid',
                status: 'available'
            }
        ];

        this.myBookings = [
            {
                id: 1,
                flight: 'EK308 - Shanghai to Dubai',
                traveler: 'Sarah Chen',
                weight: 8,
                rate: 5.00,
                total: 40.00,
                status: 'confirmed',
                date: '2024-12-20'
            },
            {
                id: 2,
                flight: 'LH441 - New York to Frankfurt',
                traveler: 'Maria Garcia',
                weight: 12,
                rate: 4.75,
                total: 57.00,
                status: 'pending',
                date: '2024-12-18'
            }
        ];
    }

    updateStats() {
        const availableCount = this.availableFlights.filter(flight => flight.status === 'available').length;
        const activeShipments = this.myBookings.filter(booking => booking.status === 'confirmed').length;
        const completedShipments = this.myBookings.filter(booking => booking.status === 'completed').length;

        document.getElementById('availableFlights').textContent = availableCount;
        document.getElementById('activeShipments').textContent = activeShipments;
        document.getElementById('completedShipments').textContent = completedShipments;
    }

    renderFlights() {
        const flightsGrid = document.getElementById('flightsGrid');
        flightsGrid.innerHTML = '';

        this.availableFlights.forEach(flight => {
            const flightCard = this.createFlightCard(flight);
            flightsGrid.appendChild(flightCard);
        });
    }

    createFlightCard(flight) {
        const card = document.createElement('div');
        card.className = 'flight-card-marketplace';
        
        const totalPrice = (flight.availableWeight * flight.pricePerKg).toFixed(2);
        const formattedDate = new Date(flight.date).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        card.innerHTML = `
            <div class="flight-header">
                <div class="airline-logo">${flight.airline.substring(0, 2).toUpperCase()}</div>
                <div class="flight-info">
                    <h3>${flight.airline} ${flight.flightNumber}</h3>
                    <p>${flight.departure} → ${flight.destination}</p>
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
            <div class="flight-footer">
                <div class="traveler-info">
                    <i class="fas fa-user"></i>
                    <span>Traveler: ${flight.traveler}</span>
                </div>
                <div class="total-price">
                    <strong>Total: $${totalPrice}</strong>
                </div>
            </div>
            <div class="flight-actions">
                <button class="btn btn-primary" onclick="requestBooking(${flight.id})">
                    <i class="fas fa-handshake"></i>
                    Request Booking
                </button>
            </div>
        `;

        return card;
    }

    renderBookings() {
        const bookingsList = document.getElementById('bookingsList');
        bookingsList.innerHTML = '';

        if (this.myBookings.length === 0) {
            bookingsList.innerHTML = `
                <div class="no-bookings">
                    <i class="fas fa-box"></i>
                    <h3>No bookings yet</h3>
                    <p>Start by searching for available flights</p>
                </div>
            `;
            return;
        }

        this.myBookings.forEach(booking => {
            const bookingCard = this.createBookingCard(booking);
            bookingsList.appendChild(bookingCard);
        });
    }

    createBookingCard(booking) {
        const card = document.createElement('div');
        card.className = 'booking-card';
        
        const formattedDate = new Date(booking.date).toLocaleDateString('en-US');
        const statusClass = `status-${booking.status}`;

        card.innerHTML = `
            <div class="booking-header">
                <div class="booking-info">
                    <h3>${booking.flight}</h3>
                    <p>Traveler: ${booking.traveler}</p>
                </div>
                <div class="booking-status">
                    <span class="status ${statusClass}">${booking.status}</span>
                </div>
            </div>
            <div class="booking-details">
                <div class="detail">
                    <i class="fas fa-weight-hanging"></i>
                    <span>${booking.weight}kg</span>
                </div>
                <div class="detail">
                    <i class="fas fa-dollar-sign"></i>
                    <span>$${booking.rate}/kg</span>
                </div>
                <div class="detail">
                    <i class="fas fa-calendar"></i>
                    <span>${formattedDate}</span>
                </div>
                <div class="detail total">
                    <i class="fas fa-calculator"></i>
                    <span>$${booking.total.toFixed(2)}</span>
                </div>
            </div>
            <div class="booking-actions">
                <button class="btn btn-outline btn-sm" onclick="viewBookingDetails(${booking.id})">
                    <i class="fas fa-eye"></i>
                    View Details
                </button>
                <button class="btn btn-primary btn-sm" onclick="trackShipment(${booking.id})">
                    <i class="fas fa-map-marker-alt"></i>
                    Track
                </button>
            </div>
        `;

        return card;
    }

    searchFlights() {
        const destination = document.getElementById('destinationFilter').value.toLowerCase();
        const date = document.getElementById('dateFilter').value;
        const weight = parseInt(document.getElementById('weightFilter').value) || 0;
        const maxPrice = parseFloat(document.getElementById('priceFilter').value) || Infinity;

        let filteredFlights = this.availableFlights.filter(flight => flight.status === 'available');

        if (destination) {
            filteredFlights = filteredFlights.filter(flight => 
                flight.destination.toLowerCase().includes(destination)
            );
        }

        if (date) {
            filteredFlights = filteredFlights.filter(flight => 
                flight.date === date
            );
        }

        if (weight > 0) {
            filteredFlights = filteredFlights.filter(flight => 
                flight.availableWeight >= weight
            );
        }

        if (maxPrice < Infinity) {
            filteredFlights = filteredFlights.filter(flight => 
                flight.pricePerKg <= maxPrice
            );
        }

        this.renderFilteredFlights(filteredFlights);
    }

    renderFilteredFlights(flights) {
        const flightsGrid = document.getElementById('flightsGrid');
        flightsGrid.innerHTML = '';

        if (flights.length === 0) {
            flightsGrid.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <h3>No flights found</h3>
                    <p>Try adjusting your search criteria</p>
                </div>
            `;
            return;
        }

        flights.forEach(flight => {
            const flightCard = this.createFlightCard(flight);
            flightsGrid.appendChild(flightCard);
        });
    }

    requestBooking(flightId) {
        const flight = this.availableFlights.find(f => f.id === flightId);
        if (!flight) return;

        this.currentBooking = flight;
        this.populateBookingModal(flight);
        this.showModal('bookingModal');
    }

    populateBookingModal(flight) {
        const flightSummary = document.getElementById('flightSummary');
        const formattedDate = new Date(flight.date).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        flightSummary.innerHTML = `
            <div class="flight-summary-card">
                <div class="summary-header">
                    <div class="airline-logo">${flight.airline.substring(0, 2).toUpperCase()}</div>
                    <div class="summary-info">
                        <h3>${flight.airline} ${flight.flightNumber}</h3>
                        <p>${flight.departure} → ${flight.destination}</p>
                    </div>
                </div>
                <div class="summary-details">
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
            </div>
        `;

        // Set max weight
        document.getElementById('shipmentWeight').max = flight.availableWeight;
        document.getElementById('bookingWeight').textContent = '0';
        document.getElementById('bookingRate').textContent = flight.pricePerKg;
        this.updateBookingTotal();
    }

    updateBookingTotal() {
        const weight = parseFloat(document.getElementById('shipmentWeight').value) || 0;
        const rate = parseFloat(document.getElementById('bookingRate').textContent) || 0;
        const subtotal = weight * rate;
        const serviceFee = subtotal * 0.05; // 5% service fee
        const total = subtotal + serviceFee;

        document.getElementById('bookingWeight').textContent = weight;
        document.getElementById('bookingSubtotal').textContent = subtotal.toFixed(2);
        document.getElementById('serviceFee').textContent = serviceFee.toFixed(2);
        document.getElementById('bookingTotal').textContent = total.toFixed(2);
    }

    handleBookingRequest() {
        const weight = parseFloat(document.getElementById('shipmentWeight').value);
        const description = document.getElementById('shipmentDescription').value;
        const pickupLocation = document.getElementById('pickupLocation').value;
        const deliveryLocation = document.getElementById('deliveryLocation').value;
        const specialInstructions = document.getElementById('specialInstructions').value;

        if (weight > this.currentBooking.availableWeight) {
            this.showNotification('Weight exceeds available capacity', 'error');
            return;
        }

        const booking = {
            id: Date.now(),
            flight: `${this.currentBooking.airline} ${this.currentBooking.flightNumber} - ${this.currentBooking.departure} to ${this.currentBooking.destination}`,
            traveler: this.currentBooking.traveler,
            weight: weight,
            rate: this.currentBooking.pricePerKg,
            total: weight * this.currentBooking.pricePerKg,
            status: 'pending',
            date: new Date().toISOString().split('T')[0],
            description: description,
            pickupLocation: pickupLocation,
            deliveryLocation: deliveryLocation,
            specialInstructions: specialInstructions
        };

        this.myBookings.push(booking);
        this.updateStats();
        this.renderBookings();
        this.hideModal('bookingModal');
        this.showNotification('Booking request sent successfully!', 'success');
        
        // Reset form
        document.getElementById('bookingForm').reset();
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
function requestBooking(flightId) {
    window.agentDashboard.requestBooking(flightId);
}

function viewBookingDetails(bookingId) {
    window.agentDashboard.showNotification('Viewing booking details for ' + bookingId, 'info');
}

function trackShipment(bookingId) {
    window.agentDashboard.showNotification('Tracking shipment for booking ' + bookingId, 'info');
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = 'index.html';
    }
}

// Initialize the dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.agentDashboard = new AgentDashboard();
});

// Additional CSS for agent dashboard
const agentStyles = `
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

    .booking-card {
        background: white;
        border-radius: 16px;
        padding: 1.5rem;
        margin-bottom: 1.5rem;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        border: 1px solid #e5e7eb;
    }

    .booking-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 1rem;
    }

    .booking-info h3 {
        font-size: 1.1rem;
        margin-bottom: 0.25rem;
        color: #1e293b;
    }

    .booking-info p {
        color: #64748b;
        font-size: 0.9rem;
    }

    .booking-status .status {
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .status-confirmed {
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

    .booking-details {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        gap: 1rem;
        margin-bottom: 1rem;
    }

    .booking-details .detail {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 0.25rem;
    }

    .booking-details .detail i {
        color: #2563eb;
        font-size: 1.2rem;
    }

    .booking-details .detail span {
        font-size: 0.9rem;
        color: #374151;
    }

    .booking-details .detail.total {
        font-weight: 600;
        color: #059669;
    }

    .booking-actions {
        display: flex;
        gap: 0.5rem;
        justify-content: flex-end;
    }

    .btn-sm {
        padding: 0.5rem 1rem;
        font-size: 0.8rem;
    }

    .no-bookings {
        text-align: center;
        padding: 3rem;
        color: #64748b;
    }

    .no-bookings i {
        font-size: 3rem;
        margin-bottom: 1rem;
        color: #cbd5e1;
    }

    .flight-summary-card {
        background: #f8fafc;
        border-radius: 12px;
        padding: 1.5rem;
        margin-bottom: 1.5rem;
        border: 1px solid #e5e7eb;
    }

    .summary-header {
        display: flex;
        align-items: center;
        margin-bottom: 1rem;
    }

    .summary-header .airline-logo {
        width: 40px;
        height: 40px;
        background: #2563eb;
        color: white;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        margin-right: 1rem;
    }

    .summary-info h3 {
        font-size: 1.1rem;
        margin-bottom: 0.25rem;
        color: #1e293b;
    }

    .summary-info p {
        color: #64748b;
        font-size: 0.9rem;
    }

    .summary-details {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        gap: 1rem;
    }

    .summary-details .detail {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.9rem;
    }

    .summary-details .detail i {
        color: #2563eb;
        width: 16px;
    }

    .summary-details .detail.price {
        color: #059669;
        font-weight: 600;
    }

    .booking-total {
        background: #f8fafc;
        border-radius: 8px;
        padding: 1rem;
        margin: 1rem 0;
    }

    .total-line {
        display: flex;
        justify-content: space-between;
        margin-bottom: 0.5rem;
    }

    .total-line.total {
        font-weight: 600;
        font-size: 1.1rem;
        color: #1e293b;
        border-top: 1px solid #e5e7eb;
        padding-top: 0.5rem;
        margin-top: 0.5rem;
    }

    .service-fee {
        color: #64748b;
        font-size: 0.9rem;
    }

    .form-group textarea {
        min-height: 80px;
        resize: vertical;
    }

    @media (max-width: 768px) {
        .dashboard-stats {
            grid-template-columns: 1fr;
        }

        .booking-details {
            grid-template-columns: repeat(2, 1fr);
        }

        .booking-actions {
            flex-direction: column;
        }

        .summary-details {
            grid-template-columns: repeat(2, 1fr);
        }
    }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = agentStyles;
document.head.appendChild(styleSheet);