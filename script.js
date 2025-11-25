const selectedToken = localStorage.getItem('selectedClientToken') || 'token_client1_secret_key_12345';

(function () {
    if (typeof document === 'undefined') return;
    if (window.__globalSettingsInjected) return; // prevent double-injection
    window.__globalSettingsInjected = true;

    function createEl(tag, attrs, children) {
        var el = document.createElement(tag);
        if (attrs) {
            Object.keys(attrs).forEach(function (k) {
                if (k === 'style') {
                    Object.assign(el.style, attrs[k]);
                } else if (k === 'class') {
                    el.className = attrs[k];
                } else {
                    el.setAttribute(k, attrs[k]);
                }
            });
        }
        if (children && children.length) {
            children.forEach(function (c) { if (c) el.appendChild(c); });
        }
        return el;
    }

    function showToast(message) {
        try {
            var n = createEl('div', {
                style: {
                    position: 'fixed', top: '20px', right: '20px',
                    padding: '10px 14px', borderRadius: '8px', color: '#fff',
                    background: '#007bff', zIndex: 10000, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    transform: 'translateX(100%)', transition: 'transform 0.3s ease'
                }
            });
            n.textContent = message;
            document.body.appendChild(n);
            setTimeout(function () { n.style.transform = 'translateX(0)'; }, 50);
            setTimeout(function () {
                n.style.transform = 'translateX(100%)';
                setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 300);
            }, 2500);
        } catch (_) {}
    }

    function injectGlobalSettings() {
        if (!document.body) return;
        if (document.getElementById('global-settings-container')) return;

        // Persisted selection
        var savedKey = selectedToken || 'token_client1_secret_key_12345';
        var savedLabel = localStorage.getItem('selectedClientLabel') || 'Folder 1';
        window.CLIENT_TOKEN = savedKey;
        window.CLIENT_TOKEN_LABEL = savedLabel;

        // Ensure a global fetch interceptor is registered once
        if (!window.__authHeaderInterceptorInstalled) {
            (function () {
                const originalFetch = window.fetch;
                window.fetch = function (input, init) {
                    init = init || {};
                    const headers = new Headers(init.headers || {});
                    const token = (window.CLIENT_TOKEN || selectedToken || 'token_client1_secret_key_12345');
                    if (token && !headers.has('Authorization')) {
                        headers.set('Authorization', 'Bearer ' + token);
                    }
                    init.headers = headers;
                    return originalFetch(input, init);
                };
                // Optional: axios support if present
                if (window.axios && window.axios.interceptors && window.axios.interceptors.request) {
                    window.axios.interceptors.request.use(function (config) {
                        const token = (window.CLIENT_TOKEN || selectedToken || 'token_client1_secret_key_12345');
                        config.headers = config.headers || {};
                        if (token && !config.headers.Authorization) {
                            config.headers.Authorization = 'Bearer ' + token;
                        }
                        return config;
                    });
                }
                window.__authHeaderInterceptorInstalled = true;
            })();
        }

        var container = createEl('div', {
            id: 'global-settings-container',
            style: {
                position: 'fixed', top: '16px', right: '16px', zIndex: 9999
            }
        });

        var btn = createEl('button', {
            id: 'global-settings-btn',
            title: 'Settings',
            style: {
                background: '#f8f9fa', border: '1px solid #dee2e6', borderRadius: '8px', padding: '10px',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: '42px', height: '42px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }
        });
        btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#495057" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>';

        var dropdown = createEl('div', {
            id: 'global-settings-dropdown',
            style: {
                display: 'none', position: 'absolute', top: '52px', right: 0, background: '#fff',
                border: '1px solid #dee2e6', borderRadius: '8px', boxShadow: '0 6px 16px rgba(0,0,0,0.12)',
                minWidth: '220px'
            }
        });

        var header = createEl('div', { style: { padding: '12px', borderBottom: '1px solid #e9ecef' } }, [
            (function(){ var h = createEl('div', { style: { fontWeight: '600', color: '#495057', fontSize: '14px' } }); h.textContent = 'Select Folder'; return h; })(),
            (function(){ var p = createEl('div', { style: { color: '#6c757d', fontSize: '12px', marginTop: '2px' } }); p.textContent = 'Token will be saved for all pages'; return p; })()
        ]);

        function makeOption(id, label, token) {
            var row = createEl('label', { for: id, style: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', cursor: 'pointer' } });
            var radio = createEl('input', { type: 'radio', name: 'global-folder', id: id, value: token, style: { margin: 0 } });
            if (token === savedKey) radio.checked = true;
            var info = createEl('div', null, []);
            var name = createEl('div', { style: { fontWeight: '500', color: '#343a40', fontSize: '14px' } });
            name.textContent = label;
            var sub = createEl('div', { style: { color: '#6c757d', fontSize: '12px' } });
            sub.textContent = token;
            info.appendChild(name);
            info.appendChild(sub);
            row.appendChild(radio);
            row.appendChild(info);

            radio.addEventListener('change', function (e) {
                if (!e.target.checked) return;
                localStorage.setItem('selectedClientToken', token);
                localStorage.setItem('selectedClientLabel', label);
                window.CLIENT_TOKEN = token;
                window.CLIENT_TOKEN_LABEL = label;
                showToast('Folder selected: ' + label);
                setTimeout(function(){ dropdown.style.display = 'none'; }, 150);
            });
            return row;
        }

        var list = createEl('div', { style: { padding: '4px 0' } }, [
            makeOption('global-folder-1', 'Folder 1', 'token_client1_secret_key_12345'),
            makeOption('global-folder-2', 'Folder 2', 'token_client2_secret_key_67890')
        ]);

        dropdown.appendChild(header);
        dropdown.appendChild(list);

        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
        });
        document.addEventListener('click', function (e) {
            if (!container.contains(e.target)) dropdown.style.display = 'none';
        });

        container.appendChild(btn);
        container.appendChild(dropdown);
        document.body.appendChild(container);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectGlobalSettings);
    } else {
        injectGlobalSettings();
    }
})();



// Function to select image from gallery and place it in first input box
function selectImageFromGallery(imageSrc, imageTitle) {
    // Get the first image input and preview elements
    const firstImageInput = document.getElementById('apply-image-input-1');
    const firstImagePreview = document.getElementById('apply-image-preview-1');
    const firstPreviewImg = document.getElementById('apply-preview-img-1');
    const firstDropZone = document.getElementById('apply-drop-zone-1');
    
    if (firstImageInput && firstImagePreview && firstPreviewImg && firstDropZone) {
        // Create a fake file object for the selected image
        fetch(imageSrc)
            .then(response => response.blob())
            .then(blob => {
                // Create a File object from the blob
                const fileName = imageTitle.replace(/\s+/g, '_').toLowerCase() + '.jpg';
                const file = new File([blob], fileName, { type: 'image/jpeg' });
                
                // Set the file to the input
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(file);
                firstImageInput.files = dataTransfer.files;
                
                // Show the preview
                firstPreviewImg.src = imageSrc;
                firstPreviewImg.alt = imageTitle;
                firstImagePreview.style.display = 'block';
                firstDropZone.style.display = 'none';
                
                // Show success message
                showNotification(`Image "${imageTitle}" has been selected for the first input box!`, 'success');
            })
            .catch(error => {
                console.error('Error loading image:', error);
                showNotification('Error loading selected image', 'error');
            });
    }
}

