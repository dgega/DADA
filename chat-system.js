// Real-time Chat System for AirShare
class ChatSystem {
    constructor() {
        this.chats = new Map();
        this.currentChat = null;
        this.currentUser = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSampleChats();
    }

    setupEventListeners() {
        // Chat functionality will be integrated into dashboards
    }

    loadSampleChats() {
        // Sample chat data
        this.chats.set('chat_001', {
            id: 'chat_001',
            bookingId: 'book_001',
            traveler: 'Sarah Chen',
            agent: 'John Smith',
            messages: [
                {
                    id: 1,
                    sender: 'agent',
                    senderName: 'John Smith',
                    message: 'Hi Sarah! I\'m interested in booking 8kg on your Emirates flight to Dubai. Is it still available?',
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
                    read: true
                },
                {
                    id: 2,
                    sender: 'traveler',
                    senderName: 'Sarah Chen',
                    message: 'Yes, it\'s still available! What are you planning to ship?',
                    timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000), // 1.5 hours ago
                    read: true
                },
                {
                    id: 3,
                    sender: 'agent',
                    senderName: 'John Smith',
                    message: 'I need to ship some electronics - a laptop and accessories. They\'re properly packaged and under 8kg total.',
                    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
                    read: true
                },
                {
                    id: 4,
                    sender: 'traveler',
                    senderName: 'Sarah Chen',
                    message: 'Perfect! Electronics are fine. I can pick up from your office in downtown. What\'s the address?',
                    timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
                    read: false
                }
            ],
            status: 'active'
        });

        this.chats.set('chat_002', {
            id: 'chat_002',
            bookingId: 'book_002',
            traveler: 'Maria Garcia',
            agent: 'John Smith',
            messages: [
                {
                    id: 1,
                    sender: 'agent',
                    senderName: 'John Smith',
                    message: 'Hi Maria! I\'ve confirmed the booking for your Lufthansa flight. When can I drop off the package?',
                    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
                    read: true
                },
                {
                    id: 2,
                    sender: 'traveler',
                    senderName: 'Maria Garcia',
                    message: 'Great! I can meet you tomorrow at 2 PM at the airport terminal. Is that convenient?',
                    timestamp: new Date(Date.now() - 2.5 * 60 * 60 * 1000), // 2.5 hours ago
                    read: true
                },
                {
                    id: 3,
                    sender: 'agent',
                    senderName: 'John Smith',
                    message: 'Perfect! I\'ll be there at 2 PM. I\'ll be wearing a blue jacket and carrying a small black suitcase.',
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
                    read: true
                }
            ],
            status: 'active'
        });
    }

    // Get all chats for a user
    getUserChats(userId, userType) {
        const userChats = [];
        this.chats.forEach(chat => {
            if ((userType === 'traveler' && chat.traveler.includes(userId)) ||
                (userType === 'agent' && chat.agent.includes(userId))) {
                userChats.push(chat);
            }
        });
        return userChats.sort((a, b) => {
            const lastMessageA = a.messages[a.messages.length - 1];
            const lastMessageB = b.messages[b.messages.length - 1];
            return new Date(lastMessageB.timestamp) - new Date(lastMessageA.timestamp);
        });
    }

    // Get specific chat
    getChat(chatId) {
        return this.chats.get(chatId);
    }

    // Send message
    sendMessage(chatId, sender, senderName, message) {
        const chat = this.chats.get(chatId);
        if (!chat) return false;

        const newMessage = {
            id: Date.now(),
            sender: sender,
            senderName: senderName,
            message: message,
            timestamp: new Date(),
            read: false
        };

        chat.messages.push(newMessage);
        return newMessage;
    }

    // Mark messages as read
    markAsRead(chatId, userId) {
        const chat = this.chats.get(chatId);
        if (!chat) return;

        chat.messages.forEach(message => {
            if (message.sender !== userId) {
                message.read = true;
            }
        });
    }

    // Get unread count for user
    getUnreadCount(userId, userType) {
        let unreadCount = 0;
        this.chats.forEach(chat => {
            if ((userType === 'traveler' && chat.traveler.includes(userId)) ||
                (userType === 'agent' && chat.agent.includes(userId))) {
                chat.messages.forEach(message => {
                    if (message.sender !== userId && !message.read) {
                        unreadCount++;
                    }
                });
            }
        });
        return unreadCount;
    }

    // Create new chat
    createChat(bookingId, traveler, agent) {
        const chatId = `chat_${Date.now()}`;
        const chat = {
            id: chatId,
            bookingId: bookingId,
            traveler: traveler,
            agent: agent,
            messages: [],
            status: 'active'
        };

        this.chats.set(chatId, chat);
        return chat;
    }

    // Format timestamp
    formatTimestamp(timestamp) {
        const now = new Date();
        const messageTime = new Date(timestamp);
        const diffInMinutes = Math.floor((now - messageTime) / (1000 * 60));

        if (diffInMinutes < 1) {
            return 'Just now';
        } else if (diffInMinutes < 60) {
            return `${diffInMinutes}m ago`;
        } else if (diffInMinutes < 1440) {
            const hours = Math.floor(diffInMinutes / 60);
            return `${hours}h ago`;
        } else {
            return messageTime.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    }
}

