// AirShare - Extra KG Flight Sharing App
// Main JavaScript functionality

class AirShareApp {
    constructor() {
        this.currentUser = null;
        this.userRole = null;
        this.flights = [];
        this.bookings = [];
        this.currentFlight = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadUserData();
        this.loadFlights();
        this.showSection('home');
        this.startRealTimeUpdates();
    }

    startRealTimeUpdates() {
        // Simulate real-time updates every 30 seconds
        setInterval(() => {
            this.updateFlightStatuses();
            this.checkForNotifications();
        }, 30000);
    }

    updateFlightStatuses() {
        const now = new Date();
        let hasUpdates = false;

        this.flights.forEach(flight => {
            const departureTime = new Date(flight.departureDate);
            const timeDiff = departureTime - now;
            const hoursUntilDeparture = timeDiff / (1000 * 60 * 60);

            // If flight is within 2 hours, mark as boarding
            if (hoursUntilDeparture <= 2 && hoursUntilDeparture > 0 && flight.status === 'available') {
                flight.status = 'boarding';
                hasUpdates = true;
            }
            // If flight has departed, mark as departed
            else if (hoursUntilDeparture <= 0 && flight.status !== 'departed') {
                flight.status = 'departed';
                hasUpdates = true;
            }
        });

        if (hasUpdates) {
            this.saveFlights();
            this.renderFlights();
            this.showNotification('Flight statuses updated', 'info');
        }
    }