// Function to show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        max-width: 300px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        transform: translateX(100%);
        transition: transform 0.3s ease;
        pointer-events: none;
        user-select: none;
    `;
    
    // Set background color based on type
    switch(type) {
        case 'success':
            notification.style.backgroundColor = '#28a745';
            break;
        case 'error':
            notification.style.backgroundColor = '#dc3545';
            break;
        default:
            notification.style.backgroundColor = '#007bff';
    }
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}
const COMMON_JEWELRY_TERMS = [
    'diamond', 'gold', 'silver', 'platinum', 'pearl', 'emerald', 'ruby', 'sapphire',
    'necklace', 'bracelet', 'earrings', 'ring', 'pendant', 'chain', 'brooch', 'anklet',
    'vintage', 'antique', 'modern', 'classic', 'elegant', 'luxury', 'designer',
    'engagement', 'wedding', 'anniversary', 'birthday', 'gift', 'jewelry', 'jewellery',
    'white', 'yellow', 'rose', 'black', 'blue', 'green', 'red', 'pink', 'purple',
    'round', 'oval', 'square', 'heart', 'pear', 'marquise', 'emerald', 'princess',
    'carat', 'karat', 'stone', 'gemstone', 'crystal', 'cubic', 'zirconia', 'rhinestone',
    'chain', 'link', 'rope', 'box', 'snake', 'curb', 'figaro', 'tennis', 'choker'
];

function levenshteinDistance(a, b) {
    const matrix = Array(b.length + 1).fill(null).map(() => Array(a.length + 1).fill(null));
    for (let i = 0; i <= a.length; i += 1) { matrix[0][i] = i; }
    for (let j = 0; j <= b.length; j += 1) { matrix[j][0] = j; }
    for (let j = 1; j <= b.length; j += 1) {
        for (let i = 1; i <= a.length; i += 1) {
            const indicator = a[i - 1] === b[j - 1] ? 0 : 1;
            matrix[j][i] = Math.min(
                matrix[j][i - 1] + 1,
                matrix[j - 1][i] + 1,
                matrix[j - 1][i - 1] + indicator,
            );
        }
    }
    return matrix[b.length][a.length];
}

function findSpellingSuggestions(word, maxSuggestions = 3) {
    return COMMON_JEWELRY_TERMS
        .map(term => ({ term, distance: levenshteinDistance(word.toLowerCase(), term) }))
        .filter(item => item.distance > 0 && item.distance <= 2)
        .sort((a, b) => a.distance - b.distance)
        .slice(0, maxSuggestions)
        .map(item => item.term);
}

function checkSpelling(text) {
    const words = text.toLowerCase().match(/\b[a-z]+\b/g) || [];
    const corrections = new Map();
    const uniqueWords = [...new Set(words)];
    for (const word of uniqueWords) {
        if (word.length > 2 && !COMMON_JEWELRY_TERMS.includes(word)) {
            const suggestions = findSpellingSuggestions(word);
            if (suggestions.length > 0) {
                corrections.set(word, suggestions);
            }
        }
    }
    return corrections;
}

function generateSentenceCorrection(text, corrections) {
    let correctedText = text;
    for (const [misspelled, suggestions] of corrections) {
        if (suggestions.length > 0) {
            const regex = new RegExp(`\\b${misspelled}\\b`, 'gi');
            correctedText = correctedText.replace(regex, suggestions[0]);
        }
    }
    return correctedText;
}

document.addEventListener('DOMContentLoaded', () => {
    // Get all elements that might exist on the page
    const imageInput = document.getElementById('image-input');
    const textQuery = document.getElementById('text-query');
    const hybridTextQuery = document.getElementById('hybrid-text-query');
    const quantitySlider = document.getElementById('quantity-slider');
    const quantityValue = document.getElementById('quantity-value');
    const accuracySlider = document.getElementById('accuracy-slider');
    const accuracyValue = document.getElementById('accuracy-value');
    const textSearchButton = document.getElementById('text-search-button');
    const imageSearchButton = document.getElementById('image-search-button');
    const fixedSearchButton = document.getElementById('fixed-search-button');
    const copyNavigateButton = document.getElementById('copy-navigate-button');
    const resultsContainer = document.getElementById('results-container');
    const fileNameSpan = document.getElementById('file-name');
    const dropZone = document.getElementById('drop-zone');
    const actionButtonsContainer = document.querySelector('.action-buttons-container');
    const currentQueryDiv = document.getElementById('current-query');
    const queryTextSpan = document.getElementById('query-text');
    const accuracySliderContainer = document.getElementById('accuracy-slider-container');

    // Spell check elements
    const spellCheckBtn = document.getElementById('spell-check-btn');
    const spellSuggestions = document.getElementById('spell-suggestions');
    const hybridSpellCheckBtn = document.getElementById('hybrid-spell-check-btn');
    const hybridSpellSuggestions = document.getElementById('hybrid-spell-suggestions');

    // Tab elements
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    // Image preview elements
    const dropZonePrompt = document.getElementById('drop-zone-prompt');
    const imagePreviewContainer = document.getElementById('image-preview-container');
    const imagePreview = document.getElementById('image-preview');
    const editImageBtn = document.getElementById('edit-image');
    const removeImageBtn = document.getElementById('remove-image');
    const previewFilename = document.getElementById('preview-filename');
    const previewSize = document.getElementById('preview-size');

    // Undo and Redo functionality elements
    const undoImageBtn = document.getElementById('undo-image');
    const redoImageBtn = document.getElementById('redo-image');
    const imageHistoryInfo = document.getElementById('image-history-info');
    const historyText = document.getElementById('history-text');

    // Image editor elements
    const editorModal = document.getElementById('image-editor-modal');
    const editorCanvas = document.getElementById('editor-canvas');
    const editorCloseBtn = document.getElementById('editor-close-btn');
    const editorCancelBtn = document.getElementById('editor-cancel-btn');
    const editorApplyBtn = document.getElementById('editor-apply-btn');
    const brightnessSlider = document.getElementById('brightness-slider');
    const brightnessValue = document.getElementById('brightness-value');
    const contrastSlider = document.getElementById('contrast-slider');
    const contrastValue = document.getElementById('contrast-value');

    // Modal elements
    const modal = document.getElementById('image-modal');
    const modalImage = document.getElementById('modal-image');
    const modalInfo = document.getElementById('modal-info');
    const modalTitle = document.getElementById('modal-title');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalCloseButton = document.getElementById('modal-close-button');
    const prevBtn = document.getElementById('prev-button');
    const nextBtn = document.getElementById('next-button');
    const modalResultsSection = document.getElementById('modal-results-section');
    const modalResultsContainer = document.getElementById('modal-results-container');
    const modalResultsCount = document.getElementById('modal-results-count');

    // Search Results Modal elements
    const searchResultsModal = document.getElementById('search-results-modal');
    const searchResultsCloseBtn = document.getElementById('search-results-close-btn');
    const searchResultsCloseButton = document.getElementById('search-results-close-button');
    const searchResultsGridContainer = document.getElementById('search-results-grid-container');

    // State variables
    let currentSearchMode = 'image';
    let currentResults = [];
    let currentImageIndex = 0;
    let modalSearchResults = [];
    let selectedModalResultIndex = 0;
    let searchSettings = {
        image: { quantity: 10, accuracy: 70 },
        text: { quantity: 10, accuracy: 50 },
        hybrid: { quantity: 10, accuracy: 10 },
        keyword: { quantity: 10, accuracy: 70 },
        'ai-jewelry': { quantity: 10, accuracy: 70 }
    };
    let imageHistory = [];
    let currentHistoryIndex = -1;
    let currentEditedBlob = null;
    let editorCtx = editorCanvas ? editorCanvas.getContext('2d') : null;
    let cropBox = { x: 50, y: 50, width: 200, height: 200 };
    let isDragging = false, isResizing = false, resizeHandle = null, lastMousePos = { x: 0, y: 0 }, dragOffset = { x: 0, y: 0 };
    const HANDLE_SIZE = 8, MIN_CROP_SIZE = 30;

    // --- Reusable Spell Check Logic ---
    function displaySpellingSuggestions(corrections, textInputElement, suggestionsElement) {
        const originalText = textInputElement.value;
        const correctedSentence = generateSentenceCorrection(originalText, corrections);

        suggestionsElement.innerHTML = '';

        if (correctedSentence !== originalText) {
            const sectionTitle = document.createElement('div');
            sectionTitle.innerHTML = '<strong>Did you mean:</strong>';

            const wholeSentenceBtn = document.createElement('div');
            wholeSentenceBtn.className = 'suggestion-item whole-sentence';
            wholeSentenceBtn.textContent = correctedSentence;
            wholeSentenceBtn.title = 'Click to replace the entire text';
            wholeSentenceBtn.onclick = () => {
                textInputElement.value = correctedSentence;
                suggestionsElement.classList.remove('show');
                textInputElement.focus();
            };

            suggestionsElement.append(sectionTitle, wholeSentenceBtn);
        }

        suggestionsElement.classList.add('show');
    }

    async function handleSpellCheck(textInputElement, suggestionsElement, buttonElement) {
        const text = textInputElement.value.trim();
        if (!text) return;

        buttonElement.classList.add('processing');
        buttonElement.disabled = true;

        await new Promise(resolve => setTimeout(resolve, 300)); // Simulate delay

        const corrections = checkSpelling(text);

        if (corrections.size === 0) {
            suggestionsElement.innerHTML = '<span style="color: #28a745;">✓ No spelling errors found!</span>';
            suggestionsElement.classList.add('show');
            setTimeout(() => suggestionsElement.classList.remove('show'), 3000);
        } else {
            displaySpellingSuggestions(corrections, textInputElement, suggestionsElement);
        }

        buttonElement.classList.remove('processing');
        buttonElement.disabled = false;
    }

    if(spellCheckBtn) spellCheckBtn.addEventListener('click', () => handleSpellCheck(textQuery, spellSuggestions, spellCheckBtn));
    if(hybridSpellCheckBtn) hybridSpellCheckBtn.addEventListener('click', () => handleSpellCheck(hybridTextQuery, hybridSpellSuggestions, hybridSpellCheckBtn));

    if(textQuery) textQuery.addEventListener('input', () => spellSuggestions.classList.remove('show'));
    if(hybridTextQuery) hybridTextQuery.addEventListener('input', () => hybridSpellSuggestions.classList.remove('show'));

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.text-search-container')) {
            if(spellSuggestions) spellSuggestions.classList.remove('show');
            if(hybridSpellSuggestions) hybridSpellSuggestions.classList.remove('show');
        }
    });

    // --- Core Application Logic ---

    function addToImageHistory(imageData, description, filename = null) {
        if (currentHistoryIndex < imageHistory.length - 1) {
            imageHistory = imageHistory.slice(0, currentHistoryIndex + 1);
        }
        const historyEntry = { imageData, description, filename, timestamp: new Date() };
        imageHistory.push(historyEntry);
        currentHistoryIndex++;
        updateHistoryUI();
    }

    function undoImageHistory() {
        if (currentHistoryIndex > 0) {
            currentHistoryIndex--;
            const historyEntry = imageHistory[currentHistoryIndex];
            if (historyEntry.imageData instanceof Blob) {
                imagePreview.src = URL.createObjectURL(historyEntry.imageData);
                currentEditedBlob = historyEntry.imageData;
            } else if (typeof historyEntry.imageData === 'string') {
                imagePreview.src = historyEntry.imageData;
                currentEditedBlob = null;
            }
            if (historyEntry.filename) previewFilename.textContent = historyEntry.filename;
            updateHistoryUI();
        }
    }

    function redoImageHistory() {
        if (currentHistoryIndex < imageHistory.length - 1) {
            currentHistoryIndex++;
            const historyEntry = imageHistory[currentHistoryIndex];
            if (historyEntry.imageData instanceof Blob) {
                imagePreview.src = URL.createObjectURL(historyEntry.imageData);
                currentEditedBlob = historyEntry.imageData;
            } else if (typeof historyEntry.imageData === 'string') {
                imagePreview.src = historyEntry.imageData;
                currentEditedBlob = null;
            }
            if (historyEntry.filename) previewFilename.textContent = historyEntry.filename;
            updateHistoryUI();
        }
    }

    function updateHistoryUI() {
        if(!undoImageBtn || !redoImageBtn || !imageHistoryInfo) return;
        undoImageBtn.disabled = currentHistoryIndex <= 0;
        redoImageBtn.disabled = currentHistoryIndex >= imageHistory.length - 1;
        if (imageHistory.length > 0) {
            let text = `Version ${currentHistoryIndex + 1} of ${imageHistory.length}`;
            if (currentHistoryIndex > 0) {
                text += ` (${imageHistory[currentHistoryIndex].description})`;
            }
            historyText.textContent = text;
            imageHistoryInfo.style.display = 'block';
        } else {
            imageHistoryInfo.style.display = 'none';
        }
    }

    function clearImageHistory() {
        imageHistory = [];
        currentHistoryIndex = -1;
        updateHistoryUI();
    }

    tabButtons.forEach(button => {
        if (button.tagName === 'BUTTON') { // Only add listeners to buttons for same-page tabs
            button.addEventListener('click', () => {
                const targetTab = button.dataset.tab;
                switchTab(targetTab);
            });
        }
    });

    function switchTab(tabName) {
        // This function now only works on index.html for the first 3 tabs
        if (!document.getElementById('image-tab')) return;

        tabButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tabName));
        tabContents.forEach(content => content.classList.toggle('active', content.id === `${tabName}-tab`));

        currentSearchMode = tabName;
        updateSlidersForMode(tabName);

        const imageTab = document.getElementById('image-tab');
        const hybridTab = document.getElementById('hybrid-tab');

        if (tabName === 'image') {
            imageTab.appendChild(actionButtonsContainer);
            imageTab.appendChild(dropZone);
        } else if (tabName === 'hybrid') {
            hybridTab.querySelector('.text-search-container').after(actionButtonsContainer, dropZone);
        }

        if (tabName === 'text') {
            textSearchButton.style.display = 'block';
            imageSearchButton.style.display = 'none';
        } else if (tabName === 'hybrid') {
            textSearchButton.style.display = 'none';
            imageSearchButton.style.display = 'block';
            imageSearchButton.textContent = 'Run Hybrid Search';
        } else {
            textSearchButton.style.display = 'none';
            imageSearchButton.style.display = 'block';
            imageSearchButton.textContent = 'Search Similar Images';
        }

        accuracySliderContainer.style.display = (tabName === 'hybrid') ? 'none' : 'block';

        resultsContainer.innerHTML = '';
        currentQueryDiv.style.display = 'none';
        if(spellSuggestions) spellSuggestions.classList.remove('show');
        if(hybridSpellSuggestions) hybridSpellSuggestions.classList.remove('show');
    }
    
    // On page load, check for a tab hash in the URL (for index.html)
    if (window.location.hash && document.getElementById('image-tab')) {
        const tabName = window.location.hash.substring(1);
        if (document.querySelector(`.tab-button[data-tab="${tabName}"]`)) {
             switchTab(tabName);
        }
    }

    function updateSlidersForMode(mode) {
        const settings = searchSettings[mode];
        if (settings && quantitySlider && quantityValue && accuracySlider && accuracyValue) {
            quantitySlider.value = settings.quantity;
            quantityValue.textContent = settings.quantity;
            accuracySlider.value = settings.accuracy;
            accuracyValue.textContent = `${settings.accuracy}%`;
        }
    }

    document.querySelectorAll('[data-example]').forEach(example => {
        example.addEventListener('click', () => {
            if(textQuery) textQuery.value = example.dataset.example;
            if(textQuery) textQuery.focus();
        });
    });

    if(imageInput) imageInput.addEventListener('change', () => handleFiles(imageInput.files));
    if(dropZone) dropZone.addEventListener('click', (e) => {
        if (!e.target.closest('.preview-controls') && !e.target.closest('.image-preview-container')) {
            imageInput.click();
        }
    });
    if(dropZone) dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    if(dropZone) dropZone.addEventListener('dragleave', () => { dropZone.classList.remove('drag-over'); });
    if(dropZone) dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        handleFiles(e.dataTransfer.files);
    });

    function handleFiles(files) {
        if (files.length > 0) {
            const file = files[0];
            imageInput.files = files;
            fileNameSpan.textContent = file.name;
            showImagePreview(file);
        } else {
            fileNameSpan.textContent = 'No file chosen';
            hideImagePreview();
        }
    }

    function showImagePreview(file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            imagePreview.src = e.target.result;
            previewFilename.textContent = file.name;
            previewSize.textContent = formatFileSize(file.size);
            dropZonePrompt.style.display = 'none';
            imagePreviewContainer.style.display = 'block';
            clearImageHistory();
            addToImageHistory(e.target.result, 'Original Image', file.name);
            imagePreview.onclick = (ev) => { ev.stopPropagation(); openModal(null, true); };
        };
        reader.readAsDataURL(file);
    }

    function hideImagePreview() {
        dropZonePrompt.style.display = 'block';
        imagePreviewContainer.style.display = 'none';
        imagePreview.src = '';
        imagePreview.onclick = null;
        currentEditedBlob = null;
        clearImageHistory();
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    document.querySelectorAll('.action-button').forEach(button => {
        button.addEventListener('click', async () => {
            const endpoint = button.dataset.endpoint;
            let fileToSend;

            const aiJewelryTab = document.getElementById('ai-jewelry-tab');
            const isAiJewelryTab = aiJewelryTab && aiJewelryTab.classList.contains('active');
            const aiImageInput = document.getElementById('ai-image-input');
            const aiPreviewImg = document.getElementById('ai-preview-img');
            const aiImagePreview = document.getElementById('ai-image-preview');

            if (currentEditedBlob) fileToSend = currentEditedBlob;
            else if (isAiJewelryTab && aiImageInput && aiImageInput.files[0]) fileToSend = aiImageInput.files[0];
            else if (imageInput && imageInput.files[0]) fileToSend = imageInput.files[0];
            else { alert('Please select an image first.'); return; }

            button.classList.add('processing');
            const originalText = button.textContent;
            button.textContent = 'Processing';

            try {
                const formData = new FormData();
                formData.append('file', fileToSend);
                const response = await fetch(`${window.window.API_BASE_URL}${endpoint}`, { method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${selectedToken}`
                    },
                    body: formData });
                if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

                // Check if response is JSON (new API format) or blob (old format)
                const contentType = response.headers.get('content-type');
                let imageBlob;

                if (contentType && contentType.includes('application/json')) {
                    // New API format - JSON response with image_url
                    const jsonResponse = await response.json();
                    console.log('API Response:', jsonResponse);
                    
                    if (jsonResponse.status === 'success' && jsonResponse.image_url) {
                        // Construct full image URL
                        const imageUrl = `${window.API_BASE_URL}/${jsonResponse.image_url}`;
                        console.log('Fetching image from:', imageUrl);
                        
                        // Fetch the actual image
                        const imageResponse = await fetch(imageUrl, { headers: { 'Authorization': `Bearer ${selectedToken}` } });
                        if (!imageResponse.ok) throw new Error(`Failed to fetch image: ${imageResponse.status}`);
                        imageBlob = await imageResponse.blob();
                    } else {
                        throw new Error(jsonResponse.message || 'Invalid API response format');
                    }
                } else {
                    // Old API format - direct blob response
                    imageBlob = await response.blob();
                }

                if (isAiJewelryTab) {
                    aiPreviewImg.src = URL.createObjectURL(imageBlob);
                    aiImagePreview.style.display = 'block';
                } else if (imagePreview) {
                    imagePreview.src = URL.createObjectURL(imageBlob);
                }
                currentEditedBlob = imageBlob;
                let processType = endpoint.replace('/', '').toUpperCase();
                if (processType === 'BGREMOVER') processType = 'BG Remover';
                addToImageHistory(imageBlob, `${processType} Processed`, `${processType.toLowerCase()}_processed.jpg`);
                if(resultsContainer) resultsContainer.innerHTML = '';
                if(currentQueryDiv) currentQueryDiv.style.display = 'none';
            } catch (error) {
                console.error('Action Error:', error);
                alert('An error occurred during image processing.');
            } finally {
                button.classList.remove('processing');
                button.textContent = originalText;
            }
        });
    });

    if(imageSearchButton) imageSearchButton.addEventListener('click', async () => {
        let fileToSend;
        if (currentEditedBlob) fileToSend = currentEditedBlob;
        else if (imageInput.files[0]) fileToSend = imageInput.files[0];
        else { alert('Please select an image first.'); return; }
        
        const activeTabButton = document.querySelector('.tab-button.active');
        const currentMode = activeTabButton ? activeTabButton.dataset.tab : 'image';

        if (currentMode === 'hybrid') {
            const textQueryValue = hybridTextQuery.value.trim();
            if (!textQueryValue) {
                alert('Please enter a text description for hybrid search.');
                return;
            }
            imageSearchButton.disabled = true;
            imageSearchButton.textContent = 'Running Hybrid Search...';
            try {
                const formData = new FormData();
                formData.append('file', fileToSend);
                formData.append('query', textQueryValue);
                formData.append('top_k', searchSettings.hybrid.quantity);
                formData.append('min_percent', searchSettings.hybrid.accuracy);
                const response = await fetch(`${window.window.API_BASE_URL}/search/hybrid`, { method: 'POST', body: formData, headers: { 'Authorization': `Bearer ${selectedToken}` } });
                if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
                const data = await response.json();
                displayHybridSearchResults(data, textQueryValue);
            } catch (error) {
                console.error('Hybrid Search Error:', error);
                resultsContainer.innerHTML = '<p>An error occurred during the hybrid search.</p>';
            } finally {
                imageSearchButton.disabled = false;
                imageSearchButton.textContent = 'Run Hybrid Search';
            }
        } else {
            imageSearchButton.disabled = true;
            imageSearchButton.textContent = 'Searching...';
            try {
                const formData = new FormData();
                formData.append('file', fileToSend);
                const { quantity, accuracy } = searchSettings.image;
                const url = `${window.API_BASE_URL}/search/image?top_k=${quantity}&min_percent=${accuracy}`;
                const response = await fetch(url, { method: 'POST', body: formData, headers: { 'Authorization': `Bearer ${selectedToken}` } });
                if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
                const data = await response.json();
                displaySearchResults(data);
            } catch (error) {
                console.error('Search Error:', error);
                resultsContainer.innerHTML = '<p>An error occurred during the search.</p>';
            } finally {
                imageSearchButton.disabled = false;
                imageSearchButton.textContent = 'Search Similar Images';
            }
        }
    });


    function displayModalResults(data) {
        modalResultsContainer.innerHTML = '';

        if (data && data.length > 1) {
            const trimmedData = data.slice(1, 22);
            modalResultsCount.textContent = `${trimmedData.length} results found`;
            trimmedData.forEach((hit, index) => {
                const resultItem = document.createElement('div');
                resultItem.className = 'modal-result-item';
                if (index === 0) resultItem.classList.add('selected');

                const img = document.createElement('img');
                const imageName = hit.image_path.split(/[\\/]/).pop();
                img.src = `${window.API_BASE_URL}/${hit.image_path}`;
                img.alt = hit.title || 'Jewelry image';
                img.className = 'modal-result-thumbnail';
                img.onerror = function () { this.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjZjhmOWZhIi8+CjxwYXRoIGQ9Im0xNSAxNSAzMCAzMG0wLTMwLTMwIDMwIiBzdHJva2U9IiM2Yzc1N2QiIHN0cm9rZS13aWR0aD0iMiIvPgo8L3N2Zz4K'; };

                const details = document.createElement('div');
                details.className = 'modal-result-details';
                details.innerHTML = `<p class="modal-result-rank">Rank #${hit.rank - 1}</p><p class="modal-result-score">Match: ${hit.match_percent.toFixed(1)}%</p>${hit.sku ? `<p class="modal-result-sku">SKU: ${hit.sku}</p>` : ''}${hit.title && hit.title !== hit.sku ? `<p class="modal-result-sku">${hit.title}</p>` : ''}<p class="modal-result-hint" style="font-size: 0.8rem; color: #6c757d; margin-top: 0.5rem;">Double-click to select as current image</p>`;
                
                resultItem.append(img, details);
                resultItem.addEventListener('click', () => {
                    document.querySelectorAll('.modal-result-item').forEach(item => item.classList.remove('selected'));
                    resultItem.classList.add('selected');
                    selectedModalResultIndex = index;
                    updateModalMainImage(hit);
                });
                resultItem.addEventListener('dblclick', async () => await selectImageAsCurrent(hit));
                modalResultsContainer.appendChild(resultItem);
            });
            updateModalMainImage(trimmedData[0]);
        } else {
            modalResultsCount.textContent = 'No results found';
            modalResultsContainer.innerHTML = '<div style="padding: 1rem; text-align: center; color: #6c757d;">No similar images found. Try adjusting the search accuracy.</div>';
        }
    }

    function displaySearchResultsGrid(data) {
        searchResultsGridContainer.innerHTML = '';
        if (data && data.length > 1) {
            const trimmedData = data.slice(1, 22);
            trimmedData.forEach((hit, index) => {
                const gridItem = document.createElement('div');
                gridItem.className = 'search-result-grid-item';

                const img = document.createElement('img');
                img.src = `${window.API_BASE_URL}/${hit.image_url}`;
                img.alt = hit.title || 'Jewelry image';
                img.className = 'search-result-grid-image';
                img.onerror = function () { this.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjZjhmOWZhIi8+CjxwYXRoIGQ9Im0xNSAxNSAzMCAzMG0wLTMwLTMwIDMwIiBzdHJva2U9IiM2Yzc1N2QiIHN0cm9rZS13aWR0aD0iMiIvPgo8L3N2Zz4K'; };

                const details = document.createElement('div');
                details.className = 'search-result-grid-details';
                details.innerHTML = `<p class="search-result-grid-rank">Rank #${hit.rank - 1}</p><p class="search-result-grid-score">Match: ${hit.match_percent.toFixed(1)}%</p>${hit.sku ? `<p class="search-result-grid-sku">SKU: ${hit.sku}</p>` : ''}${hit.title && hit.title !== hit.sku ? `<p class="search-result-grid-title">${hit.title}</p>` : ''}<p class="search-result-grid-hint" style="font-size: 0.8rem; color: #6c757d; margin-top: 0.5rem;">Click to view • Double-click to select</p>`;
                
                gridItem.append(img, details);
                gridItem.addEventListener('click', () => {
                    modalSearchResults = [hit];
                    selectedModalResultIndex = 0;
                    updateModalMainImage(hit);
                    modal.classList.add('show');
                    document.body.style.overflow = 'hidden';
                });
                gridItem.addEventListener('dblclick', async () => await selectImageAsCurrent(hit));
                searchResultsGridContainer.appendChild(gridItem);
            });
        } else {
            searchResultsGridContainer.innerHTML = '<div style="padding: 2rem; text-align: center; color: #6c757d;">No results found.</div>';
        }
    }

    function updateModalMainImage(hit) {
        modalImage.src = `${window.API_BASE_URL}/${hit.image_path}`;
        modalImage.alt = hit.title || 'Jewelry image';
        modalInfo.innerHTML = `<h4>${hit.title || hit.sku || 'Jewelry Item'}</h4>${hit.sku && hit.title !== hit.sku ? `<p><strong>SKU:</strong> ${hit.sku}</p>` : ''}<p><strong>Rank:</strong> #${hit.rank - 1}</p><p><strong>Match:</strong> ${hit.match_percent.toFixed(1)}%</p>`;
        prevBtn.disabled = selectedModalResultIndex === 0;
        nextBtn.disabled = selectedModalResultIndex === modalSearchResults.length - 1;
    }

    if(textSearchButton) textSearchButton.addEventListener('click', async () => {
        const query = textQuery.value.trim();
        if (!query) { alert('Please enter a search query.'); return; }
        textSearchButton.disabled = true;
        textSearchButton.textContent = 'Searching...';
        try {
            const formData = new FormData();
            formData.append('query', query);
            formData.append('top_k', searchSettings.text.quantity);
            formData.append('min_percent', searchSettings.text.accuracy);
            const response = await fetch(`${window.API_BASE_URL}/search/text`, { method: 'POST', body: formData, Headers:{'Authorization': `Bearer ${selectedToken}`} });
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            const data = await response.json();
            displayTextSearchResults(data, query);
        } catch (error) {
            console.error('Search Error:', error);
            resultsContainer.innerHTML = '<p>An error occurred during the search.</p>';
        } finally {
            textSearchButton.disabled = false;
            textSearchButton.textContent = 'Search by Description';
        }
    });

    function displaySearchResults(data) {
        const fileName = currentEditedBlob ? 'Edited Image' : (imageInput.files[0] ? imageInput.files[0].name : 'Image');
        queryTextSpan.innerHTML = `<strong>Image:</strong> ${fileName}`;
        renderResults(data);
    }

    function displayHybridSearchResults(data, textQuery) {
        const fileName = currentEditedBlob ? 'Edited Image' : (imageInput.files[0] ? imageInput.files[0].name : 'Image');
        queryTextSpan.innerHTML = `<strong>Hybrid:</strong> Image: ${fileName} + Text: "<em>${textQuery}</em>"`;
        renderResults(data, 'No items matched both your image and text. Try a different description.');
    }

    function displayTextSearchResults(data, query) {
        queryTextSpan.innerHTML = `<strong>Text:</strong> "<em>${query}</em>"`;
        renderResults(data);
    }

    function displayKeywordSearchResults(data) {
        const keywordImageInput = document.getElementById('keyword-image-input');
        const fileName = keywordImageInput && keywordImageInput.files[0] ? keywordImageInput.files[0].name : 'Image';
        if(queryTextSpan) queryTextSpan.innerHTML = `<strong>Keywords from:</strong> ${fileName}`;
        renderResults(data);
    }
    
    function renderResults(data, emptyMessage = 'No similar images found. Try adjusting the search accuracy.') {
        currentResults = data;
        resultsContainer.innerHTML = '';
        currentQueryDiv.style.display = 'block';

        if (data && data.length > 0) {
            data.forEach((hit, index) => {
                const resultItem = document.createElement('div');
                resultItem.className = 'result-item';
                resultItem.addEventListener('click', () => openModal(index));

                const img = document.createElement('img');
                const imageName = hit.image_path.split(/[\\/]/).pop();
                img.src = `${window.API_BASE_URL}/${hit.image_path}`;
                img.alt = hit.title || 'Jewelry image';
                img.onerror = function () {
                    this.style.display = 'none';
                    const errorMsg = document.createElement('div');
                    errorMsg.textContent = 'Image not found';
                    errorMsg.className = 'image-error';
                    this.parentNode.insertBefore(errorMsg, this);
                };

                const details = document.createElement('div');
                details.className = 'result-details';
                let detailsHtml = `<p class="result-rank">Rank #${hit.rank}</p>`;
                
                const activeTabButton = document.querySelector('.tab-button.active');
                const currentMode = activeTabButton ? (activeTabButton.dataset.tab || 'image') : 'image';

                if (currentMode === 'hybrid' && hit.image_accuracy !== undefined && hit.text_accuracy !== undefined) {
                    detailsHtml += `<p class="match-score">Average: ${hit.match_percent.toFixed(1)}%</p><p class="hybrid-accuracy image-accuracy">Image: ${hit.image_accuracy.toFixed(1)}%</p><p class="hybrid-accuracy text-accuracy">Text: ${hit.text_accuracy.toFixed(1)}%</p>`;
                } else {
                    detailsHtml += `<p class="match-score">Match: ${hit.match_percent.toFixed(1)}%</p>`;
                }

                if (hit.sku) detailsHtml += `<p class="product-sku">SKU: ${hit.sku}</p>`;
                if (hit.title && hit.title !== hit.sku) detailsHtml += `<p class="product-title">${hit.title}</p>`;
                details.innerHTML = detailsHtml;

                resultItem.append(img, details);
                resultsContainer.appendChild(resultItem);
            });
        } else {
            resultsContainer.innerHTML = `<p>${emptyMessage}</p>`;
        }
        resultsContainer.scrollIntoView({ behavior: 'smooth' });
    }

    if(textQuery) textQuery.addEventListener('keypress', (e) => { if (e.key === 'Enter') textSearchButton.click(); });
    if(hybridTextQuery) hybridTextQuery.addEventListener('keypress', (e) => { if (e.key === 'Enter') imageSearchButton.click(); });
    if(editImageBtn) editImageBtn.addEventListener('click', () => openImageEditor());
    if(undoImageBtn) undoImageBtn.addEventListener('click', () => undoImageHistory());
    if(redoImageBtn) redoImageBtn.addEventListener('click', () => redoImageHistory());
    
    // Generated Images button click handler
    const generatedImagesBtn = document.querySelector('h3');
    if(generatedImagesBtn && generatedImagesBtn.textContent.includes('🎨 Generated Images')) {
        generatedImagesBtn.addEventListener('click', () => openGeneratedImagesDialog());
    }
    
    const keywordSearchButton = document.getElementById('text-search-button-keyword');
    if (keywordSearchButton) {
        keywordSearchButton.addEventListener('click', async () => {
            const keywordImageInput = document.getElementById('keyword-image-input');
            const uploadedKeywordImage = keywordImageInput ? keywordImageInput.files[0] : null;

            if (!uploadedKeywordImage) {
                alert('Please upload an image first.');
                return;
            }
            
            keywordSearchButton.disabled = true;
            keywordSearchButton.textContent = 'Searching...';
            
            try {
                const formData = new FormData();
                formData.append('file', uploadedKeywordImage);
                formData.append('top_k', '8');
                formData.append('min_percent', '80.0');
                
                const response = await fetch(`${window.API_BASE_URL}/search/keywords`, { method: 'POST', body: formData, headers: { 'Authorization': `Bearer ${selectedToken}` } });
                
                if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
                
                const data = await response.json();
                displayKeywordSearchResults(data);
            } catch (error) {
                console.error('Keyword Search Error:', error);
                alert('An error occurred during the keyword search. Please try again.');
            } finally {
                keywordSearchButton.disabled = false;
                keywordSearchButton.textContent = 'Search by keywords';
            }
        });
    }

    if(removeImageBtn) removeImageBtn.addEventListener('click', () => {
        imageInput.value = '';
        fileNameSpan.textContent = 'No file chosen';
        hideImagePreview();
        resultsContainer.innerHTML = '';
        currentQueryDiv.style.display = 'none';
    });

    if(quantitySlider) quantitySlider.addEventListener('input', (e) => {
        const value = e.target.value;
        const activeTabButton = document.querySelector('.tab-button.active');
        const currentMode = activeTabButton ? (activeTabButton.dataset.tab || 'image') : 'image';
        quantityValue.textContent = value;
        searchSettings[currentMode].quantity = parseInt(value, 10);
    });

    if(accuracySlider) accuracySlider.addEventListener('input', (e) => {
        const value = e.target.value;
        const activeTabButton = document.querySelector('.tab-button.active');
        const currentMode = activeTabButton ? (activeTabButton.dataset.tab || 'image') : 'image';
        accuracyValue.textContent = `${value}%`;
        searchSettings[currentMode].accuracy = parseInt(value, 10);
    });

    function openImageEditor() {
        const img = new Image();
        img.onload = function () {
            editorModal.classList.add('show');
            document.body.style.overflow = 'hidden';

            setTimeout(() => {
                const container = editorCanvas.parentElement;
                const containerRect = container.getBoundingClientRect();
                const maxWidth = Math.min(containerRect.width - 40, 800);
                const maxHeight = Math.min(containerRect.height - 40, 600);
                const scale = Math.min(maxWidth / img.width, maxHeight / img.height, 1);
                const displayWidth = img.width * scale;
                const displayHeight = img.height * scale;

                editorCanvas.width = displayWidth;
                editorCanvas.height = displayHeight;

                const cropSize = Math.min(displayWidth, displayHeight) * 0.8;
                cropBox = { x: (displayWidth - cropSize) / 2, y: (displayHeight - cropSize) / 2, width: cropSize, height: cropSize };
                requestAnimationFrame(() => drawEditor());
            }, 50);
        };
        img.src = imagePreview.src;
    }

    function closeImageEditor() {
        editorModal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }

    function drawEditor() {
        if(!editorCtx) return;
        editorCtx.clearRect(0, 0, editorCanvas.width, editorCanvas.height);
        const brightness = 1 + parseInt(brightnessSlider.value) / 100;
        const contrast = 1 + parseInt(contrastSlider.value) / 100;
        editorCtx.filter = `brightness(${brightness}) contrast(${contrast})`;
        editorCtx.drawImage(imagePreview, 0, 0, editorCanvas.width, editorCanvas.height);
        editorCtx.filter = 'none';
        editorCtx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        editorCtx.fillRect(0, 0, editorCanvas.width, editorCanvas.height);
        editorCtx.save();
        editorCtx.globalCompositeOperation = 'destination-out';
        editorCtx.fillStyle = 'rgba(255, 255, 255, 1)';
        editorCtx.fillRect(cropBox.x, cropBox.y, cropBox.width, cropBox.height);
        editorCtx.restore();
        editorCtx.save();
        editorCtx.beginPath();
        editorCtx.rect(cropBox.x, cropBox.y, cropBox.width, cropBox.height);
        editorCtx.clip();
        editorCtx.filter = `brightness(${brightness}) contrast(${contrast})`;
        editorCtx.drawImage(imagePreview, 0, 0, editorCanvas.width, editorCanvas.height);
        editorCtx.filter = 'none';
        editorCtx.restore();
        editorCtx.strokeStyle = '#ffffff';
        editorCtx.lineWidth = 2;
        editorCtx.strokeRect(cropBox.x, cropBox.y, cropBox.width, cropBox.height);
        drawHandles();
    }

    function drawHandles() {
        if(!editorCtx) return;
        editorCtx.fillStyle = '#ffffff';
        getHandles().forEach(handle => editorCtx.fillRect(handle.x, handle.y, HANDLE_SIZE, HANDLE_SIZE));
    }

    function getHandles() {
        const { x, y, width, height } = cropBox;
        const halfHandle = HANDLE_SIZE / 2;
        return [
            { name: 'nw', x: x - halfHandle, y: y - halfHandle },
            { name: 'ne', x: x + width - halfHandle, y: y - halfHandle },
            { name: 'sw', x: x - halfHandle, y: y + height - halfHandle },
            { name: 'se', x: x + width - halfHandle, y: y + height - halfHandle }
        ];
    }

    function getMousePos(canvas, evt) {
        const rect = canvas.getBoundingClientRect();
        return { x: evt.clientX - rect.left, y: evt.clientY - rect.top };
    }

    if(brightnessSlider) brightnessSlider.addEventListener('input', (e) => { brightnessValue.textContent = e.target.value; drawEditor(); });
    if(contrastSlider) contrastSlider.addEventListener('input', (e) => { contrastValue.textContent = e.target.value; drawEditor(); });
    if(editorCloseBtn) editorCloseBtn.addEventListener('click', closeImageEditor);
    if(editorCancelBtn) editorCancelBtn.addEventListener('click', closeImageEditor);
    
    if(editorCanvas) {
        editorCanvas.addEventListener('mousedown', (e) => {
            const pos = getMousePos(editorCanvas, e);
            lastMousePos = pos;
            for (const handle of getHandles()) {
                if (pos.x >= handle.x && pos.x <= handle.x + HANDLE_SIZE && pos.y >= handle.y && pos.y <= handle.y + HANDLE_SIZE) {
                    isResizing = true; resizeHandle = handle.name; return;
                }
            }
            if (pos.x > cropBox.x && pos.x < cropBox.x + cropBox.width && pos.y > cropBox.y && pos.y < cropBox.y + cropBox.height) {
                isDragging = true; dragOffset.x = pos.x - cropBox.x; dragOffset.y = pos.y - cropBox.y;
            }
        });

        editorCanvas.addEventListener('mouseup', () => { isDragging = false; isResizing = false; resizeHandle = null; });
        editorCanvas.addEventListener('mouseleave', () => { isDragging = false; isResizing = false; resizeHandle = null; editorCanvas.style.cursor = 'crosshair'; });

        editorCanvas.addEventListener('mousemove', (e) => {
            const pos = getMousePos(editorCanvas, e);
            if (isDragging) {
                cropBox.x = Math.max(0, Math.min(pos.x - dragOffset.x, editorCanvas.width - cropBox.width));
                cropBox.y = Math.max(0, Math.min(pos.y - dragOffset.y, editorCanvas.height - cropBox.height));
            } else if (isResizing) {
                let newSize;
                const { x: originalX, y: originalY, width: originalWidth } = cropBox;
                const rightEdge = originalX + originalWidth, bottomEdge = originalY + originalWidth;
                switch (resizeHandle) {
                    case 'se': { const newWidth = pos.x - originalX, newHeight = pos.y - originalY; newSize = Math.max(newWidth, newHeight); if (originalX + newSize > editorCanvas.width) newSize = editorCanvas.width - originalX; if (originalY + newSize > editorCanvas.height) newSize = editorCanvas.height - originalY; cropBox.width = cropBox.height = Math.max(MIN_CROP_SIZE, newSize); break; }
                    case 'sw': { const newWidth = rightEdge - pos.x, newHeight = pos.y - originalY; newSize = Math.max(newWidth, newHeight); if (rightEdge - newSize < 0) newSize = rightEdge; if (originalY + newSize > editorCanvas.height) newSize = editorCanvas.height - originalY; newSize = Math.max(MIN_CROP_SIZE, newSize); cropBox.x = rightEdge - newSize; cropBox.width = cropBox.height = newSize; break; }
                    case 'ne': { const newWidth = pos.x - originalX, newHeight = bottomEdge - pos.y; newSize = Math.max(newWidth, newHeight); if (originalX + newSize > editorCanvas.width) newSize = editorCanvas.width - originalX; if (bottomEdge - newSize < 0) newSize = bottomEdge; newSize = Math.max(MIN_CROP_SIZE, newSize); cropBox.y = bottomEdge - newSize; cropBox.width = cropBox.height = newSize; break; }
                    case 'nw': { const newWidth = rightEdge - pos.x, newHeight = bottomEdge - pos.y; newSize = Math.max(newWidth, newHeight); if (rightEdge - newSize < 0) newSize = rightEdge; if (bottomEdge - newSize < 0) newSize = bottomEdge; newSize = Math.max(MIN_CROP_SIZE, newSize); cropBox.x = rightEdge - newSize; cropBox.y = bottomEdge - newSize; cropBox.width = cropBox.height = newSize; break; }
                }
            } else {
                let onHandle = false;
                for (const handle of getHandles()) {
                    if (pos.x >= handle.x && pos.x <= handle.x + HANDLE_SIZE && pos.y >= handle.y && pos.y <= handle.y + HANDLE_SIZE) {
                        onHandle = true; editorCanvas.style.cursor = (handle.name === 'nw' || handle.name === 'se') ? 'nwse-resize' : 'nesw-resize'; break;
                    }
                }
                if (!onHandle) editorCanvas.style.cursor = (pos.x > cropBox.x && pos.x < cropBox.x + cropBox.width && pos.y > cropBox.y && pos.y < cropBox.y + cropBox.height) ? 'move' : 'crosshair';
            }
            requestAnimationFrame(drawEditor);
        });
    }

    if(editorApplyBtn) editorApplyBtn.addEventListener('click', () => {
        try {
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = editorCanvas.width; tempCanvas.height = editorCanvas.height;
            const tempCtx = tempCanvas.getContext('2d');
            const brightness = 1 + parseInt(brightnessSlider.value) / 100, contrast = 1 + parseInt(contrastSlider.value) / 100;
            tempCtx.filter = `brightness(${brightness}) contrast(${contrast})`;
            tempCtx.drawImage(imagePreview, 0, 0, tempCanvas.width, tempCanvas.height);
            const finalCanvas = document.createElement('canvas');
            finalCanvas.width = cropBox.width; finalCanvas.height = cropBox.height;
            finalCanvas.getContext('2d').drawImage(tempCanvas, cropBox.x, cropBox.y, cropBox.width, cropBox.height, 0, 0, cropBox.width, cropBox.height);
            finalCanvas.toBlob((blob) => {
                if (blob) {
                    currentEditedBlob = blob;
                    imagePreview.src = URL.createObjectURL(blob);
                    addToImageHistory(blob, 'Edited Image', 'edited_image.jpg');
                    closeImageEditor();
                }
            }, 'image/jpeg', 0.9);
        } catch (error) {
            console.error('Error in Apply Changes:', error);
        }
    });

    function openModal(index, isUploadedImage = false) {
        if (isUploadedImage) {
            modalImage.src = imagePreview.src;
            modalImage.alt = 'Uploaded image';
            const fileName = currentEditedBlob ? 'Edited Image' : (imageInput.files[0] ? imageInput.files[0].name : 'Image');
            const fileSize = currentEditedBlob ? 'Modified' : (imageInput.files[0] ? formatFileSize(imageInput.files[0].size) : 'Unknown');
            modalInfo.innerHTML = `<h4>Uploaded Image</h4><p><strong>Filename:</strong> ${fileName}</p><p><strong>Size:</strong> ${fileSize}</p>`;
            modalTitle.textContent = `${fileName}`;
            prevBtn.style.display = 'none';
            nextBtn.style.display = 'none';
            modalResultsSection.style.display = 'none';
        } else {
            currentImageIndex = index;
            updateModalContent();
            prevBtn.style.display = 'flex';
            nextBtn.style.display = 'flex';
            modalResultsSection.style.display = 'none';
        }
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
        
        // Debug: Check if buttons are visible
        console.log('Modal opened, checking buttons:');
        console.log('fixedSearchButton:', fixedSearchButton);
        console.log('copyNavigateButton:', copyNavigateButton);
        console.log('modalCloseButton:', modalCloseButton);
        console.log('Modal actions div:', document.querySelector('.modal-actions'));
        
        // Check if modal is actually visible
        setTimeout(() => {
            const modalActions = document.querySelector('.modal-actions');
            if (modalActions) {
                console.log('Modal actions found:', modalActions);
                console.log('Modal actions display:', window.getComputedStyle(modalActions).display);
                console.log('Modal actions visibility:', window.getComputedStyle(modalActions).visibility);
                console.log('Modal actions height:', window.getComputedStyle(modalActions).height);
                console.log('Modal actions offsetHeight:', modalActions.offsetHeight);
                console.log('Modal actions children:', modalActions.children.length);
                
                // Debug styling removed
            } else {
                console.log('Modal actions NOT found!');
            }
        }, 100);
    }

    function closeModal() {
        if(modal) {
            modal.classList.remove('show');
            document.body.style.overflow = 'auto';
            if(modalResultsSection) modalResultsSection.style.display = 'none';
            modalSearchResults = [];
        }
    }

    // Function to open generated images dialog with loading
    function openGeneratedImagesDialog() {
        // Create loading modal
        const loadingModal = document.createElement('div');
        loadingModal.id = 'loading-modal';
        loadingModal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
        `;
        
        const loadingContent = document.createElement('div');
        loadingContent.style.cssText = `
            background: white;
            padding: 2rem;
            border-radius: 12px;
            text-align: center;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            max-width: 400px;
            width: 90%;
        `;
        
        const spinner = document.createElement('div');
        spinner.style.cssText = `
            width: 40px;
            height: 40px;
            border: 4px solid #f3f3f3;
            border-top: 4px solid #007bff;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 1rem;
        `;
        
        const loadingText = document.createElement('h3');
        loadingText.textContent = '🎨 Generating Images...';
        loadingText.style.cssText = `
            margin: 0 0 0.5rem;
            color: #333;
            font-size: 1.2rem;
        `;
        
        const loadingSubtext = document.createElement('p');
        loadingSubtext.textContent = 'Please wait while we create your custom images';
        loadingSubtext.style.cssText = `
            margin: 0;
            color: #666;
            font-size: 0.9rem;
        `;
        
        // Add CSS animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
        
        loadingContent.appendChild(spinner);
        loadingContent.appendChild(loadingText);
        loadingContent.appendChild(loadingSubtext);
        loadingModal.appendChild(loadingContent);
        document.body.appendChild(loadingModal);
        
        // Simulate image generation (replace with actual API call)
        setTimeout(() => {
            // Remove loading modal
            document.body.removeChild(loadingModal);
            document.head.removeChild(style);
            
            // Open the generated images modal
            openGeneratedImagesModal();
        }, 3000); // 3 second loading simulation
    }

    // Function to open the generated images modal with print functionality
    function openGeneratedImagesModal() {
        const generatedModal = document.getElementById('generated-images-modal');
        if (!generatedModal) return;
        
        // Generate sample images (replace with actual generated images)
        const sampleImages = [
            {
                src: 'https://via.placeholder.com/300x300/007bff/ffffff?text=Generated+Image+1',
                title: 'AI Generated Image 1',
                description: 'Custom jewelry design created by AI'
            },
            {
                src: 'https://via.placeholder.com/300x300/28a745/ffffff?text=Generated+Image+2',
                title: 'AI Generated Image 2',
                description: 'Unique jewelry piece with modern design'
            },
            {
                src: 'https://via.placeholder.com/300x300/dc3545/ffffff?text=Generated+Image+3',
                title: 'AI Generated Image 3',
                description: 'Elegant jewelry design with vintage touch'
            }
        ];
        
        const container = document.getElementById('modal-generated-images-container');
        if (container) {
            container.innerHTML = '';
            
            sampleImages.forEach((image, index) => {
                const imageCard = document.createElement('div');
                imageCard.style.cssText = `
                    position: relative;
                    border: 2px solid #e0e0e0;
                    border-radius: 8px;
                    overflow: hidden;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    background: white;
                `;
                
                imageCard.innerHTML = `
                    <img src="${image.src}" alt="${image.title}" style="width: 100%; height: 200px; object-fit: cover;">
                    <div style="padding: 1rem;">
                        <h4 style="margin: 0 0 0.5rem; color: #333; font-size: 1rem;">${image.title}</h4>
                        <p style="margin: 0 0 1rem; color: #666; font-size: 0.9rem;">${image.description}</p>
                        <button onclick="printImage('${image.src}', '${image.title}')" 
                                style="background: #007bff; color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; font-size: 0.9rem; width: 100%;">
                            🖨️ Print Image
                        </button>
                    </div>
                `;
                
                // Hover effect
                imageCard.addEventListener('mouseenter', () => {
                    imageCard.style.transform = 'translateY(-2px)';
                    imageCard.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                });
                
                imageCard.addEventListener('mouseleave', () => {
                    imageCard.style.transform = 'translateY(0)';
                    imageCard.style.boxShadow = 'none';
                });
                
                container.appendChild(imageCard);
            });
        }
        
        // Show the modal
        generatedModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Close modal functionality
        const closeBtn = document.getElementById('generated-images-modal-close');
        if (closeBtn) {
            closeBtn.onclick = () => {
                generatedModal.style.display = 'none';
                document.body.style.overflow = 'auto';
            };
        }
        
        // Close modal when clicking outside
        generatedModal.onclick = (e) => {
            if (e.target === generatedModal) {
                generatedModal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        };
    }

    // Function to print image
    function printImage(imageSrc, imageTitle) {
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Print ${imageTitle}</title>
                    <style>
                        body {
                            margin: 0;
                            padding: 20px;
                            text-align: center;
                            font-family: Arial, sans-serif;
                        }
                        img {
                            max-width: 100%;
                            height: auto;
                            border: 1px solid #ddd;
                            border-radius: 8px;
                            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
                        }
                        h1 {
                            color: #333;
                            margin-bottom: 20px;
                        }
                        @media print {
                            body { margin: 0; padding: 10px; }
                            h1 { font-size: 18px; }
                        }
                    </style>
                </head>
                <body>
                    <h1>${imageTitle}</h1>
                    <img src="${imageSrc}" alt="${imageTitle}">
                    <script>
                        window.onload = function() {
                            window.print();
                        }
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    }

    function updateModalContent() {
        const hit = currentResults[currentImageIndex];
        if (!hit) return;
        // const imageName = hit.image_path.split(/[\\/]/).pop();
        modalImage.src = `${window.API_BASE_URL}/${hit.image_path}`;
        modalImage.alt = hit.title || 'Jewelry image';
        modalTitle.textContent = hit.title || hit.sku || 'Jewelry Item';

        let modalDetailsHtml = `<h4>${hit.title || hit.sku || 'Jewelry Item'}</h4>${hit.sku && hit.title !== hit.sku ? `<p><strong>SKU:</strong> ${hit.sku}</p>` : ''}<p><strong>Rank:</strong> #${hit.rank}</p>`;

        const activeTabButton = document.querySelector('.tab-button.active');
        const currentMode = activeTabButton ? (activeTabButton.dataset.tab || 'image') : 'image';

        if (currentMode === 'hybrid' && hit.image_accuracy !== undefined && hit.text_accuracy !== undefined) {
            modalDetailsHtml += `<p><strong>Average Match:</strong> ${hit.match_percent.toFixed(1)}%</p><p><strong>Image Match:</strong> ${hit.image_accuracy.toFixed(1)}%</p><p><strong>Text Match:</strong> ${hit.text_accuracy.toFixed(1)}%</p>`;
        } else {
            modalDetailsHtml += `<p><strong>Match:</strong> ${hit.match_percent.toFixed(1)}%</p>`;
        }

        modalInfo.innerHTML = modalDetailsHtml;
        prevBtn.disabled = currentImageIndex === 0;
        nextBtn.disabled = currentImageIndex === currentResults.length - 1;
    }

    function showPrevImage() {
        if (modalSearchResults.length > 0 && selectedModalResultIndex > 0) {
            selectedModalResultIndex--;
            updateModalMainImage(modalSearchResults[selectedModalResultIndex]);
            updateModalResultSelection();
        } else if (currentImageIndex > 0) {
            currentImageIndex--;
            updateModalContent();
        }
    }

    function showNextImage() {
        if (modalSearchResults.length > 0 && selectedModalResultIndex < modalSearchResults.length - 1) {
            selectedModalResultIndex++;
            updateModalMainImage(modalSearchResults[selectedModalResultIndex]);
            updateModalResultSelection();
        } else if (currentImageIndex < currentResults.length - 1) {
            currentImageIndex++;
            updateModalContent();
        }
    }

    function updateModalResultSelection() {
        document.querySelectorAll('.modal-result-item').forEach((item, index) => {
            item.classList.toggle('selected', index === selectedModalResultIndex);
        });
    }

    async function selectImageAsCurrent(hit) {
        try {
            const response = await fetch(`${window.API_BASE_URL}/${hit.image_path}`, { headers: { 'Authorization': `Bearer ${selectedToken}` } });
            if (!response.ok) throw new Error('Failed to fetch image');
            const blob = await response.blob();
            const file = new File([blob], imageName, { type: blob.type });
            
            sessionStorage.setItem('imageToLoad', URL.createObjectURL(file));
            sessionStorage.setItem('imageToLoadName', file.name);
            window.location.href = 'index.html';

        } catch (error) {
            console.error('Error selecting image:', error);
            alert('Failed to select the image. Please try again.');
        }
    }
    
    const imageToLoadUrl = sessionStorage.getItem('imageToLoad');
    if (imageToLoadUrl && imageInput) {
        fetch(imageToLoadUrl)
            .then(res => res.blob())
            .then(blob => {
                const fileName = sessionStorage.getItem('imageToLoadName');
                const file = new File([blob], fileName, { type: blob.type });
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(file);
                imageInput.files = dataTransfer.files;
                handleFiles([file]);
                sessionStorage.removeItem('imageToLoad');
                sessionStorage.removeItem('imageToLoadName');
            });
    }


    if(modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if(modalCloseButton) modalCloseButton.addEventListener('click', closeModal);
    if(prevBtn) prevBtn.addEventListener('click', showPrevImage);
    if(nextBtn) nextBtn.addEventListener('click', showNextImage);
    if(modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    if(fixedSearchButton) fixedSearchButton.addEventListener('click', async () => {
        if (currentResults && currentResults.length > 0 && currentImageIndex >= 0) {
            const currentHit = currentResults[currentImageIndex];
            await searchSimilarImages(currentHit);
        } else {
            alert('No image selected for search. Please select an image first.');
        }
    });

    if(copyNavigateButton) copyNavigateButton.addEventListener('click', async () => {
        let currentImagePath = '';
        let imageInfo = {};
        
        // Get current image path and info based on modal context
        if (currentResults && currentResults.length > 0 && currentImageIndex >= 0) {
            // If viewing search results
            const currentHit = currentResults[currentImageIndex];
            const imageName = currentHit.image_path;
            currentImagePath = imageName;
            imageInfo = {
                path: currentImagePath,
                name: imageName,
                title: currentHit.title || currentHit.sku || 'Jewelry Item',
                sku: currentHit.sku || '',
                type: 'search-result'
            };
        } else {
            // If viewing uploaded image
            const modalImage = document.getElementById('modal-image');
            if (modalImage && modalImage.src) {
                currentImagePath = modalImage.src;
                const fileName = currentEditedBlob ? 'Edited Image' : (imageInput.files[0] ? imageInput.files[0].name : 'Image');
                imageInfo = {
                    path: currentImagePath,
                    name: fileName,
                    title: fileName,
                    sku: '',
                    type: 'uploaded-image'
                };
            }
        }
        
        if (currentImagePath) {
            try {
                // Copy image path to clipboard
                await navigator.clipboard.writeText(currentImagePath);
                
                // Store the image path in sessionStorage for backup
                sessionStorage.setItem('selectedImagePath', currentImagePath);
                sessionStorage.setItem('selectedImageInfo', JSON.stringify(imageInfo));
                
                // Create URL with parameters
                const urlParams = new URLSearchParams({
                    imagePath: encodeURIComponent(currentImagePath),
                    imageName: encodeURIComponent(imageInfo.name),
                    imageTitle: encodeURIComponent(imageInfo.title),
                    imageSku: encodeURIComponent(imageInfo.sku),
                    imageType: encodeURIComponent(imageInfo.type)
                });
                
                const applyJewelryUrl = `apply-jewelry.html?${urlParams.toString()}`;
                
                // Open apply-jewelry.html with URL parameters in a new window
                window.open(applyJewelryUrl, '_blank');
                
                // Show success notification
                showNotification('Image path copied! Opening Apply Jewelry page with image data...', 'success');
            } catch (error) {
                console.error('Error copying to clipboard:', error);
                // Fallback: just open the page with URL parameters
                const urlParams = new URLSearchParams({
                    imagePath: encodeURIComponent(currentImagePath),
                    imageName: encodeURIComponent(imageInfo.name),
                    imageTitle: encodeURIComponent(imageInfo.title),
                    imageSku: encodeURIComponent(imageInfo.sku),
                    imageType: encodeURIComponent(imageInfo.type)
                });
                
                const applyJewelryUrl = `apply-jewelry.html?${urlParams.toString()}`;
                window.open(applyJewelryUrl, '_blank');
                showNotification('Opening Apply Jewelry page with image data...', 'info');
            }
        } else {
            alert('No image available to copy. Please select an image first.');
        }
    });

    if(searchResultsCloseBtn) searchResultsCloseBtn.addEventListener('click', () => { searchResultsModal.classList.remove('show'); document.body.style.overflow = 'auto'; });
    if(searchResultsCloseButton) searchResultsCloseButton.addEventListener('click', () => { searchResultsModal.classList.remove('show'); document.body.style.overflow = 'auto'; });
    
    const aiGenerationModal = document.getElementById('ai-generation-modal');
    const aiGenerationCloseBtn = document.getElementById('ai-generation-close-btn');
    if(aiGenerationCloseBtn) aiGenerationCloseBtn.addEventListener('click', () => { aiGenerationModal.style.display = 'none'; document.body.style.overflow = 'auto'; });
    if(aiGenerationModal) aiGenerationModal.addEventListener('click', (e) => { if (e.target === aiGenerationModal) { aiGenerationModal.style.display = 'none'; document.body.style.overflow = 'auto'; } });
    if(searchResultsModal) searchResultsModal.addEventListener('click', (e) => { if (e.target === searchResultsModal) { searchResultsModal.classList.remove('show'); document.body.style.overflow = 'auto'; } });

    document.addEventListener('keydown', (e) => {
        if (modal && modal.classList.contains('show')) {
            if (e.key === 'Escape') closeModal();
            if (e.key === 'ArrowLeft') showPrevImage();
            if (e.key === 'ArrowRight') showNextImage();
        } else if (searchResultsModal && searchResultsModal.classList.contains('show')) {
            if (e.key === 'Escape') { searchResultsModal.classList.remove('show'); document.body.style.overflow = 'auto'; }
        } else if (editorModal && editorModal.classList.contains('show')) {
            if (e.key === 'Escape') closeImageEditor();
        }
    });

    async function searchSimilarImages(clickedHit) {
        try {
            const loadingModal = document.createElement('div');
            loadingModal.className = 'modal show';
            loadingModal.innerHTML = `<div class="modal-content"><div class="modal-header"><h3>Searching...</h3></div><div class="modal-body" style="text-align: center; padding: 2rem;"><div class="loading-spinner"></div><p>Finding similar images...</p></div></div>`;
            document.body.appendChild(loadingModal);
            document.body.style.overflow = 'hidden';

            const imageName = clickedHit.image_path;
            console.log("image_ur",imageName)
            const response = await fetch(`${window.API_BASE_URL}/${imageName}`, { headers: { 'Authorization': `Bearer ${selectedToken}` } });
           console.log("test",`${window.API_BASE_URL}/${imageName}`);
            if (!response.ok) throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
            const imageBlob = await response.blob();
            
            const formData = new FormData();
            formData.append('file', imageBlob, imageName);
            const apiUrl = `${window.API_BASE_URL}/search/image?top_k=22&min_percent=70`;
            const searchResponse = await fetch(apiUrl, { method: 'POST', body: formData , headers: { 'Authorization': `Bearer ${selectedToken}` } });
            if (!searchResponse.ok) throw new Error(`Search failed: ${searchResponse.statusText}`);
            const searchResults = await searchResponse.json();
            console.log("shfduiehruifthfhgfrueigh")

            document.body.removeChild(loadingModal);
            document.body.style.overflow = 'auto';

            showSearchResultsDialog(searchResults, clickedHit);

        } catch (error) {
            console.error('Error searching similar images:', error);
            const loadingModal = document.querySelector('.modal.show');
            if (loadingModal) document.body.removeChild(loadingModal);
            document.body.style.overflow = 'auto';
            alert(`Error searching for similar images: ${error.message}`);
        }
    }
    
    function showSearchResultsDialog(results, originalHit) {
        const displayResults = results.slice(1, 22);
        const searchResultsModal = document.createElement('div');
        searchResultsModal.className = 'modal show';
        searchResultsModal.innerHTML = `
            <div class="modal-content search-results-modal-content">
                <div class="modal-header">
                    <h3>Similar Images (${displayResults.length} results)</h3>
                    <button class="close">&times;</button>
                </div>
                <div class="modal-body123">
                    <div class="search-results-grid-container">
                        ${displayResults.map((hit, index) => {
                            // const imageName = hit.image_path.split(/[\\/]/).pop();
                            const imageUrl = `${window.API_BASE_URL}/${hit.image_path}`;
                            console.log("imageUrl", imageUrl);
                            return `
                                <div class="search-result-grid-item" data-hit-index="${index}">
                                    <img src="${imageUrl}" alt="${hit.title || 'Jewelry image'}" class="search-result-grid-image" 
                                         onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjZjhmOWZhIi8+CjxwYXRoIGQ9Im0xNSAxNSAzMCAzMG0wLTMwLTMwIDMwIiBzdHJva2U9IiM2Yzc1N2QiIHN0cm9rZS13aWR0aD0iMiIvPgo8L3N2Zz4K'">
                                    <div class="search-result-grid-details">
                                        <p class="search-result-grid-rank">Rank #${hit.rank - 1}</p>
                                        <p class="search-result-grid-score">Match: ${hit.match_percent.toFixed(1)}%</p>
                                        ${hit.sku ? `<p class="search-result-grid-sku">SKU: ${hit.sku}</p>` : ''}
                                        ${hit.title && hit.title !== hit.sku ? `<p class="search-result-grid-title">${hit.title}</p>` : ''}
                                        <p style="font-size: 0.8rem; color: #6c757d; margin-top: 0.5rem;">Click to search similar</p>
                                    </div>
                                </div>`;
                        }).join('')}
                    </div>
                </div>
                <div class="modal-actions">
                    <button class="close-btn">Close</button>
                </div>
            </div>`;
        document.body.appendChild(searchResultsModal);
        document.body.style.overflow = 'hidden';

        searchResultsModal.querySelectorAll('.search-result-grid-item').forEach((item, index) => {
            item.addEventListener('click', async () => await searchSimilarImages(displayResults[index]));
        });

        const closeFunc = () => { searchResultsModal.remove(); document.body.style.overflow = 'auto'; };
        searchResultsModal.querySelector('.close').addEventListener('click', closeFunc);
        searchResultsModal.querySelector('.close-btn').addEventListener('click', closeFunc);
        searchResultsModal.addEventListener('click', (e) => { if (e.target === searchResultsModal) closeFunc(); });
    }

    // AI Jewelry Search page functionality
    const aiDropZone = document.getElementById('ai-drop-zone');
    const aiImageInput = document.getElementById('ai-image-input');
    const aiImagePreview = document.getElementById('ai-image-preview');
    const aiPreviewImg = document.getElementById('ai-preview-img');
    const aiModelButtons = document.querySelectorAll('.ai-model-btn');
    const aiPromptTextarea = document.getElementById('ai-prompt-textarea');
    const aiSendBtn = document.getElementById('ai-send-btn');
    const metalType = document.getElementById('metal-type');
    const stoneType = document.getElementById('stone-type');
    const finish = document.getElementById('finish');
    const jewelryType = document.getElementById('jewelry-type');
    const materials = document.getElementById('materials');
    const styles = document.getElementById('styles');
    const metalType3 = document.getElementById('metalType');
    const gemstoneType = document.getElementById('gemstoneType');
    const sizeType = document.getElementById('sizeType');
    const finishType = document.getElementById('finishType');

    let selectedAIModels = [];
    let uploadedAIImage = null;

    if (aiModelButtons.length > 0) {
        aiModelButtons.forEach(button => {
            button.addEventListener('click', () => {
                const model = button.dataset.model;
                if (model === 'all') {
                    const allModels = ['chatgpt', 'gemini', 'qwen', 'nenobanana', 'flux'];
                    const allSelected = allModels.every(m => selectedAIModels.includes(m));
                    if (allSelected) {
                        selectedAIModels = [];
                        aiModelButtons.forEach(btn => { btn.style.background = 'white'; btn.style.borderColor = '#e9ecef'; btn.style.color = '#495057'; });
                    } else {
                        selectedAIModels = [...allModels];
                        aiModelButtons.forEach(btn => { btn.style.background = '#007bff'; btn.style.borderColor = '#007bff'; btn.style.color = 'white'; });
                    }
                } else {
                    if (selectedAIModels.includes(model)) {
                        selectedAIModels = selectedAIModels.filter(m => m !== model);
                        button.style.background = 'white'; button.style.borderColor = '#e9ecef'; button.style.color = '#495057';
                    } else {
                        selectedAIModels.push(model);
                        button.style.background = '#007bff'; button.style.borderColor = '#007bff'; button.style.color = 'white';
                    }
                    const allModels = ['chatgpt', 'gemini', 'qwen', 'nenobanana', 'flux'];
                    const allSelected = allModels.every(m => selectedAIModels.includes(m));
                    const allButton = document.querySelector('[data-model="all"]');
                    if (allButton) {
                        if (allSelected) { allButton.style.background = '#007bff'; allButton.style.borderColor = '#007bff'; allButton.style.color = 'white'; } 
                        else { allButton.style.background = 'white'; allButton.style.borderColor = '#e9ecef'; allButton.style.color = '#495057'; }
                    }
                }
            });
        });
    }

    if(aiDropZone) {
        aiDropZone.addEventListener('click', () => aiImageInput.click());
        aiDropZone.addEventListener('dragover', (e) => { e.preventDefault(); aiDropZone.style.borderColor = '#007bff'; aiDropZone.style.backgroundColor = '#e3f2fd'; });
        aiDropZone.addEventListener('dragleave', (e) => { e.preventDefault(); aiDropZone.style.borderColor = '#dee2e6'; aiDropZone.style.backgroundColor = '#f8f9fa'; });
        aiDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            aiDropZone.style.borderColor = '#dee2e6'; aiDropZone.style.backgroundColor = '#f8f9fa';
            if (e.dataTransfer.files.length > 0) handleAIImageUpload(e.dataTransfer.files[0]);
        });
        aiImageInput.addEventListener('change', (e) => { if (e.target.files.length > 0) handleAIImageUpload(e.target.files[0]); });
    }

    function handleAIImageUpload(file) {
        if (file && file.type.startsWith('image/')) {
            uploadedAIImage = file;
            const reader = new FileReader();
            reader.onload = (e) => {
                aiPreviewImg.src = e.target.result;
                aiImagePreview.style.display = 'block';
                aiDropZone.style.display = 'none';
            };
            reader.readAsDataURL(file);
        }
    }

    [metalType, stoneType, finish, jewelryType, materials, styles, metalType3, gemstoneType, sizeType, finishType].forEach(select => {
        if (select) {
            select.addEventListener('change', () => {
                let promptType;
                if ([metalType, stoneType, finish].includes(select)) promptType = 'prompt1';
                else if ([jewelryType, materials, styles].includes(select)) promptType = 'prompt2';
                else promptType = 'prompt3';
                updateAIPrompt(promptType);
                // Automatically update main AI prompt textarea with the selected prompt
                updateMainPromptTextarea(promptType);
            });
        }
    });

    const generateBtn1 = document.getElementById('generate-btn-1');
    const generateBtn2 = document.getElementById('generate-btn-2');
    const generateBtn3 = document.getElementById('generate-btn-3');
    if(generateBtn1) generateBtn1.addEventListener('click', async () => await handleBoxGenerate('prompt1'));
    if(generateBtn2) generateBtn2.addEventListener('click', async () => await handleBoxGenerate('prompt2'));
    if(generateBtn3) generateBtn3.addEventListener('click', async () => await handleBoxGenerate('prompt3'));

    let currentPromptType = 'prompt1';

    async function handleBoxGenerate(promptType) {
        if (selectedAIModels.length === 0) { alert('Please select at least one AI model.'); return; }
        if (!uploadedAIImage) { alert('Please upload an image first.'); return; }

        let prompt = '';
        if (promptType === 'prompt1') prompt = document.getElementById('prompt1-display').textContent || document.getElementById('prompt1-display').innerText;
        else if (promptType === 'prompt2') prompt = document.getElementById('prompt2-display').textContent || document.getElementById('prompt2-display').innerText;
        else if (promptType === 'prompt3') prompt = document.getElementById('prompt3-display').textContent || document.getElementById('prompt3-display').innerText;

        if (!prompt.trim()) { alert('Please ensure the prompt is generated properly.'); return; }

        openAIGenerationDialog(promptType, prompt);
        const button = document.getElementById(`generate-btn-${promptType.slice(-1)}`);
        const originalText = button.textContent;
        button.textContent = 'Processing...'; button.disabled = true; button.style.background = '#6c757d';

        try {
            const responses = await callAIAPIsForBox(selectedAIModels, uploadedAIImage, prompt);
            displayAIGenerationResults(responses, promptType, prompt);
        } catch (error) {
            console.error('Generation Error:', error);
            showAIGenerationError('Error generating jewelry. Please try again.');
        } finally {
            button.textContent = originalText; button.disabled = false;
            button.style.background = promptType === 'prompt1' ? '#28a745' : promptType === 'prompt2' ? '#17a2b8' : '#6f42c1';
        }
    }

    function openAIGenerationDialog(promptType, prompt) {
        const modal = document.getElementById('ai-generation-modal');
        const content = document.getElementById('ai-generation-content');
        const title = document.getElementById('ai-generation-title');
        title.textContent = `AI Image Generation - Prompt ${promptType.slice(-1)}`;
        content.innerHTML = `<div class="ai-generation-loading"><div class="loading-spinner"></div><p>Generating your jewelry image...</p><p class="loading-subtitle">This may take a few moments</p></div>`;
        modal.style.display = 'flex';
    }

    function displayAIGenerationResults(responses, promptType, prompt) {
        const modal = document.getElementById('ai-generation-modal');
        const content = document.getElementById('ai-generation-content');
        const title = document.getElementById('ai-generation-title');
        title.textContent = `AI Image Generation - Prompt ${promptType.slice(-1)}`;
        content.innerHTML = '';

        const header = document.createElement('div');
        header.style.cssText = 'margin-bottom: 1.5rem; padding: 1rem; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #007bff;';
        content.appendChild(header);

        responses.forEach(response => {
            const responseDiv = document.createElement('div');
            responseDiv.style.cssText = 'margin-bottom: 2rem; padding: 1.5rem; border: 2px solid; border-radius: 12px;';
            if (response.success && response.data) {
                responseDiv.style.borderColor = '#e9ecef';
                responseDiv.style.background = 'white';
                
                // Check if data is an array (multiple results) or single result
                if (Array.isArray(response.data)) {
                    // Multiple results format (Hugging Face)
                    responseDiv.innerHTML = `<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;"><h5 style="margin: 0; color: #495057;">Model: ${response.model}</h5><span style="background: #28a745; color: white; padding: 0.25rem 0.75rem; border-radius: 4px; font-size: 0.8rem;">Success (${response.data.length} results)</span></div>`;
                    
                    response.data.forEach((result, index) => {
                        const resultDiv = document.createElement('div');
                        resultDiv.style.cssText = 'margin-bottom: 1rem; padding: 1rem; border: 1px solid #dee2e6; border-radius: 8px; background: #f8f9fa;';
                        resultDiv.innerHTML = `
                            <div style="margin-bottom: 0.5rem;">
                                <strong>Model:</strong> ${result.model_name}
                            </div>
                            <div style="text-align: center; margin-bottom: 1rem;">
                                <img src="${result.image_url}" alt="Generated jewelry" style="max-width: 100%; max-height: 300px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                            </div>
                            <div style="text-align: center;">
                                <button class="download-btn" data-url="${result.image_url}" data-filename="jewelry-${promptType}-${result.model_name.replace(/[^a-zA-Z0-9]/g, '_')}-${Date.now()}.png">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                        <polyline points="7,10 12,15 17,10"></polyline>
                                        <line x1="12" y1="15" x2="12" y2="3"></line>
                                    </svg>
                                    Download Image
                                </button>
                            </div>
                        `;
                        responseDiv.appendChild(resultDiv);
                    });
                } else {
                    // Single result format
                responseDiv.innerHTML = `<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;"><h5 style="margin: 0; color: #495057;">Model: ${response.model}</h5><span style="background: #28a745; color: white; padding: 0.25rem 0.75rem; border-radius: 4px; font-size: 0.8rem;">Success</span></div><div style="text-align: center; margin-bottom: 1rem;"><img src="${response.data}" alt="Generated jewelry" style="max-width: 100%; max-height: 400px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);"></div><div style="text-align: center;"><button class="download-btn" data-url="${response.data}" data-filename="jewelry-${promptType}-${response.model}-${Date.now()}.png"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7,10 12,15 17,10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>Download Image</button></div>`;
                }
            } else {
                responseDiv.style.borderColor = '#dc3545';
                responseDiv.style.background = '#f8d7da';
                responseDiv.innerHTML = `<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;"><h5 style="margin: 0; color: #721c24;">Model: ${response.model || 'Unknown'}</h5><span style="background: #dc3545; color: white; padding: 0.25rem 0.75rem; border-radius: 4px; font-size: 0.8rem;">Error</span></div><p style="margin: 0; color: #721c24;">${response.error || 'Unknown error occurred'}</p>`;
            }
            content.appendChild(responseDiv);
        });

        content.querySelectorAll('.download-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const button = e.currentTarget;
                downloadGeneratedImage(button.dataset.url, button.dataset.filename);
            });
        });
        modal.style.display = 'flex';
    }

    function showAIGenerationError(errorMessage) {
        const modal = document.getElementById('ai-generation-modal');
        const content = document.getElementById('ai-generation-content');
        const title = document.getElementById('ai-generation-title');
        title.textContent = 'AI Image Generation - Error';
        content.innerHTML = `<div style="margin-bottom: 2rem; padding: 1.5rem; border: 2px solid #dc3545; border-radius: 12px; background: #f8d7da;"><div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;"><h5 style="margin: 0; color: #721c24;">Generation Failed</h5><span style="background: #dc3545; color: white; padding: 0.25rem 0.75rem; border-radius: 4px; font-size: 0.8rem;">Error</span></div><p style="margin: 0; color: #721c24;">${errorMessage}</p></div>`;
        modal.style.display = 'flex';
    }

    function downloadGeneratedImage(imageUrl, filename) {
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = filename;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    function updateAIPrompt(promptType = null) {
        if(!document.getElementById('ai-jewelry-tab')) return;
        if (promptType) currentPromptType = promptType;

        const prompt1Text = `Convert this jewelry sketch into a realistic 3D jewelry rendering. Keep the design. Show it as a finished <strong>${metalType.value}</strong> piece with <strong>${stoneType.value}</strong> in the highlighted areas and a <strong>${finish.value}</strong>. Ensure realistic textures and professional jewelry lighting.`;
        const prompt2Text = `Create a photorealistic image of a <strong>${jewelryType.value}</strong> based on this sketch attached. Make it look like a high-quality, real jewelry item made from <em>${materials.value}</em>, with intricate details, polished surfaces, and natural lighting on a neutral background. Style it as <strong>${styles.value}</strong> for reference in crafting the actual piece.`;
        const prompt3Text = `Convert this hand-drawn jewelry sketch into a detailed, realistic 3D design suitable for manufacturing. Maintain the original proportions, curves, and artistic style from the sketch. Show accurate gemstone placement, metal textures, and clasp/setting details. Use <strong>${metalType3.value}</strong> and <strong>${gemstoneType.value}</strong> as specified. Provide both front and side views for clarity, with dimensions of <strong>${sizeType.value}</strong> and a <strong>${finishType.value}</strong> surface finish.`;

        document.getElementById('prompt1-display').innerHTML = prompt1Text;
        document.getElementById('prompt2-display').innerHTML = prompt2Text;
        document.getElementById('prompt3-display').innerHTML = prompt3Text;
    }

    function updateMainPromptTextarea(promptType) {
        const aiPromptTextarea = document.getElementById('ai-prompt-textarea');
        if (!aiPromptTextarea) return;
        
        let promptText = '';
        let promptDisplay = null;
        
        if (promptType === 'prompt1') {
            promptDisplay = document.getElementById('prompt1-display');
            promptText = promptDisplay ? (promptDisplay.textContent || promptDisplay.innerText) : '';
        } else if (promptType === 'prompt2') {
            promptDisplay = document.getElementById('prompt2-display');
            promptText = promptDisplay ? (promptDisplay.textContent || promptDisplay.innerText) : '';
        } else if (promptType === 'prompt3') {
            promptDisplay = document.getElementById('prompt3-display');
            promptText = promptDisplay ? (promptDisplay.textContent || promptDisplay.innerText) : '';
        }
        
        if (promptText.trim()) {
            aiPromptTextarea.textContent = promptText;
            aiPromptTextarea.innerHTML = promptText;
            
            // Remove previous active state from all prompt displays
            document.querySelectorAll('[id$="-display"]').forEach(display => {
                display.style.borderColor = '#e9ecef';
                display.style.boxShadow = 'none';
            });
            
            // Add active state to current prompt display
            if (promptDisplay) {
                promptDisplay.style.borderColor = '#007bff';
                promptDisplay.style.boxShadow = '0 0 0 3px rgba(0, 123, 255, 0.25)';
            }
            
            // Show visual feedback (with fixed scroll issue)
            const promptNum = promptType.slice(-1);
            showNotification(`Prompt ${promptNum} selected and applied to main prompt!`, 'success');
        }
    }

    async function callAIAPIsForBox(selectedModels, imageFile, prompt) {
        const apiEndpoints = { 'chatgpt': `${window.API_BASE_URL}/chatgpt-v2/new`, 'gemini': `${window.API_BASE_URL}/gemini-v2/new`, 'qwen': `${window.API_BASE_URL}/qwen-v2/new`, 'nenobanana': `${window.API_BASE_URL}/nanobanana-v2/new`, 'flux': `${window.API_BASE_URL}/flux-v2/new` };
        const modelDisplayNames = { 'chatgpt': 'ChatGPT', 'gemini': 'Gemini', 'qwen': 'Qwen', 'nenobanana': 'NenoBanana', 'flux': 'Flux' };

        const apiPromises = selectedModels.map(async (model) => {
            try {
                const formData = new FormData();
                formData.append('file', imageFile); formData.append('prompt', prompt);
                const response = await fetch(apiEndpoints[model], { method: 'POST', body: formData, headers: { 'Authorization': `Bearer ${selectedToken}` } });
                if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    // New API format - JSON response with image_url or results array
                    const jsonResponse = await response.json();
                    console.log(`${model} API Response:`, jsonResponse);
                    
                    if (jsonResponse.status === 'success' && jsonResponse.image_url) {
                        // Single image response format
                        const imageUrl = `${window.API_BASE_URL}/${jsonResponse.image_url}`;
                        console.log(`Image URL for ${model}:`, imageUrl);
                        return { model: modelDisplayNames[model], success: true, data: imageUrl };
                    } else if (jsonResponse.status === 'completed' && jsonResponse.results && jsonResponse.results.length > 0) {
                        // Multiple results format (Hugging Face)
                        const results = jsonResponse.results.map(result => {
                            if (result.status === 'success' && result.image_path) {
                                // Convert backslashes to forward slashes for URL
                                const imagePath = result.image_path.replace(/\\/g, '/');
                                const imageUrl = `${window.API_BASE_URL}/${imagePath}`;
                                return {
                                    model_name: result.model_name,
                                    image_url: imageUrl,
                                    prompt: result.prompt,
                                    filename: result.filename
                                };
                            }
                            return null;
                        }).filter(result => result !== null);
                        
                        console.log(`Processed results for ${model}:`, results);
                        return { model: modelDisplayNames[model], success: true, data: results };
                    } else {
                        throw new Error(jsonResponse.message || 'Invalid API response format');
                    }
                } else if (contentType && contentType.startsWith('image/')) {
                    // Old API format - direct blob response
                    const blob = await response.blob();
                    return new Promise((resolve) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve({ model: modelDisplayNames[model], success: true, data: reader.result });
                        reader.readAsDataURL(blob);
                    });
                } else {
                    const result = await response.text();
                    return { model: modelDisplayNames[model], success: true, data: result };
                }
            } catch (error) {
                console.error(`Error calling ${model} API:`, error);
                let errorMessage = error.message;
                if (error.message.includes('fetch')) errorMessage = 'CORS Error: API not accessible. Check server config or use a CORS proxy.';
                return { model: modelDisplayNames[model], success: false, error: errorMessage };
            }
        });
        return await Promise.all(apiPromises);
    }
    
    function showLoadingDialog(selectedModels, promptType = '') {
        const dialog = document.getElementById('ai-response-dialog');
        const content = document.getElementById('ai-response-content');
        const title = document.getElementById('ai-response-title');
        
        title.textContent = promptType ? `AI Response Results - Prompt ${promptType.slice(-1)}` : 'AI Response Results';
        content.innerHTML = '';
        window.modelStartTimes = {};

        selectedModels.forEach((model) => {
            const modelDisplayNames = { 'chatgpt': 'ChatGPT', 'gemini': 'Gemini', 'qwen': 'Qwen', 'nenobanana': 'NenoBanana ', 'flux': 'Flux' };
            window.modelStartTimes[model] = Date.now();
            
            const responseDiv = document.createElement('div');
            responseDiv.id = `response-${model}`;
            responseDiv.style.cssText = 'margin-bottom: 2rem; padding: 1.5rem; border: 2px solid #e9ecef; border-radius: 12px; background-color: #f8f9fa; box-shadow: 0 2px 8px rgba(0,0,0,0.1);';
            responseDiv.innerHTML = `<h4 id="model-name-${model}" style="margin: 0 0 1rem 0; color: #ffc107;">${modelDisplayNames[model]} ⏳ Loading...</h4><div id="loading-content-${model}" style="background-color: white; padding: 1.5rem; border-radius: 8px; border: 1px solid #dee2e6; text-align: center; color: #6c757d; box-shadow: 0 1px 4px rgba(0,0,0,0.05);"><div class="ai-generation-loading" style="padding: 2rem 1rem;"><div class="loading-spinner" style="width: 40px; height: 40px; border: 3px solid #f3f3f3; border-top: 3px solid #007bff; border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: 1rem;"></div><p style="margin: 0.5rem 0; color: #495057; font-size: 1rem;">Processing your request...</p><p class="loading-subtitle" style="margin: 0.5rem 0; color: #6c757d; font-size: 0.9rem;">This may take a few moments</p><div id="timer-${model}" style="margin-top: 0.5rem; font-size: 0.8rem; color: #6c757d;">Elapsed: 0s</div></div></div>`;
            content.appendChild(responseDiv);
        });

        window.modelTimers = {};
        selectedModels.forEach((model) => {
            window.modelTimers[model] = setInterval(() => {
                const startTime = window.modelStartTimes[model];
                if (startTime) {
                    const elapsed = Date.now() - startTime;
                    const timerElement = document.getElementById(`timer-${model}`);
                    if (timerElement) timerElement.textContent = `Elapsed: ${formatResponseTime(elapsed)}`;
                }
            }, 100);
        });

        dialog.style.display = 'flex';
    }

    async function callAIAPIsRealtime(selectedModels, imageFile, prompt) {
        const apiEndpoints = { 'chatgpt': `${window.API_BASE_URL}/chatgpt-v2/new`, 'gemini': `${window.API_BASE_URL}/gemini-v2/new`, 'qwen': `${window.API_BASE_URL}/qwen-v2/new`, 'nenobanana': `${window.API_BASE_URL}/nanobanana-v2/new`, 'flux': `${window.API_BASE_URL}/flux-v2/new`};
        const modelDisplayNames = { 'chatgpt': 'ChatGPT', 'gemini': 'Gemini', 'qwen': 'Qwen', 'nenobanana': 'NenoBanana ', 'flux': 'Flux' };

        const apiPromises = selectedModels.map(async (model) => {
            const endpoint = apiEndpoints[model];
            if (!endpoint) { updateResponseUI(model, false, 'Unknown model', 0); return; }

            const startTime = Date.now();
            try {
                const formData = new FormData();
                formData.append('file', imageFile); formData.append('prompt', prompt);
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 300000);
                const response = await fetch(endpoint, { method: 'POST', body: formData, signal: controller.signal, headers: { 'Authorization': `Bearer ${selectedToken}` } });
                clearTimeout(timeoutId);

                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                
                const responseTime = Date.now() - startTime;
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    // New API format - JSON response with image_url or results array
                    const jsonResponse = await response.json();
                    console.log(`${model} API Response:`, jsonResponse);
                    
                    if (jsonResponse.status === 'success' && jsonResponse.image_url) {
                        // Single image response format
                        const imageUrl = `${window.API_BASE_URL}/${jsonResponse.image_url}`;
                        console.log(`Image URL for ${model}:`, imageUrl);
                        updateResponseUI(model, true, imageUrl, responseTime);
                    } else if (jsonResponse.status === 'completed' && jsonResponse.results && jsonResponse.results.length > 0) {
                        // Multiple results format (Hugging Face)
                        const results = jsonResponse.results.map(result => {
                            if (result.status === 'success' && result.image_path) {
                                // Convert backslashes to forward slashes for URL
                                const imagePath = result.image_path.replace(/\\/g, '/');
                                const imageUrl = `${window.API_BASE_URL}/${imagePath}`;
                                return {
                                    model_name: result.model_name,
                                    image_url: imageUrl,
                                    prompt: result.prompt,
                                    filename: result.filename
                                };
                            }
                            return null;
                        }).filter(result => result !== null);
                        
                        console.log(`Processed results for ${model}:`, results);
                        // For multiple results, display the first successful result
                        if (results.length > 0) {
                            updateResponseUI(model, true, results[0].image_url, responseTime);
                        } else {
                            throw new Error('No successful results found');
                        }
                    } else {
                        throw new Error(jsonResponse.message || 'Invalid API response format');
                    }
                } else if (contentType && contentType.startsWith('image/')) {
                    // Old API format - direct blob response
                    const blob = await response.blob();
                    const reader = new FileReader();
                    reader.onload = () => updateResponseUI(model, true, reader.result, responseTime);
                    reader.readAsDataURL(blob);
                } else {
                    const result = await response.text();
                    updateResponseUI(model, true, result, responseTime);
                }
            } catch (error) {
                const responseTime = Date.now() - startTime;
                console.error(`Error calling ${model} API:`, error);
                if (error.name === 'AbortError') updateResponseUI(model, false, 'Request timeout (5 minutes)', responseTime);
                else updateResponseUI(model, false, error.message, responseTime);
            }
        });
        await Promise.all(apiPromises);
    }

    function updateResponseUI(model, success, data, responseTime = 0) {
        const responseDiv = document.getElementById(`response-${model}`);
        if (!responseDiv) return;

        if (window.modelTimers && window.modelTimers[model]) {
            clearInterval(window.modelTimers[model]);
            delete window.modelTimers[model];
        }

        const modelDisplayNames = { 'chatgpt': 'ChatGPT', 'gemini': 'Gemini', 'qwen': 'Qwen', 'nenobanana': 'NenoBanana', 'flux': 'Flux' };
        const modelName = responseDiv.querySelector('h4');
        const content = responseDiv.querySelector('div:last-child');
        
        modelName.style.color = success ? '#28a745' : '#dc3545';
        const timeText = responseTime > 0 ? ` (${formatResponseTime(responseTime)})` : '';
        modelName.textContent = `${modelDisplayNames[model]} ${success ? '✓' : '✗'}${timeText}`;
        content.innerHTML = '';

        if (success) {
            console.log(`updateResponseUI for ${model}:`, { data, isImage: isImageData(data) });
            if (isImageData(data)) {
                console.log(`Displaying image for ${model}:`, data);
                displayImageResponse(content, data, responseTime);
            } else {
                console.log(`Displaying text for ${model}:`, data);
                displayTextResponse(content, data, responseTime);
            }
        } else {
            displayErrorResponse(content, data, responseTime);
        }
    }

    function isImageData(data) {
        if (typeof data === 'string') {
            // Check for base64 image data
            if (data.startsWith('data:image/') || data.startsWith('/9j/') || data.startsWith('iVBORw0KGgo')) return true;
            // Check for HTTP/HTTPS URLs with image extensions
            if (data.startsWith('http://') || data.startsWith('https://')) {
                if (data.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i)) return true;
            }
            // Check for relative URLs with image extensions
            if (data.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i)) return true;
        }
        return false;
    }
    
    function formatResponseTime(time) {
        if (time < 1000) return `${time}ms`;
        if (time < 60000) return `${(time / 1000).toFixed(1)}s`;
        return `${Math.floor(time / 60000)}m ${Math.floor((time % 60000) / 1000)}s`;
    }

    function displayImageResponse(content, data, responseTime = 0) {
        content.style.textAlign = 'center'; content.style.padding = '1rem';
        let imageSrc = data;
        if (data.startsWith('/9j/') || data.startsWith('iVBORw0KGgo')) {
            imageSrc = `data:image/${data.startsWith('/9j/') ? 'jpeg' : 'png'};base64,${data}`;
        }
        content.innerHTML = `<img src="${imageSrc}" style="max-width: 100%; max-height: 400px; border-radius: 12px; box-shadow: 0 8px 16px rgba(0,0,0,0.15); margin: 0.5rem 0; border: 2px solid #e9ecef;"><div style="margin-top: 0.5rem; font-size: 0.8rem; color: #6c757d;">Generated in ${formatResponseTime(responseTime)}</div><button class="download-btn" style="margin-top: 1rem; padding: 0.75rem 2rem; background: #007bff; color: white; border: none; border-radius: 8px; cursor: pointer; display: block; margin: 1rem auto 0 auto; font-weight: 500;">Download Image</button>`;
        content.querySelector('.download-btn').onclick = () => downloadGeneratedImage(imageSrc, `ai-response-${Date.now()}.jpg`);
    }
    
    function displayTextResponse(content, data, responseTime = 0) {
        content.style.cssText = 'text-align: left; font-family: monospace; font-size: 0.9rem; white-space: pre-wrap; max-height: 300px; overflow-y: auto; color: #495057;';
        content.textContent = data;
        if (responseTime > 0) {
            const timeInfo = document.createElement('div');
            timeInfo.style.cssText = 'margin-top: 0.5rem; font-size: 0.8rem; color: #6c757d; font-family: inherit;';
            timeInfo.textContent = `Response time: ${formatResponseTime(responseTime)}`;
            content.appendChild(timeInfo);
        }
    }
    
    function displayErrorResponse(content, data, responseTime = 0) {
        content.style.cssText = 'text-align: left; font-family: monospace; font-size: 0.9rem; color: #dc3545;';
        content.textContent = `Error: ${data}`;
        if (responseTime > 0) {
            const timeInfo = document.createElement('div');
            timeInfo.style.cssText = 'margin-top: 0.5rem; font-size: 0.8rem; color: #6c757d; font-family: inherit;';
            timeInfo.textContent = `Failed after: ${formatResponseTime(responseTime)}`;
            content.appendChild(timeInfo);
        }
    }

    if(aiSendBtn) aiSendBtn.addEventListener('click', async () => {
        if (selectedAIModels.length === 0) { alert('Please select at least one AI model.'); return; }
        if (!uploadedAIImage) { alert('Please upload an image first.'); return; }
        const prompt = aiPromptTextarea.textContent || aiPromptTextarea.innerText;
        if (!prompt.trim()) { alert('Please enter a prompt.'); return; }

        aiSendBtn.textContent = 'Processing...'; aiSendBtn.disabled = true;
        try {
            showLoadingDialog(selectedAIModels);
            await callAIAPIsRealtime(selectedAIModels, uploadedAIImage, prompt);
        } catch (error) {
            console.error('Error calling AI APIs:', error);
            alert('Error processing request. Please try again.');
        } finally {
            aiSendBtn.textContent = 'Create Jewelry Using AI'; aiSendBtn.disabled = false;
        }
    });

    const aiResponseDialog = document.getElementById('ai-response-dialog');
    if(aiResponseDialog) {
        document.getElementById('close-response-dialog').addEventListener('click', () => {
            if (window.modelTimers) { Object.values(window.modelTimers).forEach(timer => clearInterval(timer)); window.modelTimers = {}; }
            aiResponseDialog.style.display = 'none';
        });
        aiResponseDialog.addEventListener('click', (e) => {
            if (e.target.id === 'ai-response-dialog') {
                if (window.modelTimers) { Object.values(window.modelTimers).forEach(timer => clearInterval(timer)); window.modelTimers = {}; }
                aiResponseDialog.style.display = 'none';
            }
        });
    }

    // Keyword Search page functionality
    const keywordDropZone = document.getElementById('keyword-drop-zone');
    const keywordImageInput = document.getElementById('keyword-image-input');
    const keywordImagePreview = document.getElementById('keyword-image-preview');
    const keywordPreviewImg = document.getElementById('keyword-preview-img');

    // Note: Click and drag/drop handling for keywordDropZone is now managed in keyword.html
    // to avoid duplicate event listeners and ensure consistent behavior


    // Initialize the correct tab if on index.html
    if (document.getElementById('image-tab')) {
        switchTab('image');
    }
    // Initialize AI prompt if on ai-jewelry.html
    if (document.getElementById('ai-jewelry-tab')) {
        updateAIPrompt();
        
        // Add click functionality to prompt displays
        const prompt1Display = document.getElementById('prompt1-display');
        const prompt2Display = document.getElementById('prompt2-display');
        const prompt3Display = document.getElementById('prompt3-display');
        const aiPromptTextarea = document.getElementById('ai-prompt-textarea');
        
        if (prompt1Display && aiPromptTextarea) {
            prompt1Display.addEventListener('click', () => {
                updateMainPromptTextarea('prompt1');
            });
        }
        
        if (prompt2Display && aiPromptTextarea) {
            prompt2Display.addEventListener('click', () => {
                updateMainPromptTextarea('prompt2');
            });
        }
        
        if (prompt3Display && aiPromptTextarea) {
            prompt3Display.addEventListener('click', () => {
                updateMainPromptTextarea('prompt3');
            });
        }

        // Add event listeners to prevent event bubbling for interactive elements
        const preventBubbling = (selector) => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                element.addEventListener('click', (e) => {
                    e.stopPropagation();
                });
            });
        };

        // Prevent bubbling for dropdowns and buttons
        preventBubbling('select');
        preventBubbling('button');
        preventBubbling('input');
    }
});

// Function to handle entire prompt box selection
function selectPromptBox(promptType) {
    updateMainPromptTextarea(promptType);
    
    // Add visual feedback to the entire box
    const allBoxes = document.querySelectorAll('.control-box');
    allBoxes.forEach(box => {
        box.classList.remove('active-prompt-box');
        box.style.borderColor = '#e9ecef';
        box.style.backgroundColor = '#f8f9fa';
    });
    
    const activeBox = document.getElementById(promptType + '-box');
    if (activeBox) {
        activeBox.classList.add('active-prompt-box');
        activeBox.style.borderColor = '#007bff';
        activeBox.style.backgroundColor = '#f1f3f4';
    }
}

