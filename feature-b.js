// AirShare - Flight Luggage Sharing Platform
// Main JavaScript functionality

// Global state management
class AirShareApp {
    constructor() {
        this.currentUser = null;
        this.flights = [];
        this.bookings = [];
        this.transactions = [];
        this.users = [];
        this.init();
    }

    init() {
        this.loadFromStorage();
        this.setupEventListeners();
        this.setupSampleData();
        this.updateUI();
    }

    // Local storage management
    loadFromStorage() {
        this.currentUser = JSON.parse(localStorage.getItem('airshare_user')) || null;
        this.flights = JSON.parse(localStorage.getItem('airshare_flights')) || [];
        this.bookings = JSON.parse(localStorage.getItem('airshare_bookings')) || [];
        this.transactions = JSON.parse(localStorage.getItem('airshare_transactions')) || [];
        this.users = JSON.parse(localStorage.getItem('airshare_users')) || [];
    }

    saveToStorage() {
        localStorage.setItem('airshare_user', JSON.stringify(this.currentUser));
        localStorage.setItem('airshare_flights', JSON.stringify(this.flights));
        localStorage.setItem('airshare_bookings', JSON.stringify(this.bookings));
        localStorage.setItem('airshare_transactions', JSON.stringify(this.transactions));
        localStorage.setItem('airshare_users', JSON.stringify(this.users));
    }

    // Setup sample data for demonstration
    setupSampleData() {
        if (this.flights.length === 0) {
            this.flights = [
                {
                    id: 'flight_1',
                    userId: 'demo_traveler',
                    flightNumber: 'EK308',
                    airline: 'Emirates',
                    from: 'Shanghai',
                    to: 'Dubai',
                    date: '2024-10-25',
                    time: '18:00',
                    extraKg: 15,
                    pricePerKg: 8.50,
                    notes: 'Flexible with timing, can meet at airport 2 hours before departure',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'flight_2',
                    userId: 'demo_traveler2',
                    flightNumber: 'BA156',
                    airline: 'British Airways',
                    from: 'London',
                    to: 'New York',
                    date: '2024-10-26',
                    time: '14:30',
                    extraKg: 20,
                    pricePerKg: 12.00,
                    notes: 'Premium service, documents and electronics preferred',
                    status: 'active',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'flight_3',
                    userId: 'demo_traveler3',
                    flightNumber: 'SQ317',
                    airline: 'Singapore Airlines',
                    from: 'Singapore',
                    to: 'Tokyo',
                    date: '2024-10-24',
                    time: '09:15',
                    extraKg: 8,
                    pricePerKg: 15.00,
                    notes: 'Same day delivery possible in Tokyo',
                    status: 'active',
                    createdAt: new Date().toISOString()
                }
            ];
        }

        if (this.users.length === 0) {
            this.users = [
                {
                    id: 'demo_traveler',
                    name: 'Sarah Chen',
                    email: 'sarah@example.com',
                    type: 'traveler',
                    rating: 4.8,
                    completedTrips: 23
                },
                {
                    id: 'demo_agent',
                    name: 'Mike Johnson',
                    email: 'mike@example.com',
                    type: 'agent',
                    rating: 4.9,
                    completedShipments: 45
                },
                {
                    id: 'admin',
                    name: 'Admin User',
                    email: 'admin@airshare.com',
                    type: 'admin'
                }
            ];
        }

        this.saveToStorage();
    }