    checkForNotifications() {
        // Check for new booking requests
        const pendingBookings = this.bookings.filter(b => 
            b.traveler.id === this.currentUser?.id && 
            b.status === 'paid' && 
            !b.notificationSent
        );

        pendingBookings.forEach(booking => {
            this.showNotification(`New booking request for ${booking.requestedKg}kg`, 'info');
            booking.notificationSent = true;
        });

        if (pendingBookings.length > 0) {
            this.saveBookings();
        }
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.target.getAttribute('href').substring(1);
                this.showSection(section);
                this.updateActiveNav(link);
            });
        });

        // Mobile menu toggle
        document.getElementById('navToggle').addEventListener('click', () => {
            document.getElementById('navMenu').classList.toggle('active');
        });

        // Hero buttons
        document.getElementById('listFlightBtn').addEventListener('click', () => {
            this.openFlightModal();
        });

        document.getElementById('findSpaceBtn').addEventListener('click', () => {
            this.showSection('marketplace');
        });

        // Role selection
        document.querySelectorAll('.role-card').forEach(card => {
            card.addEventListener('click', () => {
                const role = card.dataset.role;
                this.selectUserRole(role);
            });
        });

        // Flight form
        document.getElementById('flightForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitFlight();
        });

        // Booking form
        document.getElementById('bookingForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitBooking();
        });

        // Modal controls
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeModal('flightModal');
        });

        document.getElementById('closeBookingModal').addEventListener('click', () => {
            this.closeModal('bookingModal');
        });

        document.getElementById('cancelFlight').addEventListener('click', () => {
            this.closeModal('flightModal');
        });

        document.getElementById('cancelBooking').addEventListener('click', () => {
            this.closeModal('bookingModal');
        });

        // Search functionality
        document.getElementById('searchBtn').addEventListener('click', () => {
            this.searchFlights();
        });

        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Admin button
        document.getElementById('adminBtn').addEventListener('click', () => {
            this.showAdminDashboard();
        });

        // Chat functionality
        document.getElementById('closeChatModal').addEventListener('click', () => {
            this.closeModal('chatModal');
        });

        document.getElementById('sendMessageBtn').addEventListener('click', () => {
            this.sendMessage();
        });

        document.getElementById('chatInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('section').forEach(section => {
            section.style.display = 'none';
        });

        // Show selected section
        const section = document.getElementById(sectionId);
        if (section) {
            section.style.display = 'block';
            section.classList.add('fade-in');
        }

        // Load section-specific data
        if (sectionId === 'my-trips') {
            this.loadMyTrips();
        } else if (sectionId === 'profile') {
            this.loadProfile();
        }
    }

    updateActiveNav(activeLink) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        activeLink.classList.add('active');
    }

    selectUserRole(role) {
        this.userRole = role;
        this.currentUser = {
            id: Date.now(),
            name: role === 'traveler' ? 'John Traveler' : 'Jane Agent',
            email: role === 'traveler' ? 'john@example.com' : 'jane@example.com',
            role: role
        };

        // Update UI based on role
        this.updateUIForRole(role);
        
        // Hide role selection
        document.getElementById('roleSelection').style.display = 'none';
        
        // Show appropriate section
        if (role === 'traveler') {
            this.showSection('my-trips');
        } else {
            this.showSection('marketplace');
        }

        this.showNotification(`Welcome as a ${role}!`, 'success');
    }

    updateUIForRole(role) {
        const userName = document.getElementById('userName');
        const userRole = document.getElementById('userRole');
        const userEmail = document.getElementById('userEmail');

        if (role === 'traveler') {
            userName.textContent = 'John Traveler';
            userRole.textContent = 'Traveler';
            userEmail.textContent = 'john@example.com';
        } else {
            userName.textContent = 'Jane Agent';
            userRole.textContent = 'Agent/Shipper';
            userEmail.textContent = 'jane@example.com';
        }
    }

    openFlightModal() {
        if (!this.userRole) {
            this.showNotification('Please select your role first', 'error');
            return;
        }
        document.getElementById('flightModal').style.display = 'block';
    }

    closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }

    submitFlight() {
        const formData = {
            airline: document.getElementById('airline').value,
            flightNumber: document.getElementById('flightNumber').value,
            departure: document.getElementById('departure').value,
            destination: document.getElementById('destination').value,
            departureDate: document.getElementById('departureDate').value,
            extraKg: parseInt(document.getElementById('extraKg').value),
            pricePerKg: parseFloat(document.getElementById('pricePerKg').value)
        };

        // Validation
        if (!this.validateFlightForm(formData)) {
            return;
        }

        // Check for duplicate flights
        const duplicateFlight = this.flights.find(f => 
            f.traveler.id === this.currentUser.id &&
            f.flightNumber === formData.flightNumber &&
            f.departureDate === formData.departureDate
        );

        if (duplicateFlight) {
            this.showNotification('You already have a flight listed for this flight number and date', 'error');
            return;
        }

        const flight = {
            id: Date.now(),
            ...formData,
            traveler: this.currentUser,
            status: 'available',
            createdAt: new Date().toISOString()
        };

        this.flights.push(flight);
        this.saveFlights();
        this.renderFlights();
        this.closeModal('flightModal');
        this.showNotification('Flight listed successfully!', 'success');
        
        // Reset form
        document.getElementById('flightForm').reset();
    }

    validateFlightForm(formData) {
        const errors = [];

        if (!formData.airline) {
            errors.push('Please select an airline');
        }

        if (!formData.flightNumber || formData.flightNumber.length < 3) {
            errors.push('Please enter a valid flight number');
        }

        if (!formData.departure || formData.departure.length < 2) {
            errors.push('Please enter a valid departure city');
        }

        if (!formData.destination || formData.destination.length < 2) {
            errors.push('Please enter a valid destination city');
        }

        if (!formData.departureDate) {
            errors.push('Please select a departure date and time');
        } else {
            const departureTime = new Date(formData.departureDate);
            const now = new Date();
            if (departureTime <= now) {
                errors.push('Departure time must be in the future');
            }
        }

        if (!formData.extraKg || formData.extraKg < 1 || formData.extraKg > 50) {
            errors.push('Extra kg must be between 1 and 50');
        }

        if (!formData.pricePerKg || formData.pricePerKg < 1 || formData.pricePerKg > 50) {
            errors.push('Price per kg must be between $1 and $50');
        }

        if (errors.length > 0) {
            this.showNotification(errors.join(', '), 'error');
            return false;
        }

        return true;
    }

    submitBooking() {
        const formData = {
            requestedKg: parseInt(document.getElementById('requestedKg').value),
            itemDescription: document.getElementById('itemDescription').value,
            deliveryAddress: document.getElementById('deliveryAddress').value
        };

        const totalPrice = formData.requestedKg * this.currentFlight.pricePerKg;
        const serviceFee = totalPrice * 0.05; // 5% service fee
        const totalWithFee = totalPrice + serviceFee;

        // Show payment confirmation
        if (confirm(`Confirm payment of $${totalWithFee.toFixed(2)} (including $${serviceFee.toFixed(2)} service fee)?`)) {
            const booking = {
                id: Date.now(),
                flightId: this.currentFlight.id,
                agent: this.currentUser,
                traveler: this.currentFlight.traveler,
                ...formData,
                totalPrice: totalPrice,
                serviceFee: serviceFee,
                totalWithFee: totalWithFee,
                status: 'paid',
                paymentStatus: 'escrow',
                createdAt: new Date().toISOString()
            };

            this.bookings.push(booking);
            this.saveBookings();
            this.closeModal('bookingModal');
            this.showNotification('Payment successful! Funds held in escrow.', 'success');
            
            // Reset form
            document.getElementById('bookingForm').reset();
            
            // Update flight available kg
            this.currentFlight.extraKg -= formData.requestedKg;
            this.saveFlights();
            this.renderFlights();
        }
    }

    searchFlights() {
        const destination = document.getElementById('searchDestination').value.toLowerCase();
        const date = document.getElementById('searchDate').value;
        const airline = document.getElementById('searchAirline').value;

        let filteredFlights = this.flights.filter(flight => {
            const matchesDestination = !destination || 
                flight.destination.toLowerCase().includes(destination) ||
                flight.departure.toLowerCase().includes(destination);
            
            const matchesDate = !date || flight.departureDate.startsWith(date);
            const matchesAirline = !airline || flight.airline === airline;

            return matchesDestination && matchesDate && matchesAirline;
        });

        this.renderFlights(filteredFlights);
    }

    renderFlights(flights = this.flights) {
        const flightsGrid = document.getElementById('flightsGrid');
        flightsGrid.innerHTML = '';

        if (flights.length === 0) {
            flightsGrid.innerHTML = '<p class="no-results">No flights found. Try adjusting your search criteria.</p>';
            return;
        }

        flights.forEach(flight => {
            const flightCard = this.createFlightCard(flight);
            flightsGrid.appendChild(flightCard);
        });
    }

    createFlightCard(flight) {
        const card = document.createElement('div');
        card.className = 'flight-card';
        card.innerHTML = `
            <div class="flight-header">
                <span class="airline">${this.getAirlineName(flight.airline)}</span>
                <span class="flight-number">${flight.flightNumber}</span>
            </div>
            <div class="route">${flight.departure} → ${flight.destination}</div>
            <div class="departure-time">${this.formatDateTime(flight.departureDate)}</div>
            <div class="capacity-info">
                <span class="kg-available">${flight.extraKg} kg available</span>
                <span class="price-per-kg">$${flight.pricePerKg}/kg</span>
            </div>
            <div class="flight-actions">
                <button class="book-btn" onclick="app.openBookingModal(${flight.id})">
                    Book Extra Space
                </button>
                <button class="btn btn-outline btn-sm" onclick="app.openChat('${flight.traveler.name}', ${flight.traveler.id})">
                    <i class="fas fa-comment"></i> Chat
                </button>
            </div>
        `;
        return card;
    }

    openBookingModal(flightId) {
        this.currentFlight = this.flights.find(f => f.id === flightId);
        
        if (!this.currentFlight) return;

        // Update booking modal with flight details
        document.getElementById('bookingFlightNumber').textContent = 
            `${this.getAirlineName(this.currentFlight.airline)} ${this.currentFlight.flightNumber}`;
        document.getElementById('bookingRoute').textContent = 
            `${this.currentFlight.departure} → ${this.currentFlight.destination}`;
        document.getElementById('bookingDate').textContent = 
            this.formatDateTime(this.currentFlight.departureDate);

        // Set max kg available
        document.getElementById('requestedKg').max = this.currentFlight.extraKg;

        // Update price display
        this.updatePriceDisplay();

        document.getElementById('bookingModal').style.display = 'block';
    }

    updatePriceDisplay() {
        const requestedKg = document.getElementById('requestedKg').value || 0;
        const pricePerKg = this.currentFlight.pricePerKg;
        const totalPrice = requestedKg * pricePerKg;

        document.getElementById('priceKg').textContent = `${requestedKg} kg`;
        document.getElementById('pricePerKgDisplay').textContent = `$${pricePerKg}`;
        document.getElementById('totalPrice').textContent = `$${totalPrice.toFixed(2)}`;
    }

    loadMyTrips() {
        this.renderMyFlights();
        this.renderMyBookings();
    }

    renderMyFlights() {
        const myFlightsList = document.getElementById('myFlightsList');
        const userFlights = this.flights.filter(f => f.traveler.id === this.currentUser?.id);
        
        myFlightsList.innerHTML = '';

        if (userFlights.length === 0) {
            myFlightsList.innerHTML = '<p class="no-results">You haven\'t listed any flights yet.</p>';
            return;
        }

        userFlights.forEach(flight => {
            const tripItem = this.createTripItem(flight, 'flight');
            myFlightsList.appendChild(tripItem);
        });
    }

    renderMyBookings() {
        const myBookingsList = document.getElementById('myBookingsList');
        const userBookings = this.bookings.filter(b => b.agent.id === this.currentUser?.id);
        
        myBookingsList.innerHTML = '';

        if (userBookings.length === 0) {
            myBookingsList.innerHTML = '<p class="no-results">You haven\'t made any bookings yet.</p>';
            return;
        }

        userBookings.forEach(booking => {
            const tripItem = this.createTripItem(booking, 'booking');
            myBookingsList.appendChild(tripItem);
        });
    }

    createTripItem(item, type) {
        const div = document.createElement('div');
        div.className = 'trip-item';

        if (type === 'flight') {
            div.innerHTML = `
                <div class="trip-header">
                    <span class="trip-title">${this.getAirlineName(item.airline)} ${item.flightNumber}</span>
                    <span class="trip-status status-${item.status}">${item.status}</span>
                </div>
                <div class="route">${item.departure} → ${item.destination}</div>
                <div class="departure-time">${this.formatDateTime(item.departureDate)}</div>
                <div class="capacity-info">
                    <span>${item.extraKg} kg available @ $${item.pricePerKg}/kg</span>
                </div>
                <div class="trip-actions">
                    <button class="btn btn-outline btn-sm" onclick="app.openChat('Agent', ${item.traveler.id})">
                        <i class="fas fa-comment"></i> Chat with Agent
                    </button>
                    ${item.status === 'paid' ? `
                        <button class="btn btn-primary btn-sm" onclick="app.confirmDelivery(${item.id})">
                            <i class="fas fa-check"></i> Confirm Delivery
                        </button>
                    ` : ''}
                </div>
            `;
        } else {
            const flight = this.flights.find(f => f.id === item.flightId);
            div.innerHTML = `
                <div class="trip-header">
                    <span class="trip-title">Booking #${item.id}</span>
                    <span class="trip-status status-${item.status}">${item.status}</span>
                </div>
                <div class="route">${flight ? `${flight.departure} → ${flight.destination}` : 'Flight not found'}</div>
                <div class="departure-time">${flight ? this.formatDateTime(flight.departureDate) : 'N/A'}</div>
                <div class="capacity-info">
                    <span>${item.requestedKg} kg requested - $${item.totalPrice.toFixed(2)} total</span>
                </div>
                <div class="trip-actions">
                    <button class="btn btn-outline btn-sm" onclick="app.openChat('${item.traveler.name}', ${item.traveler.id})">
                        <i class="fas fa-comment"></i> Chat with Traveler
                    </button>
                    ${item.status === 'delivered' ? `
                        <button class="btn btn-primary btn-sm" onclick="app.confirmReceipt(${item.id})">
                            <i class="fas fa-check"></i> Confirm Receipt
                        </button>
                    ` : ''}
                </div>
            `;
        }

        return div;
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab panels
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');
    }

    loadProfile() {
        // Profile data is already loaded in updateUIForRole
        // This method can be extended for additional profile features
        this.updateProfileStats();
        
        // Show admin button if user is admin
        if (this.currentUser && this.currentUser.role === 'admin') {
            document.getElementById('adminBtn').style.display = 'inline-block';
        }
    }

    updateProfileStats() {
        if (!this.currentUser) return;

        let totalEarnings = 0;
        let successfulTrips = 0;

        if (this.currentUser.role === 'traveler') {
            // Calculate earnings from completed bookings
            const travelerBookings = this.bookings.filter(b => 
                b.traveler.id === this.currentUser.id && b.status === 'completed'
            );
            totalEarnings = travelerBookings.reduce((sum, booking) => sum + booking.totalPrice, 0);
            successfulTrips = travelerBookings.length;
        } else if (this.currentUser.role === 'agent') {
            // Calculate successful bookings
            const agentBookings = this.bookings.filter(b => 
                b.agent.id === this.currentUser.id && b.status === 'completed'
            );
            successfulTrips = agentBookings.length;
        }

        document.getElementById('totalEarnings').textContent = `$${totalEarnings.toFixed(2)}`;
        document.getElementById('successfulTrips').textContent = successfulTrips;
    }

    showAdminDashboard() {
        this.showSection('admin');
        this.loadAdminData();
    }

    loadAdminData() {
        // Calculate admin statistics
        const totalUsers = new Set([
            ...this.flights.map(f => f.traveler.id),
            ...this.bookings.map(b => b.agent.id)
        ]).size;

        const activeFlights = this.flights.filter(f => f.status === 'available').length;
        const totalBookings = this.bookings.length;
        const platformRevenue = this.bookings.reduce((sum, booking) => sum + booking.serviceFee, 0);

        // Update admin stats
        document.getElementById('totalUsers').textContent = totalUsers;
        document.getElementById('activeFlights').textContent = activeFlights;
        document.getElementById('totalBookings').textContent = totalBookings;
        document.getElementById('platformRevenue').textContent = `$${platformRevenue.toFixed(2)}`;

        // Populate bookings table
        this.renderAdminBookingsTable();
    }

    renderAdminBookingsTable() {
        const tableBody = document.getElementById('adminBookingsTable');
        tableBody.innerHTML = '';

        this.bookings.forEach(booking => {
            const flight = this.flights.find(f => f.id === booking.flightId);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>#${booking.id}</td>
                <td>${booking.agent.name}</td>
                <td>${booking.traveler.name}</td>
                <td>${flight ? `${flight.airline} ${flight.flightNumber}` : 'N/A'}</td>
                <td>$${booking.totalWithFee.toFixed(2)}</td>
                <td><span class="status-badge status-${booking.status}">${booking.status}</span></td>
                <td>
                    <button class="btn btn-sm" onclick="app.updateBookingStatus(${booking.id}, 'completed')">
                        Complete
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }

    updateBookingStatus(bookingId, newStatus) {
        const booking = this.bookings.find(b => b.id === bookingId);
        if (booking) {
            booking.status = newStatus;
            if (newStatus === 'completed') {
                booking.paymentStatus = 'released';
                booking.completedAt = new Date().toISOString();
                
                // Release payment to traveler
                this.releasePayment(booking);
                this.showNotification('Payment released to traveler', 'success');
            }
            this.saveBookings();
            this.renderAdminBookingsTable();
            this.updateProfileStats();
        }
    }

    releasePayment(booking) {
        // Simulate payment release
        const traveler = booking.traveler;
        const travelerEarnings = booking.totalPrice; // Service fee goes to platform
        
        // Update traveler's earnings (in a real app, this would be handled by payment processor)
        this.showNotification(`$${travelerEarnings.toFixed(2)} released to ${traveler.name}`, 'success');
        
        // Log transaction
        console.log(`Payment released: $${travelerEarnings.toFixed(2)} to traveler ${traveler.name}`);
    }

    // Method for travelers to confirm delivery
    confirmDelivery(bookingId) {
        const booking = this.bookings.find(b => b.id === bookingId);
        if (booking && booking.traveler.id === this.currentUser.id) {
            booking.status = 'delivered';
            booking.deliveredAt = new Date().toISOString();
            this.saveBookings();
            this.showNotification('Delivery confirmed!', 'success');
            this.loadMyTrips();
        }
    }

    // Method for agents to confirm receipt
    confirmReceipt(bookingId) {
        const booking = this.bookings.find(b => b.id === bookingId);
        if (booking && booking.agent.id === this.currentUser.id) {
            booking.status = 'completed';
            booking.receivedAt = new Date().toISOString();
            this.releasePayment(booking);
            this.saveBookings();
            this.showNotification('Receipt confirmed! Payment released.', 'success');
            this.loadMyTrips();
        }
    }

    openChat(partnerName, partnerId) {
        this.currentChatPartner = { name: partnerName, id: partnerId };
        document.getElementById('chatPartnerName').textContent = partnerName;
        document.getElementById('chatMessages').innerHTML = '';
        document.getElementById('chatModal').style.display = 'block';
        
        // Load chat history
        this.loadChatHistory(partnerId);
    }

    loadChatHistory(partnerId) {
        const chatKey = `chat_${Math.min(this.currentUser.id, partnerId)}_${Math.max(this.currentUser.id, partnerId)}`;
        const messages = JSON.parse(localStorage.getItem(chatKey) || '[]');
        
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.innerHTML = '';
        
        messages.forEach(message => {
            this.addMessageToChat(message);
        });
    }

    sendMessage() {
        const input = document.getElementById('chatInput');
        const messageText = input.value.trim();
        
        if (!messageText || !this.currentChatPartner) return;

        const message = {
            id: Date.now(),
            text: messageText,
            senderId: this.currentUser.id,
            timestamp: new Date().toISOString()
        };

        this.addMessageToChat(message);
        
        // Save to localStorage
        const chatKey = `chat_${Math.min(this.currentUser.id, this.currentChatPartner.id)}_${Math.max(this.currentUser.id, this.currentChatPartner.id)}`;
        const messages = JSON.parse(localStorage.getItem(chatKey) || '[]');
        messages.push(message);
        localStorage.setItem(chatKey, JSON.stringify(messages));

        input.value = '';
        
        // Simulate response after 2 seconds
        setTimeout(() => {
            this.simulateResponse();
        }, 2000);
    }

    addMessageToChat(message) {
        const chatMessages = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.senderId === this.currentUser.id ? 'sent' : 'received'}`;
        
        const time = new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        messageDiv.innerHTML = `
            <div class="message-avatar">
                ${message.senderId === this.currentUser.id ? this.currentUser.name.charAt(0) : this.currentChatPartner.name.charAt(0)}
            </div>
            <div class="message-content">
                <div>${message.text}</div>
                <div class="message-time">${time}</div>
            </div>
        `;
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    simulateResponse() {
        if (!this.currentChatPartner) return;

        const responses = [
            "Thanks for the update!",
            "I'll be at the airport on time.",
            "Perfect, see you there!",
            "The item is ready for pickup.",
            "I've confirmed the booking.",
            "Everything looks good!"
        ];

        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        
        const message = {
            id: Date.now(),
            text: randomResponse,
            senderId: this.currentChatPartner.id,
            timestamp: new Date().toISOString()
        };

        this.addMessageToChat(message);
        
        // Save to localStorage
        const chatKey = `chat_${Math.min(this.currentUser.id, this.currentChatPartner.id)}_${Math.max(this.currentUser.id, this.currentChatPartner.id)}`;
        const messages = JSON.parse(localStorage.getItem(chatKey) || '[]');
        messages.push(message);
        localStorage.setItem(chatKey, JSON.stringify(messages));
    }

    // Utility methods
    getAirlineName(airlineCode) {
        const airlines = {
            'emirates': 'Emirates',
            'qatar': 'Qatar Airways',
            'etihad': 'Etihad',
            'singapore': 'Singapore Airlines'
        };
        return airlines[airlineCode] || airlineCode;
    }

    formatDateTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 90px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            z-index: 3000;
            display: flex;
            align-items: center;
            gap: 10px;
            font-weight: 500;
            animation: slideIn 0.3s ease-out;
        `;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Data persistence
    saveFlights() {
        localStorage.setItem('airshare_flights', JSON.stringify(this.flights));
    }

    loadFlights() {
        const saved = localStorage.getItem('airshare_flights');
        this.flights = saved ? JSON.parse(saved) : this.getSampleFlights();
    }

    saveBookings() {
        localStorage.setItem('airshare_bookings', JSON.stringify(this.bookings));
    }

    loadBookings() {
        const saved = localStorage.getItem('airshare_bookings');
        this.bookings = saved ? JSON.parse(saved) : [];
    }

    loadUserData() {
        this.loadFlights();
        this.loadBookings();
    }

    getSampleFlights() {
        return [
            {
                id: 1,
                airline: 'emirates',
                flightNumber: 'EK308',
                departure: 'Shanghai',
                destination: 'Dubai',
                departureDate: '2024-12-24T18:00',
                extraKg: 12,
                pricePerKg: 5,
                traveler: {
                    id: 999,
                    name: 'Sample Traveler',
                    email: 'sample@example.com',
                    role: 'traveler'
                },
                status: 'available',
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                airline: 'qatar',
                flightNumber: 'QR815',
                departure: 'New York',
                destination: 'Doha',
                departureDate: '2024-12-25T14:30',
                extraKg: 8,
                pricePerKg: 6,
                traveler: {
                    id: 998,
                    name: 'Another Traveler',
                    email: 'another@example.com',
                    role: 'traveler'
                },
                status: 'available',
                createdAt: new Date().toISOString()
            },
            {
                id: 3,
                airline: 'singapore',
                flightNumber: 'SQ321',
                departure: 'London',
                destination: 'Singapore',
                departureDate: '2024-12-26T09:15',
                extraKg: 15,
                pricePerKg: 4.5,
                traveler: {
                    id: 997,
                    name: 'Third Traveler',
                    email: 'third@example.com',
                    role: 'traveler'
                },
                status: 'available',
                createdAt: new Date().toISOString()
            }
        ];
    }
}

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .no-results {
        text-align: center;
        color: #64748b;
        font-style: italic;
        padding: 40px 20px;
    }
`;
document.head.appendChild(style);

// Add event listener for price calculation in booking modal
document.addEventListener('DOMContentLoaded', () => {
    const requestedKgInput = document.getElementById('requestedKg');
    if (requestedKgInput) {
        requestedKgInput.addEventListener('input', () => {
            if (window.app && window.app.currentFlight) {
                window.app.updatePriceDisplay();
            }
        });
    }
});

// Initialize the app
const app = new AirShareApp();
window.app = app; // Make app globally accessible

// Add some sample data on first load
if (!localStorage.getItem('airshare_flights')) {
    app.saveFlights();
}