/* ==========================================
   NOVA AI - COMPLETE SCRIPT
========================================== */


/* ==========================================
   GEMINI API
========================================== */

// IMPORTANT:
// Apni existing API key yahan paste karo.
const API_KEY = "YOUR_API_KEY_HERE";

const API_URL =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
    API_KEY;


/* ==========================================
   ELEMENTS
========================================== */

const chat = document.getElementById("chat");
const welcome = document.getElementById("welcome");

const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

const typing = document.getElementById("typing");

const clearChatBtn = document.getElementById("clearChat");
const clearHeaderBtn = document.getElementById("clearHeader");

const themeToggle = document.getElementById("themeToggle");
const searchBtn = document.getElementById("searchBtn");

const historySearch = document.getElementById("historySearch");
const recentChats = document.getElementById("recentChats");

const quickButtons =
    document.querySelectorAll(".quick-btn");

const suggestionButtons =
    document.querySelectorAll(".suggestions button");


/* ==========================================
   CHAT HISTORY
========================================== */

let chatHistory =
    JSON.parse(localStorage.getItem("novaChatHistory")) || [];


/* ==========================================
   PAGE LOAD
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    loadTheme();

    renderRecentChats();

});


/* ==========================================
   THEME
========================================== */

function loadTheme() {

    const savedTheme =
        localStorage.getItem("novaTheme");

    if (savedTheme === "light") {

        document.body.classList.add("light-theme");

        if (themeToggle) {
            themeToggle.textContent = "☀️";
        }

    } else {

        document.body.classList.remove("light-theme");

        if (themeToggle) {
            themeToggle.textContent = "🌙";
        }

    }

}


/* ==========================================
   THEME TOGGLE
========================================== */

if (themeToggle) {

    themeToggle.addEventListener("click", () => {

        document.body.classList.toggle("light-theme");

        const isLight =
            document.body.classList.contains("light-theme");

        localStorage.setItem(
            "novaTheme",
            isLight ? "light" : "dark"
        );

        themeToggle.textContent =
            isLight ? "☀️" : "🌙";

    });

}


/* ==========================================
   SEARCH BUTTON
========================================== */

if (searchBtn) {

    searchBtn.addEventListener("click", () => {

        // Sidebar search ko focus karo
        if (historySearch) {

            historySearch.focus();

            historySearch.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        }

    });

}


/* ==========================================
   SEND MESSAGE
========================================== */

function sendMessage(message = null) {

    const text =
        message !== null
            ? message.trim()
            : userInput.value.trim();

    if (!text) return;


    // Hide welcome screen
    if (welcome) {
        welcome.style.display = "none";
    }


    // Add user message
    addMessage(text, "user");


    // Clear input
    userInput.value = "";


    // Save recent chat
    saveRecentChat(text);


    // Show typing
    showTyping();


    // Ask Gemini
    getGeminiResponse(text);

}


/* ==========================================
   SEND BUTTON
========================================== */

if (sendBtn) {

    sendBtn.addEventListener("click", () => {

        sendMessage();

    });

}


/* ==========================================
   ENTER KEY
========================================== */

if (userInput) {

    userInput.addEventListener("keydown", (event) => {

        if (event.key === "Enter") {

            event.preventDefault();

            sendMessage();

        }

    });

}


/* ==========================================
   ADD MESSAGE
========================================== */

function addMessage(text, sender) {

    const message = document.createElement("div");

    message.className =
        sender === "user"
            ? "message user-message"
            : "message";


    if (sender === "user") {

        message.innerHTML = `
            <div class="message-content">

                <div class="bubble">
                    ${escapeHTML(text)}
                </div>

                <span class="time">
                    ${getCurrentTime()}
                </span>

            </div>
        `;

    } else {

        message.innerHTML = `
            <div class="avatar">
                🤖
            </div>

            <div class="message-content">

                <div class="message-name">
                    Nova AI
                </div>

                <div class="bubble">
                    ${formatAIResponse(text)}
                </div>

                <span class="time">
                    ${getCurrentTime()}
                </span>

                <div class="message-actions">

                    <button onclick="copyMessage(this)">
                        📋 Copy
                    </button>

                </div>

            </div>
        `;

    }


    chat.appendChild(message);

    scrollToBottom();

}


/* ==========================================
   GEMINI API
========================================== */

