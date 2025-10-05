// Rich Text Editor functionality
class RichTextEditor {
    constructor(editorElement) {
        this.editor = editorElement;
        this.toolbar = document.querySelector('.editor-toolbar');
        this.init();
    }
    
    init() {
        this.setupToolbar();
        this.setupEditor();
    }
    
    setupToolbar() {
        if (!this.toolbar) return;
        
        const toolbarButtons = this.toolbar.querySelectorAll('.toolbar-btn');
        toolbarButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const command = btn.getAttribute('data-command');
                this.executeCommand(command);
            });
        });
    }
    
    setupEditor() {
        if (!this.editor) return;
        
        // Handle paste events to clean up formatting
        this.editor.addEventListener('paste', (e) => {
            e.preventDefault();
            const text = e.clipboardData.getData('text/plain');
            document.execCommand('insertText', false, text);
        });
        
        // Handle keyboard shortcuts
        this.editor.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'b':
                        e.preventDefault();
                        this.executeCommand('bold');
                        break;
                    case 'i':
                        e.preventDefault();
                        this.executeCommand('italic');
                        break;
                    case 'u':
                        e.preventDefault();
                        this.executeCommand('underline');
                        break;
                }
            }
        });
        
        // Update toolbar button states
        this.editor.addEventListener('keyup', () => this.updateToolbarState());
        this.editor.addEventListener('mouseup', () => this.updateToolbarState());
    }
    
    executeCommand(command) {
        this.editor.focus();
        
        switch (command) {
            case 'createLink':
                const url = prompt('Enter URL:');
                if (url) {
                    document.execCommand('createLink', false, url);
                }
                break;
            default:
                document.execCommand(command, false, null);
        }
        
        this.updateToolbarState();
    }
    
    updateToolbarState() {
        if (!this.toolbar) return;
        
        const commands = ['bold', 'italic', 'underline'];
        commands.forEach(command => {
            const btn = this.toolbar.querySelector(`[data-command="${command}"]`);
            if (btn) {
                if (document.queryCommandState(command)) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            }
        });
    }
    
    getContent() {
        return this.editor.innerHTML;
    }
    
    setContent(html) {
        this.editor.innerHTML = html;
    }
    
    clear() {
        this.editor.innerHTML = '';
    }
    
    insertImage(src, alt = '') {
        const img = `<img src="${src}" alt="${alt}" style="max-width: 100%; height: auto; border-radius: 0.5rem; margin: 1rem 0;">`;
        document.execCommand('insertHTML', false, img);
    }
}

// Image upload handler
class ImageUploader {
    constructor(uploadArea, previewArea, inputElement) {
        this.uploadArea = uploadArea;
        this.previewArea = previewArea;
        this.input = inputElement;
        this.currentImage = null;
        
        this.init();
    }
    
    init() {
        if (!this.uploadArea || !this.input) return;
        
        // Click to upload
        this.uploadArea.addEventListener('click', () => {
            this.input.click();
        });
        
        // File input change
        this.input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.handleFile(file);
            }
        });
        
        // Drag and drop
        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadArea.classList.add('drag-over');
        });
        
        this.uploadArea.addEventListener('dragleave', () => {
            this.uploadArea.classList.remove('drag-over');
        });
        
        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('drag-over');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFile(files[0]);
            }
        });
        
        // Remove image button
        if (this.previewArea) {
            const removeBtn = this.previewArea.querySelector('.remove-image');
            if (removeBtn) {
                removeBtn.addEventListener('click', () => {
                    this.removeImage();
                });
            }
        }
    }
    
    handleFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file.');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            alert('Image size should be less than 5MB.');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            this.currentImage = e.target.result;
            this.showPreview(this.currentImage);
        };
        reader.readAsDataURL(file);
    }
    
    showPreview(imageSrc) {
        if (!this.previewArea) return;
        
        const img = this.previewArea.querySelector('img');
        if (img) {
            img.src = imageSrc;
        }
        
        this.uploadArea.style.display = 'none';
        this.previewArea.style.display = 'block';
    }
    
    removeImage() {
        this.currentImage = null;
        this.input.value = '';
        
        if (this.previewArea) {
            this.previewArea.style.display = 'none';
        }
        this.uploadArea.style.display = 'block';
    }
    
    getCurrentImage() {
        return this.currentImage;
    }
    
    setImage(imageSrc) {
        if (imageSrc) {
            this.currentImage = imageSrc;
            this.showPreview(imageSrc);
        } else {
            this.removeImage();
        }
    }
}

