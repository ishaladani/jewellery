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
    const textSearchButton = document.getElementById('text-search-button');
    const imageSearchButton = document.getElementById('image-search-button');
    const fixedSearchButton = document.getElementById('fixed-search-button');
    const copyNavigateButton = document.getElementById('copy-navigate-button');
    const resultsContainer = document.getElementById('results-container');
    const resultsSection = document.getElementById('results-section');
    const resultsCount = document.getElementById('results-count');
    const resultsPagination = document.getElementById('results-pagination');
    const resultsPrevBtn = document.getElementById('results-prev');
    const resultsNextBtn = document.getElementById('results-next');
    const mainModelImage = document.getElementById('main-model-image');
    const modelPlaceholder = document.getElementById('model-placeholder');
    const modelPrevBtn = document.getElementById('model-prev');
    const modelNextBtn = document.getElementById('model-next');
    
    // Jewelry inpainting modal elements
    const jewelryModal = document.getElementById('jewelry-inpainting-modal');
    const jewelryModalCloseBtn = document.getElementById('jewelry-modal-close-btn');
    const jewelryModalCloseButton = document.getElementById('jewelry-modal-close-button');
    const jewelryLoading = document.getElementById('jewelry-loading');
    const jewelryResultContent = document.getElementById('jewelry-result-content');
    const jewelryResultImage = document.getElementById('jewelry-result-image');
    const jewelryError = document.getElementById('jewelry-error');
    const jewelryDownloadBtn = document.getElementById('jewelry-download-btn');
    const fileNameSpan = document.getElementById('file-name');
    const dropZone = document.getElementById('drop-zone');
    const currentQueryDiv = document.getElementById('current-query');
    const queryTextSpan = document.getElementById('query-text');

    // Tab content elements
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

    // Search Results Modal elements
    const searchResultsModal = document.getElementById('search-results-modal');
    const searchResultsCloseBtn = document.getElementById('search-results-close-btn');
    const searchResultsCloseButton = document.getElementById('search-results-close-button');
    const searchResultsGridContainer = document.getElementById('search-results-grid-container');

    // State variables
    let currentResults = [];
    let currentImageIndex = 0;
    
    // Pagination variables
    let currentPage = 1;
    let itemsPerPage = 5;
    let totalPages = 1;
    
    // Model image variables
    let currentModelImages = [];
    let currentModelIndex = 0;
    let currentCategory = '';
    let searchSettings = {
        image: { quantity: 10, accuracy: 50 },
        text: { quantity: 10, accuracy: 50 },
    };
    let imageHistory = [];
    let currentHistoryIndex = -1;
    let currentEditedBlob = null;
    let editorCtx = editorCanvas ? editorCanvas.getContext('2d') : null;
    let cropBox = { x: 50, y: 50, width: 200, height: 200 };
    let isDragging = false, isResizing = false, resizeHandle = null, lastMousePos = { x: 0, y: 0 }, dragOffset = { x: 0, y: 0 };
    const HANDLE_SIZE = 8, MIN_CROP_SIZE = 30;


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

    function initializeUI() {
        // This function sets the initial UI state. 
        // Since there are no clickable tabs, we just ensure the text search is the default.
        tabContents.forEach(content => content.classList.toggle('active', content.id === `text-tab`));

        // The controls-panel containing both buttons is hidden by default. 
        // We rely on the unified text search bar and the image search functionality tied to the image upload.
        // If you want to show the generic buttons, you would un-hide 'controls-panel'.
    }
    
    // On page load, initialize the UI
    initializeUI();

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

    if(imageSearchButton) imageSearchButton.addEventListener('click', async () => {
        let fileToSend;
        if (currentEditedBlob) fileToSend = currentEditedBlob;
        else if (imageInput.files[0]) fileToSend = imageInput.files[0];
        else { alert('Please select an image first.'); return; }
        
        imageSearchButton.disabled = true;
        imageSearchButton.textContent = 'Searching...';
        try {
            const formData = new FormData();
            formData.append('file', fileToSend);
            const { quantity, accuracy } = searchSettings.image;
            const url = `${window.API_BASE_URL}/search/image?top_k=20&min_percent=${accuracy}`;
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
    });

    function displaySearchResultsGrid(data) {
        searchResultsGridContainer.innerHTML = '';
        if (data && data.length > 1) {
            const trimmedData = data.slice(1, 22);
            trimmedData.forEach((hit, index) => {
                const gridItem = document.createElement('div');
                gridItem.className = 'search-result-grid-item';

                const img = document.createElement('img');
                img.src = `${window.API_BASE_URL}/${hit.image_path}`;
                img.alt = hit.title || 'Jewelry image';
                img.className = 'search-result-grid-image';
                img.onerror = function () { this.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjZjhmOWZhIi8+CjxwYXRoIGQ9Im0xNSAxNSAzMCAzMG0wLTMwLTMwIDMwIiBzdHJva2U9IiM2Yzc1N2QiIHN0cm9rZS13aWR0aD0iMiIvPgo8L3N2Zz4K'; };

                const details = document.createElement('div');
                details.className = 'search-result-grid-details';
                
                gridItem.append(img, details);
                gridItem.addEventListener('click', () => applyJewelryToModel(hit));
                gridItem.addEventListener('dblclick', async () => await selectImageAsCurrent(hit));
                searchResultsGridContainer.appendChild(gridItem);
            });
        } else {
            searchResultsGridContainer.innerHTML = '<div style="padding: 2rem; text-align: center; color: #6c757d;">No results found.</div>';
        }
    }
    
    // Handle both the original and inline text search buttons
    const textSearchButtonInline = document.getElementById('text-search-button-inline');
    
    const handleTextSearch = async () => {
        const query = textQuery.value.trim();
        if (!query) { alert('Please enter a search query.'); return; }
        
        // Disable both buttons during search
        if (textSearchButton) textSearchButton.disabled = true;
        if (textSearchButtonInline) textSearchButtonInline.disabled = true;
        if (textSearchButton) textSearchButton.textContent = 'Checking spelling...';
        if (textSearchButtonInline) textSearchButtonInline.textContent = 'Checking spelling...';
        
        // Add a small delay to show the checking message
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const corrections = checkSpelling(query);
        if (corrections.size > 0) {
            const correctedText = generateSentenceCorrection(query, corrections);
            
            let suggestionMessage = `Spell check suggestions found:\n\nOriginal: "${query}"\nSuggested: "${correctedText}"\n\nDetected issues:\n`;
            
            for (const [misspelled, suggestions] of corrections) {
                suggestionMessage += `• "${misspelled}" → "${suggestions[0]}"\n`;
            }
            
            suggestionMessage += `\nClick OK to use the suggested text, or Cancel to search with your original text.`;
            
            const userChoice = confirm(suggestionMessage);
            
            if (userChoice) {
                textQuery.value = correctedText;
                showNotification(`Text corrected: "${query}" → "${correctedText}"`, 'success');
            }
        }
        
        const finalQuery = textQuery.value.trim();
        if (textSearchButton) textSearchButton.textContent = 'Searching...';
        if (textSearchButtonInline) textSearchButtonInline.textContent = 'Searching...';
        
        try {
            const formData = new FormData();
            formData.append('query', finalQuery);
            formData.append('top_k', searchSettings.text.quantity);
            formData.append('min_percent', searchSettings.text.accuracy);
            const response = await fetch(`${window.API_BASE_URL}/search/text`, { method: 'POST', body: formData, headers: { 'Authorization': `Bearer ${selectedToken}` } });
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            const data = await response.json();
            displayTextSearchResults(data, finalQuery);
        } catch (error) {
            console.error('Search Error:', error);
            resultsContainer.innerHTML = '<p>An error occurred during the search.</p>';
        } finally {
            if (textSearchButton) {
                textSearchButton.disabled = false;
                textSearchButton.textContent = 'Search by Description';
            }
            if (textSearchButtonInline) {
                textSearchButtonInline.disabled = false;
                textSearchButtonInline.textContent = 'Search by Description';
            }
        }
    };
    
    if (textSearchButton) textSearchButton.addEventListener('click', handleTextSearch);
    if (textSearchButtonInline) textSearchButtonInline.addEventListener('click', handleTextSearch);

    function displaySearchResults(data) {
        const fileName = currentEditedBlob ? 'Edited Image' : (imageInput.files[0] ? imageInput.files[0].name : 'Image');
        queryTextSpan.innerHTML = `<strong>Image:</strong> ${fileName}`;
        renderResults(data);
    }

    function displayTextSearchResults(data, query) {
        queryTextSpan.innerHTML = `<strong>Text:</strong> "<em>${query}</em>"`;
        renderResults(data);
    }
    
    function renderResults(data, emptyMessage = 'No similar images found. Try adjusting the search accuracy.') {
        currentResults = data;
        currentPage = 1;

        if (data && data.length > 0) {
            totalPages = Math.ceil(data.length / itemsPerPage);
            updateResultsDisplay();
            displayModelImage(data);
            resultsSection.style.display = 'block';
            currentQueryDiv.style.display = 'block';
        } else {
            resultsContainer.innerHTML = `<p style="text-align: center; color: #6c757d; padding: 2rem;">${emptyMessage}</p>`;
            hideModelImage();
            resultsSection.style.display = 'none';
            currentQueryDiv.style.display = 'block';
        }
        
        resultsContainer.scrollIntoView({ behavior: 'smooth' });
    }
    
    function updateResultsDisplay() {
        resultsContainer.innerHTML = '';
        
        if (!currentResults || currentResults.length === 0) {
            return;
        }
        
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = Math.min(startIndex + itemsPerPage, currentResults.length);
        const pageData = currentResults.slice(startIndex, endIndex);
        
        resultsCount.textContent = `${currentResults.length} results`;
        resultsPagination.textContent = `Page ${currentPage} of ${totalPages}`;
        
        resultsPrevBtn.disabled = currentPage === 1;
        resultsNextBtn.disabled = currentPage === totalPages;
        
        pageData.forEach((hit) => {
            const resultItem = document.createElement('div');
            resultItem.className = 'result-item';
            resultItem.addEventListener('click', () => applyJewelryToModel(hit));

            const img = document.createElement('img');
            // const imageName = hit.image_path.split(/[\\/]/).pop();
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
            
            let detailsHtml = '';
            if (hit.title && hit.title !== hit.sku) detailsHtml += `<p class="product-title">${hit.title}</p>`;
            details.innerHTML = detailsHtml;

            resultItem.append(img, details);
            resultsContainer.appendChild(resultItem);
        });
    }
    
    function displayModelImage(data) {
        const modelImagesByCategory = {
            'ring': ['images/RingModel/1.jpg', 'images/RingModel/2.jpg', 'images/RingModel/3.jpg', 'images/RingModel/4.jpg', 'images/RingModel/5.jpg', 'images/RingModel/6.jpg', 'images/RingModel/7.jpg', 'images/RingModel/8.jpg', 'images/RingModel/9.jpg', 'images/RingModel/10.jpg', 'images/RingModel/11.jpg', 'images/RingModel/12.jpg'],
            'necklace': ['images/NecklaceModel/1.jpg', 'images/NecklaceModel/2.jpg', 'images/NecklaceModel/3.jpg', 'images/NecklaceModel/4.jpg', 'images/NecklaceModel/5.jpg', 'images/NecklaceModel/6.jpg', 'images/NecklaceModel/7.jpeg', 'images/NecklaceModel/8.jpg', 'images/NecklaceModel/9.jpg', 'images/NecklaceModel/10.jpg', 'images/NecklaceModel/11.jpg', 'images/NecklaceModel/12.jpg', 'images/NecklaceModel/13.jpg', 'images/NecklaceModel/14.jpg', 'images/NecklaceModel/15.jpg', 'images/NecklaceModel/16.jpg', 'images/NecklaceModel/17.jpg', 'images/NecklaceModel/18.jpg', 'images/NecklaceModel/19.jpg'],
            'earring': ['images/EarringsModel/1.jpg', 'images/EarringsModel/2.jpg', 'images/EarringsModel/3.jpg', 'images/EarringsModel/4.jpg', 'images/EarringsModel/5.jpg', 'images/EarringsModel/6.jpg', 'images/EarringsModel/7.jpg', 'images/EarringsModel/8.jpg'],
            'bridal': ['images/BridalModel/1.jpg', 'images/BridalModel/2.jpg', 'images/BridalModel/3.jpg', 'images/BridalModel/4.jpg', 'images/BridalModel/5.jpg', 'images/BridalModel/6.jpg', 'images/BridalModel/7.jpg', 'images/BridalModel/8.jpg'],
            'pendant': ['images/pendant/1.jpg', 'images/pendant/2.jpg', 'images/pendant/3.jpg', 'images/pendant/4.jpg'],
            'bangles': ['images/bangles/1.jpg', 'images/bangles/2.jpg'],
            'common': ['images/CommanModel/1.jpg', 'images/CommanModel/2.jpg', 'images/CommanModel/3.jpg', 'images/CommanModel/4.jpg']
        };
        
        let category = detectJewelryCategory(data);
        
        if (modelImagesByCategory[category]) {
            currentCategory = category;
            currentModelImages = modelImagesByCategory[category];
            currentModelIndex = 0;
            
            showModelImage();
            showModelNavigation();
        } else {
            hideModelImage();
            hideModelNavigation();
        }
    }
    
    function showModelImage() {
        if (currentModelImages.length > 0 && mainModelImage && modelPlaceholder) {
            const relativeModelPath = currentModelImages[currentModelIndex];
            
            mainModelImage.classList.add('loading');
            
            // Use fixed-size canvas rendering for consistent display
            resizeImageToFixedSize(relativeModelPath, 400, 400, 0.9)
                .then((resizedUrl) => {
                    mainModelImage.src = resizedUrl;
                    mainModelImage.style.display = 'block';
                    mainModelImage.classList.remove('loading');
                    modelPlaceholder.style.display = 'none';
                    
                    // Set fixed dimensions for consistent display
                    mainModelImage.style.width = '400px';
                    mainModelImage.style.height = '400px';
                    mainModelImage.style.maxWidth = '100%';
                    mainModelImage.style.maxHeight = '100%';
                    mainModelImage.style.objectFit = 'contain';
                    mainModelImage.style.objectPosition = 'center';
                    mainModelImage.style.borderRadius = '8px';
                    mainModelImage.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                    
                    console.log('Model image resized and loaded successfully');
                })
                .catch((error) => {
                    console.warn('Failed to resize image, using original:', error);
                    // Fallback to original image if resizing fails
                    const tempImage = new Image();
                    tempImage.onload = function() {
                        mainModelImage.src = relativeModelPath;
                        mainModelImage.style.display = 'block';
                        mainModelImage.classList.remove('loading');
                        modelPlaceholder.style.display = 'none';
                        mainModelImage.style.width = '100%';
                        mainModelImage.style.height = '100%';
                        mainModelImage.style.objectFit = 'cover';
                        mainModelImage.style.objectPosition = 'center';
                    };
                    
                    tempImage.onerror = function() {
                        mainModelImage.classList.remove('loading');
                        if (currentModelIndex < currentModelImages.length - 1) {
                            currentModelIndex++;
                            showModelImage();
                        } else {
                            hideModelImage();
                        }
                    };
                    
                    tempImage.src = relativeModelPath;
                });
        }
    }
    
    function showModelNavigation() {
        if (modelPrevBtn && modelNextBtn && currentModelImages.length > 1) {
            modelPrevBtn.style.display = 'flex';
            modelNextBtn.style.display = 'flex';
        } else if (modelPrevBtn && modelNextBtn) {
            modelPrevBtn.style.display = 'none';
            modelNextBtn.style.display = 'none';
        }
    }
    
    function hideModelNavigation() {
        if (modelPrevBtn && modelNextBtn) {
            modelPrevBtn.style.display = 'none';
            modelNextBtn.style.display = 'none';
        }
    }
    
    function showPreviousModelImage() {
        if (currentModelImages.length > 0) {
            currentModelIndex = (currentModelIndex - 1 + currentModelImages.length) % currentModelImages.length;
            showModelImage();
        }
    }
    
    function showNextModelImage() {
        if (currentModelImages.length > 0) {
            currentModelIndex = (currentModelIndex + 1) % currentModelImages.length;
            showModelImage();
        }
    }
    
    function detectJewelryCategory(data) {
        const categorySelectUnified = document.getElementById('category-select-unified');
        if (categorySelectUnified && categorySelectUnified.value) {
            const selectedCategory = categorySelectUnified.value.toLowerCase();
            if (selectedCategory.includes('ring')) return 'ring';
            if (selectedCategory.includes('necklace')) return 'necklace';
            if (selectedCategory.includes('earring')) return 'earring';
            if (selectedCategory.includes('bridal')) return 'bridal';
            if (selectedCategory.includes('pendant')) return 'pendant';
            if (selectedCategory.includes('bangles')) return 'bangles';
            if (selectedCategory.includes('common')) return 'common';
        }
        
        if (data && data.length > 0) {
            for (let item of data) {
                const searchText = `${item.sku || ''} ${item.title || ''} ${item.image_path || ''}`.toLowerCase();
                
                if (searchText.includes('ring') || searchText.includes('band')) return 'ring';
                if (searchText.includes('necklace') || searchText.includes('chain')) return 'necklace';
                if (searchText.includes('pendant')) return 'pendant';
                if (searchText.includes('earring') || searchText.includes('stud') || searchText.includes('hoop')) return 'earring';
                if (searchText.includes('bangles') || searchText.includes('bangle') || searchText.includes('bracelet')) return 'bangles';
                if (searchText.includes('bridal') || searchText.includes('wedding') || searchText.includes('engagement')) return 'bridal';
            }
        }
        
        const textQuery = document.getElementById('text-query');
        if (textQuery && textQuery.value) {
            const queryText = textQuery.value.toLowerCase();
            if (queryText.includes('ring')) return 'ring';
            if (queryText.includes('necklace') || queryText.includes('chain')) return 'necklace';
            if (queryText.includes('pendant')) return 'pendant';
            if (queryText.includes('earring')) return 'earring';
            if (queryText.includes('bangles') || queryText.includes('bracelet')) return 'bangles';
            if (queryText.includes('bridal') || queryText.includes('wedding')) return 'bridal';
        }
        
        return 'common';
    }
    
    function hideModelImage() {
        if (mainModelImage && modelPlaceholder) {
            mainModelImage.style.display = 'none';
            modelPlaceholder.style.display = 'flex';
        }
        hideModelNavigation();
    }
    
    // Jewelry inpainting functionality
    function getJewelryPrompt(category) {
        const prompts = {
            'ring': 'Inpaint the ring from the second image onto the first image. Place the ring naturally on the person\'s finger, ensuring a seamless and photorealistic composite that matches the lighting and perspective.',
            'necklace': 'Inpaint the necklace from the second image onto the first image. Place the necklace naturally around the person\'s neck, ensuring a seamless and photorealistic composite that matches the lighting and perspective.',
            'earring': 'Inpaint the earrings from the second image onto the first image. Place the earrings naturally on the person\'s ears, ensuring a seamless and photorealistic composite that matches the lighting and perspective.',
            'bridal': 'Inpaint the bridal jewelry from the second image onto the first image. Place the jewelry naturally on the person in appropriate locations (neck, ears, etc.), ensuring a seamless and photorealistic composite that matches the lighting and perspective.',
            'pendant': 'Inpaint the pendant from the second image onto the first image. Place the pendant naturally around the person\'s neck, ensuring a seamless and photorealistic composite that matches the lighting and perspective.',
            'bangles': 'Inpaint the bangles from the second image onto the first image. Place the bangles naturally on the person\'s wrists, ensuring a seamless and photorealistic composite that matches the lighting and perspective.',
            'common': 'Inpaint the jewelry from the second image onto the first image. Analyze the jewelry type and place it in the appropriate location on the person, ensuring a seamless and photorealistic composite that matches the lighting and perspective.'
        };
        
        return prompts[category] || prompts['common'];
    }
    
    async function applyJewelryToModel(jewelryItem) {
        if (!mainModelImage || mainModelImage.style.display === 'none') {
            alert('Please select a jewelry category first to display a model image.');
            return;
        }
        
        showJewelryModal();
        showJewelryLoading();
        
        try {
            // const jewelryImageName = jewelryItem.image_path.split(/[\\/]/).pop();
            const apiJewelryImageUrl = `${window.API_BASE_URL}/${jewelryItem.image_path}`;
            
            const prompt = getJewelryPrompt(currentCategory);
            
            console.log('Converting model image to blob:', mainModelImage.src);
            const modelImageBlob = await getImageAsBlob(mainModelImage.src);
            console.log('Model image blob created successfully');
            
            const formData = new FormData();
            formData.append('file1', modelImageBlob, 'model.jpg');
            
            let jewelryImageBlob;
            const corsProxies = [ 'https://cors-anywhere.herokuapp.com/', 'https://api.allorigins.win/raw?url=', 'https://corsproxy.io/?', '' ];
            let fetchSuccess = false;
            
            for (let proxy of corsProxies) {
                const fetchUrl = proxy ? proxy + encodeURIComponent(apiJewelryImageUrl) : apiJewelryImageUrl;
                try {
                    const jewelryResponse = await fetch(fetchUrl,{headers: { 'Authorization': `Bearer ${selectedToken}` }});
                    if (!jewelryResponse.ok) throw new Error(`HTTP ${jewelryResponse.status}`);
                    jewelryImageBlob = await jewelryResponse.blob();
                    if (jewelryImageBlob.size === 0 || !jewelryImageBlob.type.startsWith('image/')) throw new Error('Invalid image data received');
                    fetchSuccess = true;
                    break;
                } catch (error) {
                    console.warn(`Fetch via ${proxy || 'direct'} failed:`, error.message);
                }
            }

            if (!fetchSuccess) {
                throw new Error('All methods to fetch the jewelry image failed due to CORS or network issues.');
            }
            
            formData.append('file2', jewelryImageBlob, 'jewelry.jpg');
            formData.append('prompt', prompt);
            
            const selectedEndpoint = window.selectedApiEndpoint || 'nanobanana-v3/new';
            const response = await fetch(`${window.API_BASE_URL}/${selectedEndpoint}`, {
                method: 'POST',
                body: formData,
                headers: { 'Authorization': `Bearer ${selectedToken}` }
            });
            
            if (!response.ok) throw new Error(`API Error: ${response.status} ${response.statusText}`);
            
            // Handle different response types based on the API endpoint
            let imageUrl;
            const contentType = response.headers.get('content-type');
            
            if ((selectedEndpoint.includes('/new') && !selectedEndpoint.includes('flux-kontext')) || contentType?.includes('application/json')) {
                // New API returns JSON with image path
                const responseData = await response.json();
                console.log('API Response Data:', responseData);
                
                if (responseData.image_path || responseData.image_url || responseData.url) {
                    // Prioritize image_url over image_path since image_url is usually the correct accessible path
                    const imagePath = responseData.image_url || responseData.image_path || responseData.url;
                    
                    // If the path is relative, prepend the API base URL
                    if (imagePath.startsWith('prompt_images/') || imagePath.startsWith('data/')) {
                        imageUrl = `${window.API_BASE_URL}/${imagePath}`;
                        console.log('Constructed full image URL:', imageUrl);
                    } else if (imagePath.startsWith('http')) {
                        // If it's already a full URL, use it directly
                        imageUrl = imagePath;
                        console.log('Using full image URL:', imageUrl);
                    } else {
                        // Default case - prepend API base URL
                        imageUrl = `${window.API_BASE_URL}/${imagePath}`;
                        console.log('Constructed image URL with API base:', imageUrl);
                    }
                } else {
                    throw new Error('No image path found in API response');
                }
            } else {
                // Old API returns blob data
                const imageBlob = await response.blob();
                imageUrl = URL.createObjectURL(imageBlob);
                console.log('Using blob URL from API response');
            }
            
            if (jewelryLoading) jewelryLoading.style.display = 'none';
            if (jewelryError) jewelryError.style.display = 'none';
            
            if (jewelryResultContent) {
                jewelryResultContent.style.display = 'flex';
                jewelryResultContent.innerHTML = `<img src="${imageUrl}" alt="Generated jewelry application" style="max-width: 100%; max-height: 75vh; border-radius: 8px;">`;
            }
            
            if (jewelryDownloadBtn) {
                jewelryDownloadBtn.style.display = 'inline-block';
                jewelryDownloadBtn.onclick = async () => {
                    try {
                        // If it's a URL path, fetch the image first
                        if (imageUrl.startsWith('http')) {
                            const response = await fetch(imageUrl, {headers: { 'Authorization': `Bearer ${selectedToken}` }});
                            const blob = await response.blob();
                            const blobUrl = URL.createObjectURL(blob);
                            
                            const link = document.createElement('a');
                            link.href = blobUrl;
                            link.download = 'applied-jewelry.png';
                            link.click();
                            
                            // Clean up the blob URL
                            setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
                        } else {
                            // If it's already a blob URL, use it directly
                    const link = document.createElement('a');
                    link.href = imageUrl;
                    link.download = 'applied-jewelry.png';
                    link.click();
                        }
                    } catch (error) {
                        console.error('Download failed:', error);
                        alert('Failed to download image. Please try again.');
                    }
                };
            }
            
        } catch (error) {
            console.error('Jewelry inpainting error:', error);
            showJewelryError(error.message || 'Failed to apply jewelry. Please try again.');
        }
    }
    
    // Function to resize image to fixed dimensions using canvas
    function resizeImageToFixedSize(imageUrl, targetWidth = 400, targetHeight = 400, quality = 0.9) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            img.onload = function() {
                try {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    
                    // Set canvas dimensions to target size
                    canvas.width = targetWidth;
                    canvas.height = targetHeight;
                    
                    // Calculate scaling to maintain aspect ratio
                    const imgAspect = img.naturalWidth / img.naturalHeight;
                    const canvasAspect = targetWidth / targetHeight;
                    
                    let drawWidth, drawHeight, offsetX = 0, offsetY = 0;
                    
                    if (imgAspect > canvasAspect) {
                        // Image is wider than target aspect ratio
                        drawHeight = targetHeight;
                        drawWidth = drawHeight * imgAspect;
                        offsetX = (targetWidth - drawWidth) / 2;
                    } else {
                        // Image is taller than target aspect ratio
                        drawWidth = targetWidth;
                        drawHeight = drawWidth / imgAspect;
                        offsetY = (targetHeight - drawHeight) / 2;
                    }
                    
                    // Fill background with white
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, targetWidth, targetHeight);
                    
                    // Draw the image centered
                    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
                    
                    // Convert to blob
                    canvas.toBlob((blob) => {
                        if (blob) {
                            const resizedUrl = URL.createObjectURL(blob);
                            resolve(resizedUrl);
                        } else {
                            reject(new Error('Failed to resize image'));
                        }
                    }, 'image/jpeg', quality);
                    
                } catch (error) {
                    reject(error);
                }
            };
            
            img.onerror = function() {
                reject(new Error('Failed to load image for resizing'));
            };
            
            img.src = imageUrl;
        });
    }

    async function getImageAsBlob(imageUrl) {
        try {
            // If the imageUrl is already a data URL or blob URL, return it directly
            if (imageUrl.startsWith('data:') || imageUrl.startsWith('blob:')) {
                const response = await fetch(imageUrl, {headers: { 'Authorization': `Bearer ${selectedToken}` }});
                return await response.blob();
            }
            
            // For local images (relative paths or localhost URLs), use the existing DOM image element
            if (imageUrl.startsWith('images/') || imageUrl.startsWith('./images/') || imageUrl.includes('127.0.0.1') || imageUrl.includes('localhost')) {
                // Use the existing mainModelImage element if it's the same URL
                if (mainModelImage && mainModelImage.src === imageUrl) {
                    return new Promise((resolve, reject) => {
                        try {
                            const canvas = document.createElement('canvas');
                            const ctx = canvas.getContext('2d');
                            canvas.width = mainModelImage.naturalWidth;
                            canvas.height = mainModelImage.naturalHeight;
                            ctx.drawImage(mainModelImage, 0, 0);
                            canvas.toBlob((blob) => {
                                if (blob) {
                                    resolve(blob);
                                } else {
                                    reject(new Error('Failed to convert image to blob'));
                                }
                            }, 'image/jpeg', 0.9);
                        } catch (canvasError) {
                            console.warn('Canvas conversion failed, trying fetch fallback:', canvasError);
                            // Fallback to fetch if canvas fails
                            fetch(imageUrl, {headers: { 'Authorization': `Bearer ${selectedToken}` }})
                                .then(response => response.blob())
                                .then(resolve)
                                .catch(reject);
                        }
                    });
                } else {
                    // Create new image element for other URLs
                    return new Promise((resolve, reject) => {
                        const img = new Image();
                        img.crossOrigin = 'anonymous';
                        img.onload = function() {
                            try {
                                const canvas = document.createElement('canvas');
                                const ctx = canvas.getContext('2d');
                                canvas.width = img.naturalWidth;
                                canvas.height = img.naturalHeight;
                                ctx.drawImage(img, 0, 0);
                                canvas.toBlob((blob) => {
                                    if (blob) {
                                        resolve(blob);
                                    } else {
                                        reject(new Error('Failed to convert image to blob'));
                                    }
                                }, 'image/jpeg', 0.9);
                            } catch (canvasError) {
                                console.warn('Canvas conversion failed, trying fetch fallback:', canvasError);
                                // Fallback to fetch if canvas fails
                                fetch(imageUrl, {headers: { 'Authorization': `Bearer ${selectedToken}` }})
                                    .then(response => response.blob())
                                    .then(resolve)
                                    .catch(reject);
                            }
                        };
                        img.onerror = function() {
                            console.warn('Image load failed, trying fetch fallback');
                            // Fallback to fetch if image load fails
                            fetch(imageUrl, {headers: { 'Authorization': `Bearer ${selectedToken}` }})
                                .then(response => {
                                    if (!response.ok) throw new Error(`HTTP ${response.status}`);
                                    return response.blob();
                                })
                                .then(resolve)
                                .catch(reject);
                        };
                        img.src = imageUrl;
                    });
                }
            }
            
            // For absolute URLs, use fetch
            const response = await fetch(imageUrl, {headers: { 'Authorization': `Bearer ${selectedToken}` }});
            if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`);
            return await response.blob();
        } catch (error) {
            console.error('Error fetching image blob:', error);
            throw error; // Re-throw the error to be caught by the calling function
        }
    }
    
    function showJewelryModal() {
        if (jewelryModal) jewelryModal.style.display = 'flex';
    }
    
    function hideJewelryModal() {
        if (jewelryModal) jewelryModal.style.display = 'none';
        if (jewelryLoading) jewelryLoading.style.display = 'none';
        if (jewelryResultContent) jewelryResultContent.style.display = 'none';
        if (jewelryError) jewelryError.style.display = 'none';
        if (jewelryDownloadBtn) jewelryDownloadBtn.style.display = 'none';
    }
    
    function showJewelryLoading() {
        if (jewelryLoading) jewelryLoading.style.display = 'block';
        if (jewelryResultContent) jewelryResultContent.style.display = 'none';
        if (jewelryError) jewelryError.style.display = 'none';
    }
    
    function showJewelryError(errorMessage = 'An unknown error occurred.') {
        if (jewelryLoading) jewelryLoading.style.display = 'none';
        if (jewelryResultContent) jewelryResultContent.style.display = 'none';
        if (jewelryError) {
            jewelryError.style.display = 'block';
            const errorContent = jewelryError.querySelector('p');
            if (errorContent) errorContent.textContent = errorMessage;
        }
    }

    if(modelPrevBtn) modelPrevBtn.addEventListener('click', showPreviousModelImage);
    if(modelNextBtn) modelNextBtn.addEventListener('click', showNextModelImage);

    if(resultsPrevBtn) resultsPrevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            updateResultsDisplay();
        }
    });
    
    if(resultsNextBtn) resultsNextBtn.addEventListener('click', () => {
        if (currentPage < totalPages) {
            currentPage++;
            updateResultsDisplay();
        }
    });

    const categorySelectUnified = document.getElementById('category-select-unified');
    if(categorySelectUnified) {
        categorySelectUnified.addEventListener('change', () => {
            if (currentResults && currentResults.length > 0) {
                displayModelImage(currentResults);
            } else {
                 updateModelForCategory(categorySelectUnified.value);
            }
        });
    }

    if(jewelryModalCloseBtn) jewelryModalCloseBtn.addEventListener('click', hideJewelryModal);
    if(jewelryModalCloseButton) jewelryModalCloseButton.addEventListener('click', hideJewelryModal);
    if(jewelryModal) jewelryModal.addEventListener('click', (e) => { if (e.target === jewelryModal) hideJewelryModal(); });

    if(textQuery) textQuery.addEventListener('keypress', (e) => { if (e.key === 'Enter') textSearchButtonInline.click(); });
    if(editImageBtn) editImageBtn.addEventListener('click', () => openImageEditor());
    if(undoImageBtn) undoImageBtn.addEventListener('click', () => undoImageHistory());
    if(redoImageBtn) redoImageBtn.addEventListener('click', () => redoImageHistory());

    if(removeImageBtn) removeImageBtn.addEventListener('click', () => {
        imageInput.value = '';
        fileNameSpan.textContent = 'No file chosen';
        hideImagePreview();
        resultsContainer.innerHTML = '';
        resultsSection.style.display = 'none';
        currentQueryDiv.style.display = 'none';
    });

    function openImageEditor() {
        const img = new Image();
        img.onload = function () {
            editorModal.classList.add('show');
            document.body.style.overflow = 'hidden';

            setTimeout(() => {
                const container = editorCanvas.parentElement;
                const containerRect = container.getBoundingClientRect();
                const scale = Math.min((containerRect.width - 40) / img.width, (containerRect.height - 40) / img.height, 1);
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
    }

    function closeModal() {
        if(modal) {
            modal.classList.remove('show');
            document.body.style.overflow = 'auto';
            if(modalResultsSection) modalResultsSection.style.display = 'none';
        }
    }

    function updateModalContent() {
        const hit = currentResults[currentImageIndex];
        if (!hit) return;
        const imageName = hit.image_path.split(/[\\/]/).pop();
        modalImage.src = `${window.API_BASE_URL}/${hit.image_path}`;
        modalImage.alt = hit.title || 'Jewelry image';
        modalTitle.textContent = hit.title || hit.sku || 'Jewelry Item';
        modalInfo.innerHTML = `<h4>${hit.title || hit.sku || 'Jewelry Item'}</h4>${hit.sku && hit.title !== hit.sku ? `<p><strong>SKU:</strong> ${hit.sku}</p>` : ''}<p><strong>Rank:</strong> #${hit.rank}</p>`;
        prevBtn.disabled = currentImageIndex === 0;
        nextBtn.disabled = currentImageIndex === currentResults.length - 1;
    }

    function showPrevImage() {
        if (currentImageIndex > 0) {
            currentImageIndex--;
            updateModalContent();
        }
    }

    function showNextImage() {
        if (currentImageIndex < currentResults.length - 1) {
            currentImageIndex++;
            updateModalContent();
        }
    }

    async function selectImageAsCurrent(hit) {
        try {
            const imageName = hit.image_path.split(/[\\/]/).pop();
            const response = await fetch(`${window.API_BASE_URL}/${hit.image_path}`, {headers: { 'Authorization': `Bearer ${selectedToken}` }});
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
        fetch(imageToLoadUrl, {headers: { 'Authorization': `Bearer ${selectedToken}` }})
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

    if(copyNavigateButton) copyNavigateButton.addEventListener('click', () => {
        alert("Functionality to navigate to 'apply-jewelry.html' is wired up here.");
        // This button is intended to open a different page.
        // The original code for this can be restored if 'apply-jewelry.html' is in use.
    });

    if(searchResultsCloseBtn) searchResultsCloseBtn.addEventListener('click', () => { searchResultsModal.classList.remove('show'); document.body.style.overflow = 'auto'; });
    if(searchResultsCloseButton) searchResultsCloseButton.addEventListener('click', () => { searchResultsModal.classList.remove('show'); document.body.style.overflow = 'auto'; });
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
        const loadingModal = document.createElement('div');
        loadingModal.className = 'modal show';
        loadingModal.innerHTML = `<div class="modal-content"><div class="modal-header"><h3>Searching...</h3></div><div class="modal-body" style="text-align: center; padding: 2rem;"><div class="loading-spinner"></div><p>Finding similar images...</p></div></div>`;
        document.body.appendChild(loadingModal);
        
        try {
            const imageName = clickedHit.image_path.split(/[\\/]/).pop();
            const response = await fetch(`${window.API_BASE_URL}/images-cors/${imageName}`, {headers: { 'Authorization': `Bearer ${selectedToken}` }});
            if (!response.ok) throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
            const imageBlob = await response.blob();
            
            const formData = new FormData();
            formData.append('file', imageBlob, imageName);
            const apiUrl = `${window.API_BASE_URL}/search/image?top_k=22&min_percent=70`;
            const searchResponse = await fetch(apiUrl, { method: 'POST', body: formData, headers: { 'Authorization': `Bearer ${selectedToken}` } });
            if (!searchResponse.ok) throw new Error(`Search failed: ${searchResponse.statusText}`);
            const searchResults = await searchResponse.json();
            showSearchResultsDialog(searchResults);

        } catch (error) {
            console.error('Error searching similar images:', error);
            alert(`Error searching for similar images: ${error.message}`);
        } finally {
            document.body.removeChild(loadingModal);
        }
    }
    
    function showSearchResultsDialog(results) {
        const displayResults = results.slice(1, 22);
        searchResultsGridContainer.innerHTML = displayResults.map(hit => {
            const imageName = hit.image_path.split(/[\\/]/).pop();
            const imageUrl = `${window.API_BASE_URL}/${hit.image_path}`;
            return `
                <div class="search-result-grid-item" data-hit='${JSON.stringify(hit)}'>
                    <img src="${imageUrl}" alt="${hit.title || 'Jewelry image'}" class="search-result-grid-image" 
                         onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjZjhmOWZhIi8+CjxwYXRoIGQ9Im0xNSAxNSAzMCAzMG0wLTMwLTMwIDMwIiBzdHJva2U9IiM2Yzc1N2QiIHN0cm9rZS13aWR0aD0iMiIvPgo8L3N2Zz4K'">
                </div>`;
        }).join('');
        
        searchResultsModal.classList.add('show');
        document.body.style.overflow = 'hidden';

        searchResultsGridContainer.querySelectorAll('.search-result-grid-item').forEach(item => {
            item.addEventListener('click', () => {
                const hitData = JSON.parse(item.dataset.hit);
                searchResultsModal.classList.remove('show');
                searchSimilarImages(hitData);
            });
        });
    }

    // Auto-load CommonModel images on page load
    if (mainModelImage && modelPlaceholder) {
        updateModelForCategory('CommanModel');
        if(resultsSection) resultsSection.style.display = 'flex';
    }
});


