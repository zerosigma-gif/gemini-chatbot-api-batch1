tailwind.config = {
    theme: {
        extend: {
            colors: {
                leaf: {
                    500: '#10b981', // Emerald 500
                    700: '#047857', // Emerald 700
                    900: '#064e3b', // Emerald 900
                },
                earth: {
                    400: '#b45309', // Amber 700ish
                    600: '#78350f', // Amber 900ish (Coklat Tanah)
                    800: '#451a03', // Darker Earth
                }
            }
        }
    }
};

// --- UI INTERACTION LOGIC ---

const chatWindow = document.getElementById('chat-window');
const chatBody = document.getElementById('chat-body');
const userInput = document.getElementById('user-input');
const themeIcon = document.getElementById('theme-icon');
let isChatDark = false;

// --- CONVERSATION STATE ---
let conversationHistory = [];

function toggleChat() {
    if (chatWindow.classList.contains('hidden')) {
        chatWindow.classList.remove('hidden');
        document.getElementById('chat-trigger').classList.add('hidden');
        setTimeout(() => userInput.focus(), 100);
    } else {
        chatWindow.classList.add('hidden');
        document.getElementById('chat-trigger').classList.remove('hidden');
    }
}

function toggleChatTheme() {
    isChatDark = !isChatDark;
    const chatBody = document.getElementById('chat-body');
    const themeIcon = document.getElementById('theme-icon');
    if (isChatDark) {
        chatBody.classList.remove('bg-stone-50');
        chatBody.classList.add('bg-stone-800');
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
    } else {
        chatBody.classList.remove('bg-stone-800');
        chatBody.classList.add('bg-stone-50');
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
    }
}

function handleKeyPress(e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
}

async function sendMessage() {
    const text = userInput.value.trim();
    if (text === "") return;

    // 1. Add user's message to the chat box
    appendMessage(text, 'user');
    
    // Add user message to conversation history
    conversationHistory.push({ role: 'user', text: text });
    
    userInput.value = '';
    scrollToBottom();

    // 2. Show a temporary "Thinking..." bot message
    const loadingId = 'loading-' + Date.now();
    showLoadingIndicator(loadingId);
    scrollToBottom();
    
    try {
        // 3. Send the user's message as a POST request to /api/chat
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ conversation: conversationHistory }),
        });

        const loadingElement = document.getElementById(loadingId);
        if (loadingElement) {
            loadingElement.remove();
        }

        if (!response.ok) {
            throw new Error("Failed to get response from server.");
        }

        const data = await response.json();

        // 4. Replace the "Thinking..." message with the AI's reply
        if (data && data.result) {
            appendMessage(data.result, 'bot');
            // Add AI response to conversation history
            conversationHistory.push({ role: 'model', text: data.result });
        } else {
            // If an error occurs or no result is received
            appendMessage("Sorry, no response received.", 'bot', true);
        }

    } catch (error) {
        console.error("Error:", error);
        const loadingElement = document.getElementById(loadingId);
        if (loadingElement) {
            loadingElement.remove();
        }
        // If an error occurs
        appendMessage(error.message || "Failed to get response from server.", 'bot', true);
    }
    
    scrollToBottom();
}

function appendMessage(text, sender, isError = false) {
    let messageHTML = '';

    if (sender === 'user') {
        // BUBBLE KANAN (USER): Coklat Tanah (bg-earth-600)
        messageHTML = `
            <div class="flex justify-end mb-4 fade-in">
                <div class="bg-earth-600 text-white p-3 rounded-2xl rounded-br-none shadow-md text-sm max-w-[85%]">
                    ${text}
                </div>
            </div>
        `;
    } else { // sender === 'bot'
        // BUBBLE KIRI (BOT): Putih Premium
        const contentClass = isError ? 'text-red-500' : 'text-stone-700';
        messageHTML = `
            <div class="flex flex-col gap-1 mb-4 fade-in">
                <div class="flex items-end gap-2">
                    <div class="w-6 h-6 rounded-full bg-leaf-100 flex-shrink-0 flex items-center justify-center text-xs text-leaf-700 font-bold">RB</div>
                    <div class="bg-white ${contentClass} p-3 rounded-2xl rounded-bl-none shadow-sm border border-gray-100 text-sm max-w-[85%]">
                        ${text}
                    </div>
                </div>
            </div>
        `;
    }

    chatBody.insertAdjacentHTML('beforeend', messageHTML);
}

function showLoadingIndicator(loadingId) {
    const loadingHTML = `
        <div id="${loadingId}" class="flex flex-col gap-1 mb-4 fade-in">
            <div class="flex items-end gap-2">
                <div class="w-6 h-6 rounded-full bg-leaf-100 flex-shrink-0 flex items-center justify-center text-xs text-leaf-700 font-bold">RB</div>
                <div class="bg-white text-stone-500 p-3 rounded-2xl rounded-bl-none shadow-sm border border-gray-100 text-xs italic">
                    Sedang mengetik...
                </div>
            </div>
        </div>
    `;
    chatBody.insertAdjacentHTML('beforeend', loadingHTML);
}

function scrollToBottom() {
    chatBody.scrollTop = chatBody.scrollHeight;
}