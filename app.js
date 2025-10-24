// AirShare Application JavaScript
class AirShareApp {
    constructor() {
        this.currentUser = null;
        this.flights = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSampleData();
        this.renderFlights();
    }

    setupEventListeners() {
        // Navigation
        document.getElementById('navToggle').addEventListener('click', this.toggleMobileMenu.bind(this));
        
        // Auth buttons
        document.getElementById('loginBtn').addEventListener('click', () => this.showModal('loginModal'));
        document.getElementById('signupBtn').addEventListener('click', () => this.showModal('signupModal'));
        
        // Hero buttons
        document.getElementById('listFlightBtn').addEventListener('click', () => this.showModal('listFlightModal'));
        document.getElementById('findFlightBtn').addEventListener('click', () => this.scrollToSection('marketplace'));
        
        // Modal controls
        this.setupModalControls();
        
        // Forms
        this.setupFormHandlers();
        
        // Search
        document.getElementById('searchBtn').addEventListener('click', this.searchFlights.bind(this));
        
        // Smooth scrolling for nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                this.scrollToSection(targetId);
            });
        });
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

        // Switch between login and signup
        document.getElementById('showSignup').addEventListener('click', (e) => {
            e.preventDefault();
            this.hideModal('loginModal');
            this.showModal('signupModal');
        });

        document.getElementById('showLogin').addEventListener('click', (e) => {
            e.preventDefault();
            this.hideModal('signupModal');
            this.showModal('loginModal');
        });
    }

    setupFormHandlers() {
        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Signup form
        document.getElementById('signupForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSignup();
        });

        // List flight form
        document.getElementById('listFlightForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleListFlight();
        });
    }

    toggleMobileMenu() {
        const navMenu = document.getElementById('navMenu');
        navMenu.classList.toggle('active');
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

    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
        }
    }

    handleLogin() {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        // Simulate login - in real app, this would validate against backend
        this.currentUser = {
            id: 1,
            name: 'John Doe',
            email: email,
            type: 'traveler' // Default to traveler, in real app this would come from backend
        };
        
        this.updateAuthUI();
        this.hideModal('loginModal');
        this.showNotification('Login successful!', 'success');
        
        // Redirect to appropriate dashboard
        setTimeout(() => {
            if (this.currentUser.type === 'traveler') {
                window.location.href = 'traveler-dashboard.html';
            } else if (this.currentUser.type === 'agent') {
                window.location.href = 'agent-dashboard.html';
            }
        }, 1000);
    }

    handleSignup() {
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const userType = document.getElementById('userType').value;
        
        // Simulate signup
        this.currentUser = {
            id: Date.now(),
            name: name,
            email: email,
            type: userType
        };
        
        this.updateAuthUI();
        this.hideModal('signupModal');
        this.showNotification('Account created successfully!', 'success');
        
        // Redirect to appropriate dashboard
        setTimeout(() => {
            if (this.currentUser.type === 'traveler') {
                window.location.href = 'traveler-dashboard.html';
            } else if (this.currentUser.type === 'agent') {
                window.location.href = 'agent-dashboard.html';
            }
        }, 1000);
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
            traveler: this.currentUser.name,
            status: 'available'
        };

        this.flights.push(flightData);
        this.renderFlights();
        this.hideModal('listFlightModal');
        this.showNotification('Flight listed successfully!', 'success');
        
        // Reset form
        document.getElementById('listFlightForm').reset();
    }

    updateAuthUI() {
        if (this.currentUser) {
            const navAuth = document.querySelector('.nav-auth');
            navAuth.innerHTML = `
                <div class="user-info">
                    <span>Welcome, ${this.currentUser.name}</span>
                    <button class="btn btn-outline" onclick="app.logout()">Logout</button>
                </div>
            `;
        }
    }

    logout() {
        this.currentUser = null;
        const navAuth = document.querySelector('.nav-auth');
        navAuth.innerHTML = `
            <button class="btn btn-outline" id="loginBtn">Login</button>
            <button class="btn btn-primary" id="signupBtn">Sign Up</button>
        `;
        
        // Re-attach event listeners
        document.getElementById('loginBtn').addEventListener('click', () => this.showModal('loginModal'));
        document.getElementById('signupBtn').addEventListener('click', () => this.showModal('signupModal'));
        
        this.showNotification('Logged out successfully', 'info');
    }

    loadSampleData() {
        this.flights = [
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
    }

    renderFlights() {
        const flightsGrid = document.getElementById('flightsGrid');
        flightsGrid.innerHTML = '';

        this.flights.forEach(flight => {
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
                <button class="btn btn-primary" onclick="app.requestBooking(${flight.id})">
                    <i class="fas fa-handshake"></i>
                    Request Booking
                </button>
            </div>
        `;

        return card;
    }

    requestBooking(flightId) {
        if (!this.currentUser) {
            this.showModal('loginModal');
            this.showNotification('Please login to request booking', 'warning');
            return;
        }

        const flight = this.flights.find(f => f.id === flightId);
        if (flight) {
            this.showNotification(`Booking request sent to ${flight.traveler} for ${flight.airline} ${flight.flightNumber}`, 'success');
        }
    }

    searchFlights() {
        const destination = document.getElementById('destinationFilter').value.toLowerCase();
        const date = document.getElementById('dateFilter').value;
        const weight = parseInt(document.getElementById('weightFilter').value) || 0;

        let filteredFlights = this.flights;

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

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${this.getNotificationIcon(type)}"></i>
            <span>${message}</span>
        `;

        // Add styles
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

        // Add animation keyframes
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(notification);

        // Remove notification after 3 seconds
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

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new AirShareApp();
});

// Add some additional CSS for notifications and flight cards
const additionalStyles = `
    .flight-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 1rem;
        padding-top: 1rem;
        border-top: 1px solid #e5e7eb;
    }

    .traveler-info {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: #64748b;
        font-size: 0.9rem;
    }

    .total-price {
        color: #059669;
        font-size: 1.1rem;
    }

    .flight-actions {
        margin-top: 1rem;
    }

    .no-results {
        grid-column: 1 / -1;
        text-align: center;
        padding: 3rem;
        color: #64748b;
    }

    .no-results i {
        font-size: 3rem;
        margin-bottom: 1rem;
        color: #cbd5e1;
    }

    .user-info {
        display: flex;
        align-items: center;
        gap: 1rem;
    }

    .user-info span {
        color: #374151;
        font-weight: 500;
    }

    @media (max-width: 768px) {
        .user-info {
            flex-direction: column;
            gap: 0.5rem;
        }
        
        .flight-footer {
            flex-direction: column;
            gap: 0.5rem;
            align-items: flex-start;
        }
    }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);