    // Event listeners setup
    setupEventListeners() {
        // Navigation
        document.getElementById('hamburger')?.addEventListener('click', this.toggleMobileMenu);
        document.getElementById('login-btn')?.addEventListener('click', () => this.showModal('login-modal'));
        document.getElementById('signup-btn')?.addEventListener('click', () => this.showModal('signup-modal'));
        document.getElementById('get-started-btn')?.addEventListener('click', () => this.showModal('user-type-modal'));
        document.getElementById('logout-btn')?.addEventListener('click', () => this.logout());

        // Modal controls
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) this.hideModal(modal.id);
            });
        });

        // Click outside modal to close
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });

        // User type selection
        document.querySelectorAll('.user-type').forEach(type => {
            type.addEventListener('click', (e) => {
                document.querySelectorAll('.user-type').forEach(t => t.classList.remove('selected'));
                e.currentTarget.classList.add('selected');
                const userType = e.currentTarget.dataset.type;
                document.getElementById('user-type').value = userType;
            });
        });

        // Form submissions
        document.getElementById('login-form')?.addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('signup-form')?.addEventListener('submit', (e) => this.handleSignup(e));
        document.getElementById('add-flight-form')?.addEventListener('submit', (e) => this.handleAddFlight(e));
        document.getElementById('booking-form')?.addEventListener('submit', (e) => this.handleBooking(e));

        // Dashboard actions
        document.getElementById('add-flight-btn')?.addEventListener('click', () => this.showModal('add-flight-modal'));
        document.getElementById('search-flights-btn')?.addEventListener('click', () => this.searchFlights());

        // Modal switching
        document.getElementById('switch-to-signup')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.hideModal('login-modal');
            this.showModal('signup-modal');
        });

        document.getElementById('switch-to-login')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.hideModal('signup-modal');
            this.showModal('login-modal');
        });

        // Booking calculation
        document.getElementById('kg-needed')?.addEventListener('input', () => this.updateBookingSummary());

        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // UI Management
    toggleMobileMenu() {
        const navMenu = document.getElementById('nav-menu');
        navMenu.classList.toggle('active');
    }

    showModal(modalId) {
        document.getElementById(modalId).style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    hideModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    showNotification(message, type = 'info') {
        const container = document.getElementById('notification-container');
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        container.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    // Authentication
    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        // Demo login - in real app, this would be server authentication
        const user = this.users.find(u => u.email === email);
        if (user) {
            this.currentUser = user;
            this.saveToStorage();
            this.hideModal('login-modal');
            this.showNotification('Login successful!', 'success');
            this.updateUI();
        } else {
            this.showNotification('Invalid credentials. Try demo@example.com', 'error');
        }
    }

    handleSignup(e) {
        e.preventDefault();
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const phone = document.getElementById('signup-phone').value;
        const userType = document.getElementById('user-type').value;

        // Check if user already exists
        if (this.users.find(u => u.email === email)) {
            this.showNotification('User with this email already exists', 'error');
            return;
        }

        // Create new user
        const newUser = {
            id: 'user_' + Date.now(),
            name,
            email,
            phone,
            type: userType,
            rating: 5.0,
            completedTrips: 0,
            completedShipments: 0,
            createdAt: new Date().toISOString()
        };

        this.users.push(newUser);
        this.currentUser = newUser;
        this.saveToStorage();
        this.hideModal('signup-modal');
        this.showNotification('Account created successfully!', 'success');
        this.updateUI();
    }

    logout() {
        this.currentUser = null;
        this.saveToStorage();
        this.updateUI();
        this.showNotification('Logged out successfully', 'success');
    }

    // Flight Management
    handleAddFlight(e) {
        e.preventDefault();
        
        if (!this.currentUser || this.currentUser.type !== 'traveler') {
            this.showNotification('Only travelers can add flights', 'error');
            return;
        }

        const flightData = {
            id: 'flight_' + Date.now(),
            userId: this.currentUser.id,
            flightNumber: document.getElementById('flight-number').value,
            airline: document.getElementById('airline').value,
            from: document.getElementById('departure-city').value,
            to: document.getElementById('arrival-city').value,
            date: document.getElementById('departure-date').value,
            time: document.getElementById('departure-time').value,
            extraKg: parseInt(document.getElementById('extra-kg').value),
            pricePerKg: parseFloat(document.getElementById('price-per-kg').value),
            notes: document.getElementById('flight-notes').value,
            status: 'active',
            createdAt: new Date().toISOString()
        };

        this.flights.push(flightData);
        this.saveToStorage();
        this.hideModal('add-flight-modal');
        this.showNotification('Flight listed successfully!', 'success');
        this.updateDashboard();
        document.getElementById('add-flight-form').reset();
    }

    searchFlights() {
        const from = document.getElementById('search-from').value.toLowerCase();
        const to = document.getElementById('search-to').value.toLowerCase();
        const date = document.getElementById('search-date').value;
        const minKg = parseInt(document.getElementById('search-kg').value) || 0;

        let filteredFlights = this.flights.filter(flight => {
            return flight.status === 'active' &&
                   flight.userId !== this.currentUser?.id &&
                   (!from || flight.from.toLowerCase().includes(from)) &&
                   (!to || flight.to.toLowerCase().includes(to)) &&
                   (!date || flight.date === date) &&
                   flight.extraKg >= minKg;
        });

        this.displayAvailableFlights(filteredFlights);
    }

    // Booking Management
    handleBooking(e) {
        e.preventDefault();
        
        if (!this.currentUser || this.currentUser.type !== 'agent') {
            this.showNotification('Only agents can make bookings', 'error');
            return;
        }

        const flightId = document.getElementById('booking-form').dataset.flightId;
        const kgNeeded = parseInt(document.getElementById('kg-needed').value);
        const itemDescription = document.getElementById('item-description').value;
        
        const flight = this.flights.find(f => f.id === flightId);
        if (!flight) {
            this.showNotification('Flight not found', 'error');
            return;
        }

        if (kgNeeded > flight.extraKg) {
            this.showNotification('Not enough capacity available', 'error');
            return;
        }

        const subtotal = kgNeeded * flight.pricePerKg;
        const serviceFee = subtotal * 0.07;
        const total = subtotal + serviceFee;

        const booking = {
            id: 'booking_' + Date.now(),
            flightId: flight.id,
            agentId: this.currentUser.id,
            travelerId: flight.userId,
            kgBooked: kgNeeded,
            itemDescription,
            subtotal,
            serviceFee,
            total,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        this.bookings.push(booking);
        
        // Update flight capacity
        flight.extraKg -= kgNeeded;
        if (flight.extraKg === 0) {
            flight.status = 'booked';
        }

        // Create transaction
        const transaction = {
            id: 'txn_' + Date.now(),
            bookingId: booking.id,
            amount: total,
            status: 'escrow',
            createdAt: new Date().toISOString()
        };
        this.transactions.push(transaction);

        this.saveToStorage();
        this.hideModal('booking-modal');
        this.showNotification('Booking successful! Payment held in escrow.', 'success');
        this.updateDashboard();
    }

    updateBookingSummary() {
        const kgNeeded = parseInt(document.getElementById('kg-needed').value) || 0;
        const pricePerKg = parseFloat(document.getElementById('booking-form').dataset.pricePerKg) || 0;
        
        const subtotal = kgNeeded * pricePerKg;
        const serviceFee = subtotal * 0.07;
        const total = subtotal + serviceFee;

        document.getElementById('summary-price-per-kg').textContent = `$${pricePerKg.toFixed(2)}`;
        document.getElementById('summary-kg').textContent = kgNeeded;
        document.getElementById('summary-subtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('summary-fee').textContent = `$${serviceFee.toFixed(2)}`;
        document.getElementById('summary-total').textContent = `$${total.toFixed(2)}`;
    }

    // UI Updates
    updateUI() {
        if (this.currentUser) {
            // Show dashboard, hide auth buttons
            document.getElementById('dashboard').classList.remove('hidden');
            document.querySelector('#home').style.display = 'none';
            document.querySelector('#how-it-works').style.display = 'none';
            
            // Update navigation
            document.getElementById('login-btn').style.display = 'none';
            document.getElementById('signup-btn').style.display = 'none';
            
            // Update user info
            document.getElementById('user-name').textContent = `Welcome, ${this.currentUser.name}`;
            
            this.updateDashboard();
        } else {
            // Show home page, hide dashboard
            document.getElementById('dashboard').classList.add('hidden');
            document.querySelector('#home').style.display = 'block';
            document.querySelector('#how-it-works').style.display = 'block';
            
            // Update navigation
            document.getElementById('login-btn').style.display = 'inline-block';
            document.getElementById('signup-btn').style.display = 'inline-block';
        }
    }

    updateDashboard() {
        if (!this.currentUser) return;

        const userType = this.currentUser.type;
        
        // Show appropriate dashboard
        if (userType === 'traveler') {
            document.getElementById('traveler-dashboard').classList.remove('hidden');
            document.getElementById('agent-dashboard').classList.add('hidden');
            document.getElementById('admin-dashboard').classList.add('hidden');
            this.updateTravelerDashboard();
        } else if (userType === 'agent') {
            document.getElementById('traveler-dashboard').classList.add('hidden');
            document.getElementById('agent-dashboard').classList.remove('hidden');
            document.getElementById('admin-dashboard').classList.add('hidden');
            this.updateAgentDashboard();
        } else if (userType === 'admin') {
            document.getElementById('traveler-dashboard').classList.add('hidden');
            document.getElementById('agent-dashboard').classList.add('hidden');
            document.getElementById('admin-dashboard').classList.remove('hidden');
            this.updateAdminDashboard();
        }
    }

    updateTravelerDashboard() {
        const userFlights = this.flights.filter(f => f.userId === this.currentUser.id);
        const userBookings = this.bookings.filter(b => b.travelerId === this.currentUser.id);
        const completedBookings = userBookings.filter(b => b.status === 'completed');
        const totalEarnings = completedBookings.reduce((sum, b) => sum + b.subtotal, 0);

        // Update stats
        document.getElementById('active-listings').textContent = userFlights.filter(f => f.status === 'active').length;
        document.getElementById('total-earnings').textContent = `$${totalEarnings.toFixed(2)}`;
        document.getElementById('completed-trips').textContent = completedBookings.length;

        // Display flights
        this.displayTravelerFlights(userFlights);
    }

    updateAgentDashboard() {
        const userBookings = this.bookings.filter(b => b.agentId === this.currentUser.id);
        const completedBookings = userBookings.filter(b => b.status === 'completed');
        const totalSpent = userBookings.reduce((sum, b) => sum + b.total, 0);

        // Update stats
        document.getElementById('active-bookings').textContent = userBookings.filter(b => b.status !== 'completed').length;
        document.getElementById('total-spent').textContent = `$${totalSpent.toFixed(2)}`;
        document.getElementById('successful-shipments').textContent = completedBookings.length;

        // Display available flights
        this.displayAvailableFlights(this.flights.filter(f => f.status === 'active' && f.userId !== this.currentUser.id));
    }

    updateAdminDashboard() {
        const totalUsers = this.users.length;
        const activeTransactions = this.transactions.filter(t => t.status === 'escrow').length;
        const completedTransactions = this.transactions.filter(t => t.status === 'completed');
        const totalRevenue = completedTransactions.reduce((sum, t) => sum + (t.amount * 0.07), 0);
        const successRate = this.transactions.length > 0 ? (completedTransactions.length / this.transactions.length * 100) : 0;

        // Update stats
        document.getElementById('admin-total-users').textContent = totalUsers;
        document.getElementById('admin-active-transactions').textContent = activeTransactions;
        document.getElementById('admin-total-revenue').textContent = `$${totalRevenue.toFixed(2)}`;
        document.getElementById('admin-success-rate').textContent = `${successRate.toFixed(1)}%`;

        // Display transactions table
        this.displayAdminTransactions();
    }

    displayTravelerFlights(flights) {
        const container = document.getElementById('traveler-flights');
        if (flights.length === 0) {
            container.innerHTML = '<p>No flights listed yet. <a href="#" id="add-first-flight">Add your first flight</a></p>';
            document.getElementById('add-first-flight')?.addEventListener('click', (e) => {
                e.preventDefault();
                this.showModal('add-flight-modal');
            });
            return;
        }

        container.innerHTML = flights.map(flight => `
            <div class="flight-card">
                <div class="flight-header">
                    <div class="flight-route">
                        <span class="city">${flight.from}</span>
                        <i class="fas fa-plane"></i>
                        <span class="city">${flight.to}</span>
                    </div>
                    <div class="flight-info">${flight.airline} ${flight.flightNumber}</div>
                </div>
                <div class="flight-body">
                    <div class="flight-details">
                        <div class="detail-item">
                            <i class="fas fa-calendar"></i>
                            <span>${this.formatDate(flight.date)}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-clock"></i>
                            <span>${flight.time}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-weight-hanging"></i>
                            <span>${flight.extraKg} kg available</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-circle" style="color: ${flight.status === 'active' ? '#48bb78' : '#ed8936'}"></i>
                            <span>${flight.status}</span>
                        </div>
                    </div>
                    <div class="flight-pricing">
                        <div>
                            <span class="price">$${flight.pricePerKg.toFixed(2)}</span>
                            <span class="price-unit">per kg</span>
                        </div>
                        <span class="status-badge ${flight.status}">${flight.status}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    displayAvailableFlights(flights) {
        const container = document.getElementById('available-flights-list');
        if (flights.length === 0) {
            container.innerHTML = '<p>No flights available. Try adjusting your search criteria.</p>';
            return;
        }

        container.innerHTML = flights.map(flight => {
            const traveler = this.users.find(u => u.id === flight.userId);
            return `
                <div class="flight-card">
                    <div class="flight-header">
                        <div class="flight-route">
                            <span class="city">${flight.from}</span>
                            <i class="fas fa-plane"></i>
                            <span class="city">${flight.to}</span>
                        </div>
                        <div class="flight-info">${flight.airline} ${flight.flightNumber}</div>
                    </div>
                    <div class="flight-body">
                        <div class="flight-details">
                            <div class="detail-item">
                                <i class="fas fa-calendar"></i>
                                <span>${this.formatDate(flight.date)}</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-clock"></i>
                                <span>${flight.time}</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-weight-hanging"></i>
                                <span>${flight.extraKg} kg available</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-user"></i>
                                <span>${traveler?.name || 'Unknown'} (${traveler?.rating || 'N/A'}⭐)</span>
                            </div>
                        </div>
                        ${flight.notes ? `<p style="margin: 10px 0; font-size: 14px; color: #666;"><i class="fas fa-info-circle"></i> ${flight.notes}</p>` : ''}
                        <div class="flight-pricing">
                            <div>
                                <span class="price">$${flight.pricePerKg.toFixed(2)}</span>
                                <span class="price-unit">per kg</span>
                            </div>
                            <button class="btn primary" onclick="app.showBookingModal('${flight.id}')">Book Now</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    displayAdminTransactions() {
        const container = document.getElementById('admin-transactions');
        if (this.transactions.length === 0) {
            container.innerHTML = '<p>No transactions yet.</p>';
            return;
        }

        const tableHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Transaction ID</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Flight</th>
                    </tr>
                </thead>
                <tbody>
                    ${this.transactions.map(txn => {
                        const booking = this.bookings.find(b => b.id === txn.bookingId);
                        const flight = booking ? this.flights.find(f => f.id === booking.flightId) : null;
                        return `
                            <tr>
                                <td>${txn.id}</td>
                                <td>$${txn.amount.toFixed(2)}</td>
                                <td><span class="status-badge ${txn.status}">${txn.status}</span></td>
                                <td>${this.formatDate(txn.createdAt.split('T')[0])}</td>
                                <td>${flight ? `${flight.from} → ${flight.to}` : 'N/A'}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
        container.innerHTML = tableHTML;
    }

    showBookingModal(flightId) {
        if (!this.currentUser || this.currentUser.type !== 'agent') {
            this.showNotification('Please login as an agent to book flights', 'error');
            return;
        }

        const flight = this.flights.find(f => f.id === flightId);
        if (!flight) {
            this.showNotification('Flight not found', 'error');
            return;
        }

        const traveler = this.users.find(u => u.id === flight.userId);
        
        document.getElementById('booking-details').innerHTML = `
            <div class="flight-card" style="margin-bottom: 20px;">
                <div class="flight-header">
                    <div class="flight-route">
                        <span class="city">${flight.from}</span>
                        <i class="fas fa-plane"></i>
                        <span class="city">${flight.to}</span>
                    </div>
                    <div class="flight-info">${flight.airline} ${flight.flightNumber}</div>
                </div>
                <div class="flight-body">
                    <div class="flight-details">
                        <div class="detail-item">
                            <i class="fas fa-calendar"></i>
                            <span>${this.formatDate(flight.date)}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-clock"></i>
                            <span>${flight.time}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-weight-hanging"></i>
                            <span>${flight.extraKg} kg available</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-user"></i>
                            <span>${traveler?.name || 'Unknown'}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Set form data
        const form = document.getElementById('booking-form');
        form.dataset.flightId = flightId;
        form.dataset.pricePerKg = flight.pricePerKg;
        
        // Set max kg
        document.getElementById('kg-needed').max = flight.extraKg;
        document.getElementById('kg-needed').value = Math.min(1, flight.extraKg);
        
        this.updateBookingSummary();
        this.showModal('booking-modal');
    }

    // Utility functions
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            weekday: 'short', 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    }

    // Demo functions for quick testing
    loginAsDemo(type) {
        let demoUser;
        if (type === 'traveler') {
            demoUser = this.users.find(u => u.type === 'traveler') || this.users[0];
        } else if (type === 'agent') {
            demoUser = this.users.find(u => u.type === 'agent') || this.users[1];
        } else if (type === 'admin') {
            demoUser = this.users.find(u => u.type === 'admin') || this.users[2];
        }
        
        if (demoUser) {
            this.currentUser = demoUser;
            this.saveToStorage();
            this.updateUI();
            this.showNotification(`Logged in as ${demoUser.name}`, 'success');
        }
    }
}

// Initialize the application
const app = new AirShareApp();

// Add some demo login buttons for testing (remove in production)
document.addEventListener('DOMContentLoaded', function() {
    // Add demo login options to the page
    const demoSection = document.createElement('div');
    demoSection.style.cssText = 'position: fixed; bottom: 20px; left: 20px; z-index: 1000; background: white; padding: 15px; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); font-size: 12px;';
    demoSection.innerHTML = `
        <strong>Demo Logins:</strong><br>
        <button onclick="app.loginAsDemo('traveler')" style="margin: 2px; padding: 5px 10px; border: none; background: #667eea; color: white; border-radius: 4px; cursor: pointer;">Traveler</button>
        <button onclick="app.loginAsDemo('agent')" style="margin: 2px; padding: 5px 10px; border: none; background: #48bb78; color: white; border-radius: 4px; cursor: pointer;">Agent</button>
        <button onclick="app.loginAsDemo('admin')" style="margin: 2px; padding: 5px 10px; border: none; background: #ed8936; color: white; border-radius: 4px; cursor: pointer;">Admin</button>
    `;
    document.body.appendChild(demoSection);

    // Set minimum date for flight forms to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('departure-date')?.setAttribute('min', today);
    document.getElementById('search-date')?.setAttribute('min', today);
});

// Export for global access
window.app = app;