// Auto-save functionality
class AutoSave {
    constructor(formElement, saveKey, interval = 30000) { // 30 seconds
        this.form = formElement;
        this.saveKey = saveKey;
        this.interval = interval;
        this.timer = null;
        
        this.init();
    }
    
    init() {
        if (!this.form) return;
        
        // Load saved data
        this.loadSavedData();
        
        // Set up auto-save
        this.form.addEventListener('input', () => {
            this.scheduleAutoSave();
        });
        
        // Save on form submit
        this.form.addEventListener('submit', () => {
            this.clearSavedData();
        });
    }
    
    scheduleAutoSave() {
        if (this.timer) {
            clearTimeout(this.timer);
        }
        
        this.timer = setTimeout(() => {
            this.saveData();
        }, this.interval);
    }
    
    saveData() {
        const formData = new FormData(this.form);
        const data = {};
        
        // Get form data
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        
        // Get editor content
        const editor = this.form.querySelector('.editor');
        if (editor) {
            data.content = editor.innerHTML;
        }
        
        // Save to localStorage
        localStorage.setItem(this.saveKey, JSON.stringify({
            data,
            timestamp: Date.now()
        }));
        
        this.showAutoSaveIndicator();
    }
    
    loadSavedData() {
        const saved = localStorage.getItem(this.saveKey);
        if (!saved) return;
        
        try {
            const { data, timestamp } = JSON.parse(saved);
            
            // Check if data is not too old (24 hours)
            if (Date.now() - timestamp > 24 * 60 * 60 * 1000) {
                this.clearSavedData();
                return;
            }
            
            // Restore form data
            Object.keys(data).forEach(key => {
                const input = this.form.querySelector(`[name="${key}"], #${key}`);
                if (input && key !== 'content') {
                    input.value = data[key];
                }
            });
            
            // Restore editor content
            if (data.content) {
                const editor = this.form.querySelector('.editor');
                if (editor) {
                    editor.innerHTML = data.content;
                }
            }
            
            this.showRestoreNotification();
        } catch (error) {
            console.error('Failed to load saved data:', error);
            this.clearSavedData();
        }
    }
    
    clearSavedData() {
        localStorage.removeItem(this.saveKey);
    }
    
    showAutoSaveIndicator() {
        // Create or update auto-save indicator
        let indicator = document.getElementById('autoSaveIndicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'autoSaveIndicator';
            indicator.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #10b981;
                color: white;
                padding: 0.5rem 1rem;
                border-radius: 0.25rem;
                font-size: 0.875rem;
                z-index: 1002;
                opacity: 0;
                transition: opacity 0.3s ease;
            `;
            document.body.appendChild(indicator);
        }
        
        indicator.textContent = '✓ Auto-saved';
        indicator.style.opacity = '1';
        
        setTimeout(() => {
            indicator.style.opacity = '0';
        }, 2000);
    }
    
    showRestoreNotification() {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: #3b82f6;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            font-size: 0.875rem;
            z-index: 1002;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        `;
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.5rem;">
                <span>📝</span>
                <span>Draft restored from auto-save</span>
                <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; margin-left: 1rem; cursor: pointer;">×</button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }
}

// Export for use in admin.js
window.RichTextEditor = RichTextEditor;
window.ImageUploader = ImageUploader;
window.AutoSave = AutoSave;