// Chat UI Component
class ChatUI {
    constructor(chatSystem) {
        this.chatSystem = chatSystem;
        this.currentChat = null;
        this.currentUser = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Event listeners will be set up when chat UI is initialized
    }

    // Show chat modal
    showChatModal(chatId, userType, userName) {
        this.currentUser = { type: userType, name: userName };
        this.currentChat = this.chatSystem.getChat(chatId);
        
        if (!this.currentChat) {
            console.error('Chat not found');
            return;
        }

        this.createChatModal();
        this.showModal();
        this.renderMessages();
        this.scrollToBottom();
    }

    // Create chat modal HTML
    createChatModal() {
        // Remove existing modal if any
        const existingModal = document.getElementById('chatModal');
        if (existingModal) {
            existingModal.remove();
        }

        const otherUser = this.currentUser.type === 'traveler' 
            ? this.currentChat.agent 
            : this.currentChat.traveler;

        const modalHTML = `
            <div id="chatModal" class="modal chat-modal">
                <div class="modal-content chat-modal-content">
                    <div class="chat-header">
                        <div class="chat-user-info">
                            <div class="user-avatar">
                                <i class="fas fa-user"></i>
                            </div>
                            <div class="user-details">
                                <h3>${otherUser}</h3>
                                <span class="chat-status">Online</span>
                            </div>
                        </div>
                        <div class="chat-actions">
                            <button class="btn btn-outline btn-sm" onclick="chatUI.closeChat()">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                    <div class="chat-messages" id="chatMessages">
                        <!-- Messages will be populated here -->
                    </div>
                    <div class="chat-input">
                        <form id="chatForm" class="chat-form">
                            <div class="input-group">
                                <input type="text" id="messageInput" placeholder="Type your message..." required>
                                <button type="submit" class="btn btn-primary">
                                    <i class="fas fa-paper-plane"></i>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        this.setupChatEventListeners();
    }

    // Setup chat event listeners
    setupChatEventListeners() {
        // Close modal
        document.querySelector('#chatModal .chat-actions button').addEventListener('click', () => {
            this.closeChat();
        });

        // Close modal when clicking outside
        document.getElementById('chatModal').addEventListener('click', (e) => {
            if (e.target.id === 'chatModal') {
                this.closeChat();
            }
        });

        // Send message
        document.getElementById('chatForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.sendMessage();
        });

        // Auto-resize textarea
        const messageInput = document.getElementById('messageInput');
        messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
    }

    // Render messages
    renderMessages() {
        const messagesContainer = document.getElementById('chatMessages');
        messagesContainer.innerHTML = '';

        this.currentChat.messages.forEach(message => {
            const messageElement = this.createMessageElement(message);
            messagesContainer.appendChild(messageElement);
        });
    }

    // Create message element
    createMessageElement(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.sender === this.currentUser.type ? 'message-sent' : 'message-received'}`;

        const isOwnMessage = message.sender === this.currentUser.type;
        const senderName = isOwnMessage ? 'You' : message.senderName;

        messageDiv.innerHTML = `
            <div class="message-content">
                <div class="message-header">
                    <span class="sender-name">${senderName}</span>
                    <span class="message-time">${this.chatSystem.formatTimestamp(message.timestamp)}</span>
                </div>
                <div class="message-text">${message.message}</div>
                ${!isOwnMessage && !message.read ? '<div class="unread-indicator"></div>' : ''}
            </div>
        `;

        return messageDiv;
    }

