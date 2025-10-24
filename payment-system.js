// Payment and Escrow System for AirShare
class PaymentSystem {
    constructor() {
        this.escrowAccounts = new Map();
        this.transactions = [];
        this.serviceFeeRate = 0.05; // 5% service fee
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Payment form handlers will be added by the dashboards
    }

    // Create a new escrow account for a transaction
    createEscrowAccount(bookingId, agentId, travelerId, amount) {
        const escrowAccount = {
            id: `escrow_${bookingId}`,
            bookingId: bookingId,
            agentId: agentId,
            travelerId: travelerId,
            amount: amount,
            serviceFee: amount * this.serviceFeeRate,
            travelerAmount: amount - (amount * this.serviceFeeRate),
            status: 'pending', // pending, confirmed, released, refunded
            createdAt: new Date(),
            confirmedAt: null,
            releasedAt: null
        };

        this.escrowAccounts.set(escrowAccount.id, escrowAccount);
        this.addTransaction('escrow_created', escrowAccount);
        
        return escrowAccount;
    }

    // Process payment from agent
    processPayment(escrowId, paymentMethod) {
        const escrowAccount = this.escrowAccounts.get(escrowId);
        if (!escrowAccount) {
            throw new Error('Escrow account not found');
        }

        if (escrowAccount.status !== 'pending') {
            throw new Error('Escrow account is not in pending status');
        }

        // Simulate payment processing
        const paymentResult = this.simulatePaymentProcessing(escrowAccount.amount, paymentMethod);
        
        if (paymentResult.success) {
            escrowAccount.status = 'confirmed';
            escrowAccount.confirmedAt = new Date();
            escrowAccount.paymentMethod = paymentMethod;
            escrowAccount.paymentId = paymentResult.paymentId;
            
            this.addTransaction('payment_confirmed', escrowAccount);
            return { success: true, message: 'Payment processed successfully' };
        } else {
            this.addTransaction('payment_failed', escrowAccount);
            return { success: false, message: paymentResult.error };
        }
    }

    // Release funds to traveler after successful delivery
    releaseFunds(escrowId, confirmationCode) {
        const escrowAccount = this.escrowAccounts.get(escrowId);
        if (!escrowAccount) {
            throw new Error('Escrow account not found');
        }

        if (escrowAccount.status !== 'confirmed') {
            throw new Error('Escrow account is not confirmed');
        }

        // Verify confirmation code (in real app, this would be more secure)
        if (!this.verifyDeliveryConfirmation(escrowId, confirmationCode)) {
            throw new Error('Invalid delivery confirmation');
        }

        escrowAccount.status = 'released';
        escrowAccount.releasedAt = new Date();
        
        this.addTransaction('funds_released', escrowAccount);
        
        return {
            success: true,
            message: 'Funds released successfully',
            travelerAmount: escrowAccount.travelerAmount,
            serviceFee: escrowAccount.serviceFee
        };
    }

    // Refund payment to agent
    refundPayment(escrowId, reason) {
        const escrowAccount = this.escrowAccounts.get(escrowId);
        if (!escrowAccount) {
            throw new Error('Escrow account not found');
        }

        if (escrowAccount.status === 'released') {
            throw new Error('Funds have already been released');
        }

        escrowAccount.status = 'refunded';
        escrowAccount.refundedAt = new Date();
        escrowAccount.refundReason = reason;
        
        this.addTransaction('payment_refunded', escrowAccount);
        
        return {
            success: true,
            message: 'Payment refunded successfully',
            refundAmount: escrowAccount.amount
        };
    }

    // Get escrow account details
    getEscrowAccount(escrowId) {
        return this.escrowAccounts.get(escrowId);
    }

    // Get all transactions for a user
    getUserTransactions(userId, userType) {
        return this.transactions.filter(transaction => {
            if (userType === 'agent') {
                return transaction.escrowAccount.agentId === userId;
            } else if (userType === 'traveler') {
                return transaction.escrowAccount.travelerId === userId;
            }
            return false;
        });
    }

