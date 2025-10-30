// --- DOM Elements ---
const inputText = document.getElementById('inputText');
const outputWrapper = document.getElementById('outputWrapper');
const outputTitle = document.getElementById('outputTitle');
const outputText = document.getElementById('outputText');
const loader = document.getElementById('loader');
const langSelect = document.getElementById('langSelect');
const statusMessage = document.getElementById('statusMessage');
const btnCopy = document.getElementById('btnCopy');

// --- Mock `chrome.ai` API for Demo ---
// Yeh simulation extension ke environment ke liye hai
// Hum `chrome.ai` ko `chrome` object par hi define kar rahe hain
if (typeof chrome.ai === 'undefined') {
    console.warn("Chrome AI API (chrome.ai) not found. Simulating for demo purposes.");

    // Yahaan `chrome.ai` ko define kar rahe hain
    chrome.ai = {
        _simulateProcessing: (result, delay = 500) => {
            return new Promise((resolve, reject) => {
                // Input text ko DOM se access kar rahe hain
                const currentInput = document.getElementById('inputText'); 
                if (!currentInput || currentInput.value.trim().toLowerCase() === "error") {
                    setTimeout(() => reject(new Error("Simulated AI Error.")), delay);
                } else {
                    setTimeout(() => resolve(result), delay);
                }
            });
        },
        createPrompt: () => Promise.resolve({
            process: (prompt) => {
                const text = document.getElementById('inputText').value.toLowerCase();
                let tone = "Neutral";
                if (text.includes("angry")) tone = "Angry";
                else if (text.includes("happy")) tone = "Friendly";
                else if (text.includes("please")) tone = "Formal";
                return chrome.ai._simulateProcessing(tone);
            }
        }),
        createSummarizer: () => Promise.resolve({
            summarize: (text) => {
                const summary = "[Simulated Summary]: The text discusses its main points clearly.";
                return chrome.ai._simulateProcessing(summary);
            }
        }),
        createProofreader: () => Promise.resolve({
            proofread: (text) => {
                let correctedText = text.trim();
                if (correctedText) {
                    correctedText = correctedText.charAt(0).toUpperCase() + correctedText.slice(1);
                    if (!['.', '!', '?'].includes(correctedText.slice(-1))) {
                        correctedText += '.';
                    }
                }
                return chrome.ai._simulateProcessing(correctedText);
            }
        }),
        createTranslator: (options) => Promise.resolve({
            translate: (text) => {
                const lang = options.targetLanguage || "es";
                const translation = `[Simulated Translation to ${lang.toUpperCase()}]:\n\n"${text}"`;
                return chrome.ai._simulateProcessing(translation);
            }
        })
    };
}

// --- Helper Functions ---
function showLoader() {
    outputWrapper.classList.remove('hidden');
    loader.classList.remove('hidden');
    outputText.classList.add('hidden');
    outputText.textContent = '';
}

function hideLoader() {
    loader.classList.add('hidden');
    outputText.classList.remove('hidden');
}

function showOutput(title, text) {
    outputWrapper.classList.remove('hidden');
    outputTitle.textContent = title + ":";
    outputText.textContent = text;
    hideLoader();
}

function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.remove('hidden');
    if (isError) {
        statusMessage.classList.add('bg-red-100', 'text-red-700', 'dark:bg-red-900', 'dark:text-red-200');
        statusMessage.classList.remove('bg-green-100', 'text-green-700', 'dark:bg-green-900', 'dark:text-green-200');
    } else {
        statusMessage.classList.add('bg-green-100', 'text-green-700', 'dark:bg-green-900', 'dark:text-green-200');
        statusMessage.classList.remove('bg-red-100', 'text-red-700', 'dark:bg-red-900', 'dark:text-red-200');
    }
    setTimeout(() => {
        statusMessage.classList.add('hidden');
    }, 3000);
}

function checkInput() {
    // `inputText` variable ko yahaan directly use kar sakte hain kyunki yeh global hai
    const text = inputText.value.trim();
    if (!text) {
        showStatus("Please enter some text first.", true);
        return false;
    }
    // Extension mein `chrome.ai` check karna zaroori hai
    if (typeof chrome.ai === 'undefined') {
        showStatus("Chrome AI API (chrome.ai) is not available.", true);
        return false;
    }
    return text;
}

// --- AI Handler Functions ---