    // Send message
    sendMessage() {
        const messageInput = document.getElementById('messageInput');
        const message = messageInput.value.trim();

        if (!message) return;

        const newMessage = this.chatSystem.sendMessage(
            this.currentChat.id,
            this.currentUser.type,
            this.currentUser.name,
            message
        );

        if (newMessage) {
            this.renderMessages();
            this.scrollToBottom();
            messageInput.value = '';
        }
    }

    // Scroll to bottom of chat
    scrollToBottom() {
        const messagesContainer = document.getElementById('chatMessages');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Show modal
    showModal() {
        document.getElementById('chatModal').style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    // Close chat
    closeChat() {
        const modal = document.getElementById('chatModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    // Render chat list
    renderChatList(containerId, userId, userType) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const chats = this.chatSystem.getUserChats(userId, userType);
        const unreadCount = this.chatSystem.getUnreadCount(userId, userType);

        container.innerHTML = '';

        if (chats.length === 0) {
            container.innerHTML = `
                <div class="no-chats">
                    <i class="fas fa-comments"></i>
                    <p>No conversations yet</p>
                </div>
            `;
            return;
        }

        chats.forEach(chat => {
            const chatElement = this.createChatListItem(chat, userType);
            container.appendChild(chatElement);
        });
    }

    // Create chat list item
    createChatListItem(chat, userType) {
        const chatItem = document.createElement('div');
        chatItem.className = 'chat-list-item';
        
        const otherUser = userType === 'traveler' ? chat.agent : chat.traveler;
        const lastMessage = chat.messages[chat.messages.length - 1];
        const unreadCount = chat.messages.filter(m => m.sender !== userType && !m.read).length;

        chatItem.innerHTML = `
            <div class="chat-item-header">
                <div class="user-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="chat-item-info">
                    <h4>${otherUser}</h4>
                    <span class="last-message">${lastMessage ? lastMessage.message : 'No messages yet'}</span>
                </div>
                <div class="chat-item-meta">
                    <span class="message-time">${lastMessage ? this.chatSystem.formatTimestamp(lastMessage.timestamp) : ''}</span>
                    ${unreadCount > 0 ? `<span class="unread-badge">${unreadCount}</span>` : ''}
                </div>
            </div>
        `;

        chatItem.addEventListener('click', () => {
            this.showChatModal(chat.id, userType, userType === 'traveler' ? chat.traveler : chat.agent);
        });

        return chatItem;
    }
}

// Initialize chat system
window.chatSystem = new ChatSystem();
window.chatUI = new ChatUI(window.chatSystem);

// Additional CSS for chat system
const chatStyles = `
    .chat-modal {
        max-width: 800px;
        height: 600px;
    }

    .chat-modal-content {
        display: flex;
        flex-direction: column;
        height: 100%;
        padding: 0;
    }

    .chat-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        border-bottom: 1px solid #e5e7eb;
        background: #f8fafc;
    }

    .chat-user-info {
        display: flex;
        align-items: center;
        gap: 1rem;
    }

    .user-avatar {
        width: 40px;
        height: 40px;
        background: #e5e7eb;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #6b7280;
    }

    .user-details h3 {
        margin: 0;
        font-size: 1rem;
        color: #1e293b;
    }

    .chat-status {
        font-size: 0.8rem;
        color: #059669;
    }

    .chat-messages {
        flex: 1;
        padding: 1rem;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .message {
        display: flex;
        margin-bottom: 1rem;
    }

    .message-sent {
        justify-content: flex-end;
    }

    .message-received {
        justify-content: flex-start;
    }

    .message-content {
        max-width: 70%;
        padding: 0.75rem 1rem;
        border-radius: 18px;
        position: relative;
    }

    .message-sent .message-content {
        background: #2563eb;
        color: white;
        border-bottom-right-radius: 4px;
    }

    .message-received .message-content {
        background: #f1f5f9;
        color: #1e293b;
        border-bottom-left-radius: 4px;
    }

    .message-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.25rem;
    }

    .sender-name {
        font-size: 0.8rem;
        font-weight: 500;
        opacity: 0.8;
    }

    .message-time {
        font-size: 0.7rem;
        opacity: 0.7;
    }

    .message-text {
        line-height: 1.4;
    }

    .unread-indicator {
        position: absolute;
        top: -5px;
        right: -5px;
        width: 10px;
        height: 10px;
        background: #dc2626;
        border-radius: 50%;
    }

    .chat-input {
        padding: 1rem;
        border-top: 1px solid #e5e7eb;
        background: white;
    }

    .chat-form {
        display: flex;
        gap: 0.5rem;
    }

    .input-group {
        display: flex;
        flex: 1;
        gap: 0.5rem;
    }

    .input-group input {
        flex: 1;
        padding: 0.75rem;
        border: 1px solid #d1d5db;
        border-radius: 20px;
        font-size: 0.9rem;
        outline: none;
    }

    .input-group input:focus {
        border-color: #2563eb;
    }

    .input-group button {
        padding: 0.75rem 1rem;
        border-radius: 50%;
        width: 45px;
        height: 45px;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .chat-list-item {
        padding: 1rem;
        border-bottom: 1px solid #e5e7eb;
        cursor: pointer;
        transition: background 0.2s ease;
    }

    .chat-list-item:hover {
        background: #f8fafc;
    }

    .chat-item-header {
        display: flex;
        align-items: center;
        gap: 1rem;
    }

    .chat-item-info {
        flex: 1;
    }

    .chat-item-info h4 {
        margin: 0 0 0.25rem 0;
        font-size: 0.9rem;
        color: #1e293b;
    }

    .last-message {
        font-size: 0.8rem;
        color: #64748b;
        display: -webkit-box;
        -webkit-line-clamp: 1;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }

    .chat-item-meta {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 0.25rem;
    }

    .message-time {
        font-size: 0.7rem;
        color: #9ca3af;
    }

    .unread-badge {
        background: #dc2626;
        color: white;
        font-size: 0.7rem;
        padding: 0.25rem 0.5rem;
        border-radius: 10px;
        min-width: 20px;
        text-align: center;
    }

    .no-chats {
        text-align: center;
        padding: 2rem;
        color: #64748b;
    }

    .no-chats i {
        font-size: 2rem;
        margin-bottom: 1rem;
        color: #cbd5e1;
    }

    @media (max-width: 768px) {
        .chat-modal {
            max-width: 100%;
            height: 100vh;
            margin: 0;
        }

        .message-content {
            max-width: 85%;
        }

        .chat-item-header {
            gap: 0.75rem;
        }

        .user-avatar {
            width: 35px;
            height: 35px;
        }
    }
`;

// Inject chat styles
const styleSheet = document.createElement('style');
styleSheet.textContent = chatStyles;
document.head.appendChild(styleSheet);