    // Simulate payment processing
    simulatePaymentProcessing(amount, paymentMethod) {
        // Simulate network delay
        return new Promise((resolve) => {
            setTimeout(() => {
                // Simulate 95% success rate
                if (Math.random() > 0.05) {
                    resolve({
                        success: true,
                        paymentId: `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                        amount: amount
                    });
                } else {
                    resolve({
                        success: false,
                        error: 'Payment processing failed. Please try again.'
                    });
                }
            }, 1000);
        });
    }

    // Verify delivery confirmation
    verifyDeliveryConfirmation(escrowId, confirmationCode) {
        // In a real app, this would verify against a secure system
        // For now, we'll accept any 6-digit code
        return /^\d{6}$/.test(confirmationCode);
    }

    // Add transaction record
    addTransaction(type, escrowAccount, additionalData = {}) {
        const transaction = {
            id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type: type,
            escrowAccount: escrowAccount,
            timestamp: new Date(),
            ...additionalData
        };

        this.transactions.push(transaction);
        return transaction;
    }

    // Get payment methods
    getPaymentMethods() {
        return [
            { id: 'credit_card', name: 'Credit Card', icon: 'fas fa-credit-card' },
            { id: 'debit_card', name: 'Debit Card', icon: 'fas fa-credit-card' },
            { id: 'paypal', name: 'PayPal', icon: 'fab fa-paypal' },
            { id: 'bank_transfer', name: 'Bank Transfer', icon: 'fas fa-university' },
            { id: 'crypto', name: 'Cryptocurrency', icon: 'fab fa-bitcoin' }
        ];
    }

    // Calculate service fee
    calculateServiceFee(amount) {
        return amount * this.serviceFeeRate;
    }

    // Get total amount including service fee
    getTotalAmount(baseAmount) {
        return baseAmount + this.calculateServiceFee(baseAmount);
    }

    // Format currency
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    // Generate payment summary
    generatePaymentSummary(booking) {
        const baseAmount = booking.weight * booking.rate;
        const serviceFee = this.calculateServiceFee(baseAmount);
        const totalAmount = this.getTotalAmount(baseAmount);

        return {
            baseAmount: baseAmount,
            serviceFee: serviceFee,
            totalAmount: totalAmount,
            travelerAmount: baseAmount - serviceFee,
            breakdown: {
                weight: `${booking.weight}kg`,
                rate: this.formatCurrency(booking.rate),
                subtotal: this.formatCurrency(baseAmount),
                serviceFee: this.formatCurrency(serviceFee),
                total: this.formatCurrency(totalAmount)
            }
        };
    }
}

// Payment Modal Component
class PaymentModal {
    constructor(paymentSystem) {
        this.paymentSystem = paymentSystem;
        this.currentBooking = null;
        this.escrowAccount = null;
    }

    show(booking) {
        this.currentBooking = booking;
        this.createModal();
        this.showModal();
    }

    createModal() {
        // Remove existing modal if any
        const existingModal = document.getElementById('paymentModal');
        if (existingModal) {
            existingModal.remove();
        }

        const paymentSummary = this.paymentSystem.generatePaymentSummary(this.currentBooking);
        
        const modalHTML = `
            <div id="paymentModal" class="modal">
                <div class="modal-content payment-modal">
                    <div class="modal-header">
                        <h2>Complete Payment</h2>
                        <span class="close">&times;</span>
                    </div>
                    <div class="modal-body">
                        <div class="payment-summary">
                            <h3>Payment Summary</h3>
                            <div class="summary-details">
                                <div class="summary-line">
                                    <span>Flight:</span>
                                    <span>${this.currentBooking.airline} ${this.currentBooking.flightNumber}</span>
                                </div>
                                <div class="summary-line">
                                    <span>Weight:</span>
                                    <span>${paymentSummary.breakdown.weight}</span>
                                </div>
                                <div class="summary-line">
                                    <span>Rate:</span>
                                    <span>${paymentSummary.breakdown.rate}/kg</span>
                                </div>
                                <div class="summary-line subtotal">
                                    <span>Subtotal:</span>
                                    <span>${paymentSummary.breakdown.subtotal}</span>
                                </div>
                                <div class="summary-line service-fee">
                                    <span>Service Fee (5%):</span>
                                    <span>${paymentSummary.breakdown.serviceFee}</span>
                                </div>
                                <div class="summary-line total">
                                    <span>Total:</span>
                                    <span>${paymentSummary.breakdown.total}</span>
                                </div>
                            </div>
                        </div>

                        <form id="paymentForm" class="payment-form">
                            <div class="form-group">
                                <label>Payment Method</label>
                                <div class="payment-methods">
                                    ${this.paymentSystem.getPaymentMethods().map(method => `
                                        <label class="payment-method-option">
                                            <input type="radio" name="paymentMethod" value="${method.id}" required>
                                            <div class="payment-method-card">
                                                <i class="${method.icon}"></i>
                                                <span>${method.name}</span>
                                            </div>
                                        </label>
                                    `).join('')}
                                </div>
                            </div>

                            <div class="form-group">
                                <label for="cardNumber">Card Number</label>
                                <input type="text" id="cardNumber" placeholder="1234 5678 9012 3456" required>
                            </div>

                            <div class="form-row">
                                <div class="form-group">
                                    <label for="expiryDate">Expiry Date</label>
                                    <input type="text" id="expiryDate" placeholder="MM/YY" required>
                                </div>
                                <div class="form-group">
                                    <label for="cvv">CVV</label>
                                    <input type="text" id="cvv" placeholder="123" required>
                                </div>
                            </div>

                            <div class="form-group">
                                <label for="cardholderName">Cardholder Name</label>
                                <input type="text" id="cardholderName" placeholder="John Doe" required>
                            </div>

                            <div class="payment-actions">
                                <button type="button" class="btn btn-outline" onclick="paymentModal.cancel()">Cancel</button>
                                <button type="submit" class="btn btn-primary">
                                    <i class="fas fa-lock"></i>
                                    Pay ${paymentSummary.breakdown.total}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Close modal
        document.querySelector('#paymentModal .close').addEventListener('click', () => {
            this.hideModal();
        });

        // Close modal when clicking outside
        document.getElementById('paymentModal').addEventListener('click', (e) => {
            if (e.target.id === 'paymentModal') {
                this.hideModal();
            }
        });

        // Payment form submission
        document.getElementById('paymentForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.processPayment();
        });

        // Format card number input
        document.getElementById('cardNumber').addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
        });

        // Format expiry date input
        document.getElementById('expiryDate').addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').replace(/(.{2})/, '$1/');
        });

        // Format CVV input
        document.getElementById('cvv').addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }

    async processPayment() {
        const form = document.getElementById('paymentForm');
        const formData = new FormData(form);
        const paymentMethod = formData.get('paymentMethod');

        try {
            // Create escrow account
            this.escrowAccount = this.paymentSystem.createEscrowAccount(
                this.currentBooking.id,
                'agent_123', // In real app, this would be the actual agent ID
                'traveler_456', // In real app, this would be the actual traveler ID
                this.currentBooking.weight * this.currentBooking.rate
            );

            // Process payment
            const paymentResult = await this.paymentSystem.processPayment(
                this.escrowAccount.id,
                paymentMethod
            );

            if (paymentResult.success) {
                this.showSuccessMessage();
                this.hideModal();
            } else {
                this.showErrorMessage(paymentResult.message);
            }
        } catch (error) {
            this.showErrorMessage(error.message);
        }
    }

    showSuccessMessage() {
        const successHTML = `
            <div class="payment-success">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h3>Payment Successful!</h3>
                <p>Your payment has been processed and is being held in escrow.</p>
                <p>You will be notified when the traveler confirms delivery.</p>
                <div class="escrow-details">
                    <p><strong>Escrow ID:</strong> ${this.escrowAccount.id}</p>
                    <p><strong>Amount:</strong> ${this.paymentSystem.formatCurrency(this.escrowAccount.amount)}</p>
                </div>
            </div>
        `;

        document.querySelector('.modal-body').innerHTML = successHTML;
    }

    showErrorMessage(message) {
        const errorHTML = `
            <div class="payment-error">
                <div class="error-icon">
                    <i class="fas fa-exclamation-circle"></i>
                </div>
                <h3>Payment Failed</h3>
                <p>${message}</p>
                <button class="btn btn-primary" onclick="paymentModal.retry()">Try Again</button>
            </div>
        `;

        document.querySelector('.modal-body').innerHTML = errorHTML;
    }

    retry() {
        this.createModal();
    }

    cancel() {
        this.hideModal();
    }

    showModal() {
        document.getElementById('paymentModal').style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    hideModal() {
        const modal = document.getElementById('paymentModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }
}

// Initialize payment system
window.paymentSystem = new PaymentSystem();
window.paymentModal = new PaymentModal(window.paymentSystem);

// Additional CSS for payment system
const paymentStyles = `
    .payment-modal {
        max-width: 600px;
    }

    .payment-summary {
        background: #f8fafc;
        border-radius: 12px;
        padding: 1.5rem;
        margin-bottom: 2rem;
    }

    .payment-summary h3 {
        margin-bottom: 1rem;
        color: #1e293b;
    }

    .summary-details {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .summary-line {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .summary-line.subtotal {
        border-top: 1px solid #e5e7eb;
        padding-top: 0.5rem;
        margin-top: 0.5rem;
        font-weight: 500;
    }

    .summary-line.service-fee {
        color: #64748b;
        font-size: 0.9rem;
    }

    .summary-line.total {
        border-top: 2px solid #2563eb;
        padding-top: 0.5rem;
        margin-top: 0.5rem;
        font-weight: 600;
        font-size: 1.1rem;
        color: #1e293b;
    }

    .payment-methods {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        gap: 1rem;
        margin-top: 0.5rem;
    }

    .payment-method-option {
        cursor: pointer;
    }

    .payment-method-option input[type="radio"] {
        display: none;
    }

    .payment-method-card {
        border: 2px solid #e5e7eb;
        border-radius: 8px;
        padding: 1rem;
        text-align: center;
        transition: all 0.3s ease;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
    }

    .payment-method-card i {
        font-size: 1.5rem;
        color: #64748b;
    }

    .payment-method-option input[type="radio"]:checked + .payment-method-card {
        border-color: #2563eb;
        background: #f0f9ff;
    }

    .payment-method-option input[type="radio"]:checked + .payment-method-card i {
        color: #2563eb;
    }

    .payment-form {
        margin-top: 1rem;
    }

    .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
    }

    .payment-actions {
        display: flex;
        gap: 1rem;
        justify-content: flex-end;
        margin-top: 2rem;
    }

    .payment-success,
    .payment-error {
        text-align: center;
        padding: 2rem;
    }

    .success-icon,
    .error-icon {
        font-size: 4rem;
        margin-bottom: 1rem;
    }

    .success-icon {
        color: #059669;
    }

    .error-icon {
        color: #dc2626;
    }

    .escrow-details {
        background: #f8fafc;
        border-radius: 8px;
        padding: 1rem;
        margin-top: 1rem;
        text-align: left;
    }

    .escrow-details p {
        margin: 0.25rem 0;
        font-size: 0.9rem;
    }

    @media (max-width: 768px) {
        .payment-methods {
            grid-template-columns: repeat(2, 1fr);
        }

        .form-row {
            grid-template-columns: 1fr;
        }

        .payment-actions {
            flex-direction: column;
        }
    }
`;

// Inject payment styles
const styleSheet = document.createElement('style');
styleSheet.textContent = paymentStyles;
document.head.appendChild(styleSheet);