// Function to update model image when category changes
function updateModelForCategory(category) {
    const modelImagesByCategory = {
        'RingModel': ['images/RingModel/1.jpg', 'images/RingModel/2.jpg', 'images/RingModel/3.jpg', 'images/RingModel/4.jpg', 'images/RingModel/5.jpg', 'images/RingModel/6.jpg', 'images/RingModel/7.jpg', 'images/RingModel/8.jpg', 'images/RingModel/9.jpg', 'images/RingModel/10.jpg', 'images/RingModel/11.jpg', 'images/RingModel/12.jpg'],
        'NecklaceModel': ['images/NecklaceModel/1.jpg', 'images/NecklaceModel/2.jpg', 'images/NecklaceModel/3.jpg', 'images/NecklaceModel/4.jpg', 'images/NecklaceModel/5.jpg', 'images/NecklaceModel/6.jpg', 'images/NecklaceModel/7.jpeg', 'images/NecklaceModel/8.jpg', 'images/NecklaceModel/9.jpg', 'images/NecklaceModel/10.jpg', 'images/NecklaceModel/11.jpg', 'images/NecklaceModel/12.jpg', 'images/NecklaceModel/13.jpg', 'images/NecklaceModel/14.jpg', 'images/NecklaceModel/15.jpg', 'images/NecklaceModel/16.jpg', 'images/NecklaceModel/17.jpg', 'images/NecklaceModel/18.jpg', 'images/NecklaceModel/19.jpg'],
        'EarringsModel': ['images/EarringsModel/1.jpg', 'images/EarringsModel/2.jpg', 'images/EarringsModel/3.jpg', 'images/EarringsModel/4.jpg', 'images/EarringsModel/5.jpg', 'images/EarringsModel/6.jpg', 'images/EarringsModel/7.jpg', 'images/EarringsModel/8.jpg'],
        'BridalModel': ['images/BridalModel/1.jpg', 'images/BridalModel/2.jpg', 'images/BridalModel/3.jpg', 'images/BridalModel/4.jpg', 'images/BridalModel/5.jpg', 'images/BridalModel/6.jpg', 'images/BridalModel/7.jpg', 'images/BridalModel/8.jpg'],
        'CommanModel': ['images/CommanModel/1.jpg', 'images/CommanModel/2.jpg', 'images/CommanModel/3.jpg', 'images/CommanModel/4.jpg'],
        'bangles': ['images/bangles/1.jpg', 'images/bangles/2.jpg'],
        'pendant': ['images/pendant/1.jpg', 'images/pendant/2.jpg', 'images/pendant/3.jpg', 'images/pendant/4.jpg']
    };
    
    const mainModelImage = document.getElementById('main-model-image');
    const modelPlaceholder = document.getElementById('model-placeholder');
    
    if (modelImagesByCategory[category]) {
        window.currentCategory = category;
        window.currentModelImages = modelImagesByCategory[category];
        window.currentModelIndex = 0;
        
        if (mainModelImage && modelPlaceholder) {
            const modelImagePath = window.currentModelImages[0];
            mainModelImage.onload = () => {
                mainModelImage.style.display = 'block';
                modelPlaceholder.style.display = 'none';
            };
            mainModelImage.onerror = () => {
                mainModelImage.style.display = 'none';
                modelPlaceholder.style.display = 'flex';
            };
            mainModelImage.src = modelImagePath;
        }
        
        const modelPrevBtn = document.getElementById('model-prev');
        const modelNextBtn = document.getElementById('model-next');
        if (modelPrevBtn && modelNextBtn) {
            modelPrevBtn.style.display = window.currentModelImages.length > 1 ? 'flex' : 'none';
            modelNextBtn.style.display = window.currentModelImages.length > 1 ? 'flex' : 'none';
        }
    }
}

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