async function getGeminiResponse(question) {

    try {

        const response =
            await fetch(API_URL, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    contents: [

                        {
                            role: "user",

                            parts: [
                                {
                                    text:
                                        `You are Nova AI, a helpful AI assistant.

Give clear, simple and useful answers.

For coding questions:
- Explain the concept
- Give examples
- Give clean code when needed

User question:
${question}`
                                }
                            ]

                        }

                    ],

                    generationConfig: {

                        temperature: 0.7,

                        maxOutputTokens: 1000

                    }

                })

            });


        const data = await response.json();


        hideTyping();


        /* ==========================================
           API ERROR
        ========================================== */

        if (!response.ok) {

            const errorMessage =
                data?.error?.message ||
                "Gemini API request failed.";

            addMessage(
                `❌ Sorry! Gemini API se connection nahi ho paya.<br><br>
                <strong>Error:</strong> ${escapeHTML(errorMessage)}`,
                "bot"
            );

            return;

        }


        /* ==========================================
           GET AI TEXT
        ========================================== */

        const aiText =
            data?.candidates?.[0]?.content?.parts?.[0]?.text;


        if (!aiText) {

            addMessage(
                "❌ Sorry! Gemini ne koi response nahi diya.",
                "bot"
            );

            return;

        }


        addMessage(aiText, "bot");


    } catch (error) {

        hideTyping();


        console.error(
            "Gemini Error:",
            error
        );


        addMessage(
            `❌ Sorry! Gemini API se connection nahi ho paya.<br><br>
            <strong>Error:</strong> ${escapeHTML(error.message)}`,
            "bot"
        );

    }

}


/* ==========================================
   TYPING SHOW
========================================== */

function showTyping() {

    if (typing) {

        typing.style.display = "flex";

        scrollToBottom();

    }

}


/* ==========================================
   TYPING HIDE
========================================== */

function hideTyping() {

    if (typing) {

        typing.style.display = "none";

    }

}


/* ==========================================
   SCROLL CHAT
========================================== */

function scrollToBottom() {

    setTimeout(() => {

        chat.scrollTop =
            chat.scrollHeight;

    }, 50);

}


/* ==========================================
   QUICK ACTIONS
========================================== */

quickButtons.forEach(button => {

    button.addEventListener("click", () => {

        const message =
            button.getAttribute("data-message");

        if (message) {

            sendMessage(message);

        }

    });

});


/* ==========================================
   SUGGESTION BUTTONS
========================================== */

suggestionButtons.forEach(button => {

    button.addEventListener("click", () => {

        const message =
            button.getAttribute("data-message");

        if (message) {

            sendMessage(message);

        }

    });

});


/* ==========================================
   CLEAR CHAT
========================================== */

function clearChat() {

    // Remove all messages
    chat.innerHTML = "";


    // Add welcome screen again
    chat.appendChild(createWelcome());


    // Clear current history
    chatHistory = [];

    localStorage.removeItem(
        "novaChatHistory"
    );


    // Refresh recent chats
    renderRecentChats();

}


/* ==========================================
   CLEAR BUTTONS
========================================== */

if (clearChatBtn) {

    clearChatBtn.addEventListener(
        "click",
        clearChat
    );

}


if (clearHeaderBtn) {

    clearHeaderBtn.addEventListener(
        "click",
        clearChat
    );

}


/* ==========================================
   CREATE WELCOME SCREEN
========================================== */

function createWelcome() {

    const div =
        document.createElement("div");

    div.className = "welcome";

    div.id = "welcome";

    div.innerHTML = `

        <div class="welcome-icon">
            ✦
        </div>

        <h1>
            How can I help you?
        </h1>

        <p>
            Ask me anything. I'm here to help you
            learn, code and create.
        </p>

        <div class="suggestions">

            <button
                data-message="What can you do?"
            >
                ✨ What can you do?
            </button>

            <button
                data-message="Explain DSA"
            >
                🧠 Explain DSA
            </button>

            <button
                data-message="Give me coding tips"
            >
                💻 Coding tips
            </button>

            <button
                data-message="Give me a project idea"
            >
                🚀 Project idea
            </button>

        </div>

    `;


    // Add click events
    div.querySelectorAll(
        ".suggestions button"
    ).forEach(button => {

        button.addEventListener(
            "click",
            () => {

                sendMessage(
                    button.dataset.message
                );

            }
        );

    });


    return div;

}


/* ==========================================
   SAVE RECENT CHAT
========================================== */

function saveRecentChat(message) {

    const newChat = {

        text: message,

        time: Date.now()

    };


    chatHistory.unshift(newChat);


    // Keep only latest 10 chats
    chatHistory =
        chatHistory.slice(0, 10);


    localStorage.setItem(
        "novaChatHistory",
        JSON.stringify(chatHistory)
    );


    renderRecentChats();

}


/* ==========================================
   RENDER RECENT CHATS
========================================== */