async function handleAnalyzeTone() {
    const text = checkInput();
    if (!text) return;
    showLoader();
    try {
        const prompt = await chrome.ai.createPrompt();
        const result = await prompt.process("Analyze the emotion tone: " + text);
        showOutput("Detected Tone", result);
    } catch (e) {
        showStatus("Error: " + e.message, true);
        hideLoader();
    }
}

async function handleSummarize() {
    const text = checkInput();
    if (!text) return;
    showLoader();
    try {
        const summarizer = await chrome.ai.createSummarizer();
        const result = await summarizer.summarize(text);
        showOutput("Summary", result);
    } catch (e) {
        showStatus("Error: " + e.message, true);
        hideLoader();
    }
}

async function handleProofread() {
    const text = checkInput();
    if (!text) return;
    showLoader();
    try {
        const proofreader = await chrome.ai.createProofreader();
        const result = await proofreader.proofread(text);
        showOutput("Proofread Text", result);
    } catch (e) {
        showStatus("Error: " + e.message, true);
        hideLoader();
    }
}

async function handleTranslate() {
    const text = checkInput();
    if (!text) return;
    const targetLanguage = langSelect.value;
    showLoader();
    try {
        const translator = await chrome.ai.createTranslator({ targetLanguage: targetLanguage });
        const result = await translator.translate(text);
        showOutput(`Translation (${targetLanguage.toUpperCase()})`, result);
    } catch (e) {
        showStatus("Error: " + e.message, true);
        hideLoader();
    }
}

// --- Storage (Extension ke liye chrome.storage.local) ---
function saveLanguagePreference() {
    const lang = langSelect.value;
    // `chrome.storage` extension-specific API hai
    if (chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ mindMirrorLang: lang }, () => {
            showStatus("Language preference saved.", false);
        });
    } else {
        console.warn("chrome.storage.local is not available.");
    }
}

function loadLanguagePreference() {
    if (chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['mindMirrorLang'], (result) => {
            if (result.mindMirrorLang) {
                langSelect.value = result.mindMirrorLang;
            }
        });
    } else {
        console.warn("chrome.storage.local is not available.");
    }
}

// --- Clipboard Copy ---
function copyToClipboard() {
    const textToCopy = outputText.textContent;
    if (!textToCopy) return;
    
    // `navigator.clipboard.writeText` popup mein kaam karta hai
    navigator.clipboard.writeText(textToCopy).then(() => {
        showStatus('Copied to clipboard!', false);
    }).catch(err => {
        // Fallback for older/restricted environments
        try {
            const textarea = document.createElement('textarea');
            textarea.value = textToCopy;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            showStatus('Copied to clipboard!', false);
        } catch (e) {
            showStatus('Failed to copy.', true);
        }
    });
}

// --- Event Listeners ---
// `DOMContentLoaded` zaroori hai kyunki `popup.js` ko `<head>` mein nahi, `<body>` ke end mein load kiya hai
// Lekin phir bhi yeh best practice hai
document.addEventListener('DOMContentLoaded', () => {
    // DOM elements ko yahaan re-select kar sakte hain agar global scope mein problem ho
    // Par abhi ke liye global variables use kar rahe hain
    
    // Pehle preferences load karein
    loadLanguagePreference();

    // Ab event listeners add karein
    document.getElementById('btnAnalyzeTone').addEventListener('click', handleAnalyzeTone);
    document.getElementById('btnSummarize').addEventListener('click', handleSummarize);
    document.getElementById('btnProofread').addEventListener('click', handleProofread);
    document.getElementById('btnTranslate').addEventListener('click', handleTranslate);
    
    // Language change par save karein
    langSelect.addEventListener('change', saveLanguagePreference);
    
    // Copy button
    btnCopy.addEventListener('click', copyToClipboard);

    // Initial status check
    if (typeof chrome.ai === 'undefined' || !chrome.ai._simulateProcessing) {
         // Agar `chrome.ai` hai par woh hamara simulation nahi hai (asli hai)
         if(typeof chrome.ai !== 'undefined'){
            showStatus("Connected to Chrome's Built-in AI.", false);
         } else {
            // Agar `chrome.ai` hai hi nahi
            showStatus("Simulated AI mode.", true);
         }
    } else {
        // Agar hamara simulation chal raha hai
         showStatus("Simulated AI mode.", true);
    }
});