function renderRecentChats(
    filter = ""
) {

    if (!recentChats) return;


    recentChats.innerHTML = "";


    const filtered =
        chatHistory.filter(chat =>

            chat.text
                .toLowerCase()
                .includes(
                    filter.toLowerCase()
                )

        );


    if (filtered.length === 0) {

        recentChats.innerHTML = `

            <div class="empty-history">
                ${
                    filter
                        ? "No chats found"
                        : "No recent chats yet"
                }
            </div>

        `;

        return;

    }


    filtered.forEach(chat => {

        const item =
            document.createElement("button");

        item.className =
            "history-item";


        item.innerHTML = `

            <strong>
                ${escapeHTML(
                    shortenText(chat.text, 35)
                )}
            </strong>

            <small>
                ${formatHistoryTime(chat.time)}
            </small>

        `;


        item.addEventListener(
            "click",
            () => {

                userInput.value =
                    chat.text;

                userInput.focus();

            }
        );


        recentChats.appendChild(item);

    });

}


/* ==========================================
   SEARCH RECENT CHATS
========================================== */

if (historySearch) {

    historySearch.addEventListener(
        "input",
        () => {

            renderRecentChats(
                historySearch.value
            );

        }
    );

}


/* ==========================================
   COPY AI MESSAGE
========================================== */

function copyMessage(button) {

    const messageContent =
        button.closest(
            ".message-content"
        );


    const bubble =
        messageContent.querySelector(
            ".bubble"
        );


    if (!bubble) return;


    const text =
        bubble.innerText;


    navigator.clipboard.writeText(text)
        .then(() => {

            const oldText =
                button.innerText;

            button.innerText =
                "✅ Copied!";


            setTimeout(() => {

                button.innerText =
                    oldText;

            }, 1500);

        });

}


/* ==========================================
   CURRENT TIME
========================================== */

function getCurrentTime() {

    return new Date().toLocaleTimeString(
        [],
        {
            hour: "2-digit",
            minute: "2-digit"
        }
    );

}


/* ==========================================
   HISTORY TIME
========================================== */

function formatHistoryTime(timestamp) {

    const date =
        new Date(timestamp);

    const now =
        new Date();


    const diff =
        now - date;


    const minutes =
        Math.floor(
            diff / 60000
        );


    if (minutes < 1) {
        return "Just now";
    }


    if (minutes < 60) {
        return `${minutes} min ago`;
    }


    const hours =
        Math.floor(
            minutes / 60
        );


    if (hours < 24) {
        return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    }


    return "Yesterday";

}


/* ==========================================
   SHORTEN TEXT
========================================== */

function shortenText(
    text,
    maxLength
) {

    if (text.length <= maxLength) {
        return text;
    }


    return (
        text.substring(0, maxLength)
        + "..."
    );

}


/* ==========================================
   ESCAPE HTML
========================================== */

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}


/* ==========================================
   FORMAT AI RESPONSE
========================================== */

function formatAIResponse(text) {

    let formatted =
        escapeHTML(text);


    // Bold
    formatted =
        formatted.replace(
            /\*\*(.*?)\*\*/g,
            "<strong>$1</strong>"
        );


    // Code blocks
    formatted =
        formatted.replace(
            /```([\s\S]*?)```/g,
            "<pre><code>$1</code></pre>"
        );


    // Line breaks
    formatted =
        formatted.replace(
            /\n/g,
            "<br>"
        );


    return formatted;

}


/* ==========================================
   ATTACH BUTTON
========================================== */

const attachBtn =
    document.querySelector(
        '.tool-btn[title="Attach file"]'
    );


if (attachBtn) {

    attachBtn.addEventListener(
        "click",
        () => {

            alert(
                "📎 File attachment feature will be added soon!"
            );

        }
    );

}


/* ==========================================
   VOICE BUTTON
========================================== */

const voiceBtn =
    document.querySelector(
        '.tool-btn[title="Voice input"]'
    );


if (voiceBtn) {

    voiceBtn.addEventListener(
        "click",
        () => {

            if (
                !("webkitSpeechRecognition" in window)
                &&
                !("SpeechRecognition" in window)
            ) {

                alert(
                    "🎤 Voice input is not supported in this browser."
                );

                return;

            }


            const SpeechRecognition =
                window.SpeechRecognition ||
                window.webkitSpeechRecognition;


            const recognition =
                new SpeechRecognition();


            recognition.lang =
                "en-IN";


            recognition.start();


            recognition.onresult =
                (event) => {

                    userInput.value =
                        event.results[0][0].transcript;

                    userInput.focus();

                };

        }
    );

}


/* ==========================================
   INITIAL FOCUS
========================================== */

if (userInput) {

    userInput.focus();

}