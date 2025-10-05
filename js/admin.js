// Admin interface functionality
class AdminManager {
    constructor() {
        this.currentUser = null;
        this.currentEditingPost = null;
        this.editor = null;
        this.imageUploader = null;
        this.autoSave = null;
        
        this.init();
    }
    
    init() {
        this.setupLogin();
        this.checkAuthStatus();
    }
    
    // Authentication
    setupLogin() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
    }
    
    handleLogin() {
        const passwordInput = document.getElementById('adminPassword');
        const errorDiv = document.getElementById('loginError');
        const password = passwordInput.value;
        
        // Get stored password from blog settings
        const settings = blogManager ? blogManager.settings : JSON.parse(localStorage.getItem('blogSettings') || '{}');
        const correctPassword = settings.adminPassword || 'admin123';
        
        if (password === correctPassword) {
            this.currentUser = { authenticated: true, loginTime: Date.now() };
            sessionStorage.setItem('adminAuth', JSON.stringify(this.currentUser));
            this.showDashboard();
            errorDiv.style.display = 'none';
        } else {
            errorDiv.style.display = 'block';
            passwordInput.value = '';
            passwordInput.focus();
        }
    }
    
    checkAuthStatus() {
        const authData = sessionStorage.getItem('adminAuth');
        if (authData) {
            try {
                const auth = JSON.parse(authData);
                // Check if login is still valid (24 hours)
                if (Date.now() - auth.loginTime < 24 * 60 * 60 * 1000) {
                    this.currentUser = auth;
                    this.showDashboard();
                    return;
                }
            } catch (error) {
                console.error('Invalid auth data:', error);
            }
        }
        
        this.showLogin();
    }
    
    showLogin() {
        const loginScreen = document.getElementById('loginScreen');
        const dashboard = document.getElementById('adminDashboard');
        
        if (loginScreen) loginScreen.style.display = 'flex';
        if (dashboard) dashboard.style.display = 'none';
    }
    
    showDashboard() {
        const loginScreen = document.getElementById('loginScreen');
        const dashboard = document.getElementById('adminDashboard');
        
        if (loginScreen) loginScreen.style.display = 'none';
        if (dashboard) dashboard.style.display = 'block';
        
        this.setupDashboard();
    }
    
    logout() {
        this.currentUser = null;
        sessionStorage.removeItem('adminAuth');
        this.showLogin();
    }
    
    // Dashboard setup
    setupDashboard() {
        this.setupNavigation();
        this.setupPostsSection();
        this.setupSettingsSection();
        this.setupPostEditor();
        this.loadPosts();
        this.loadSettings();
    }
    
    setupNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn[data-section]');
        const logoutBtn = document.getElementById('logoutBtn');
        
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const section = btn.getAttribute('data-section');
                this.showSection(section);
                
                // Update active nav button
                navButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
        
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.logout();
            });
        }
    }
    
    showSection(sectionName) {
        const sections = document.querySelectorAll('.admin-section');
        sections.forEach(section => {
            section.classList.remove('active');
        });
        
        const targetSection = document.getElementById(`${sectionName}Section`);
        if (targetSection) {
            targetSection.classList.add('active');
        }
        
        // Load section-specific data
        if (sectionName === 'posts') {
            this.loadPosts();
        } else if (sectionName === 'settings') {
            this.loadSettings();
        }
    }
    
    // Posts management
    setupPostsSection() {
        const newPostBtn = document.getElementById('newPostBtn');
        if (newPostBtn) {
            newPostBtn.addEventListener('click', () => {
                this.openPostEditor();
            });
        }
    }
    
    loadPosts() {
        const postsList = document.getElementById('postsList');
        if (!postsList || !blogManager) return;
        
        const posts = blogManager.posts;
        
        if (posts.length === 0) {
            postsList.innerHTML = `
                <div class="empty-state">
                    <svg width="64" height="64" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/>
                    </svg>
                    <h3>No posts yet</h3>
                    <p>Create your first post to get started!</p>
                </div>
            `;
            return;
        }
        
        postsList.innerHTML = posts.map(post => this.renderPostItem(post)).join('');
    }
    
    renderPostItem(post) {
        const excerpt = blogManager.stripHtml(post.content).substring(0, 100) + '...';
        
        return `
            <div class="post-item" data-post-id="${post.id}">
                <div class="post-info">
                    <div class="post-item-title">${post.title}</div>
                    <div class="post-item-meta">
                        <time>${blogManager.formatDate(post.date)}</time>
                        <span class="post-status ${post.status}">${post.status}</span>
                        ${post.category ? `<span>${post.category}</span>` : ''}
                    </div>
                </div>
                <div class="post-actions">
                    <button class="action-btn edit" onclick="adminManager.editPost('${post.id}')" title="Edit">
                        <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                        </svg>
                    </button>
                    <button class="action-btn delete" onclick="adminManager.deletePost('${post.id}')" title="Delete">
                        <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;
    }
    
    openPostEditor(postId = null) {
        this.currentEditingPost = postId;
        const modal = document.getElementById('postEditorModal');
        const title = document.getElementById('editorTitle');
        const form = document.getElementById('postForm');
        
        if (postId) {
            const post = blogManager.getPost(postId);
            if (post) {
                title.textContent = 'Edit Post';
                this.populatePostForm(post);
            }
        } else {
            title.textContent = 'New Post';
            form.reset();
            if (this.editor) this.editor.clear();
            if (this.imageUploader) this.imageUploader.removeImage();
        }
        
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Focus on title input
        setTimeout(() => {
            document.getElementById('postTitle').focus();
        }, 100);
    }
    
    populatePostForm(post) {
        document.getElementById('postTitle').value = post.title || '';
        document.getElementById('postExcerpt').value = post.excerpt || '';
        document.getElementById('postCategory').value = post.category || '';
        
        if (this.editor) {
            this.editor.setContent(post.content || '');
        }
        
        if (this.imageUploader && post.image) {
            this.imageUploader.setImage(post.image);
        }
    }
    
    setupPostEditor() {
        const modal = document.getElementById('postEditorModal');
        const closeBtn = document.getElementById('closeEditorBtn');
        const form = document.getElementById('postForm');
        const saveDraftBtn = document.getElementById('saveDraftBtn');
        
        // Initialize editor components
        const editorElement = document.getElementById('postContent');
        if (editorElement) {
            this.editor = new RichTextEditor(editorElement);
        }
        
        // Initialize image uploader
        const uploadArea = document.getElementById('uploadArea');
        const previewArea = document.getElementById('imagePreview');
        const imageInput = document.getElementById('imageInput');
        if (uploadArea && imageInput) {
            this.imageUploader = new ImageUploader(uploadArea, previewArea, imageInput);
        }
        
        // Initialize auto-save
        if (form) {
            this.autoSave = new AutoSave(form, 'postDraft');
        }
        
        // Close modal handlers
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closePostEditor();
            });
        }
        
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closePostEditor();
                }
            });
        }
        
        // Form submission
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.savePost('published');
            });
        }
        
        // Save draft button
        if (saveDraftBtn) {
            saveDraftBtn.addEventListener('click', () => {
                this.savePost('draft');
            });
        }
    }
    
    closePostEditor() {
        const modal = document.getElementById('postEditorModal');
        modal.classList.remove('active');
        document.body.style.overflow = '';
        this.currentEditingPost = null;
        
        // Clear auto-save
        if (this.autoSave) {
            this.autoSave.clearSavedData();
        }
    }
    
    savePost(status = 'published') {
        const form = document.getElementById('postForm');
        const formData = new FormData(form);
        
        const postData = {
            title: document.getElementById('postTitle').value.trim(),
            excerpt: document.getElementById('postExcerpt').value.trim(),
            category: document.getElementById('postCategory').value.trim(),
            content: this.editor ? this.editor.getContent() : '',
            status: status,
            image: this.imageUploader ? this.imageUploader.getCurrentImage() : null
        };
        
        // Validation
        if (!postData.title) {
            this.showToast('Please enter a post title', 'error');
            return;
        }
        
        if (!postData.content || postData.content.trim() === '') {
            this.showToast('Please enter post content', 'error');
            return;
        }
        
        try {
            if (this.currentEditingPost) {
                blogManager.updatePost(this.currentEditingPost, postData);
                this.showToast('Post updated successfully!', 'success');
            } else {
                blogManager.addPost(postData);
                this.showToast('Post created successfully!', 'success');
            }
            
            this.closePostEditor();
            this.loadPosts();
        } catch (error) {
            console.error('Error saving post:', error);
            this.showToast('Error saving post. Please try again.', 'error');
        }
    }
    
    editPost(postId) {
        this.openPostEditor(postId);
    }
    
    deletePost(postId) {
        const post = blogManager.getPost(postId);
        if (!post) return;
        
        this.showConfirmDialog(
            'Delete Post',
            `Are you sure you want to delete "${post.title}"? This action cannot be undone.`,
            () => {
                if (blogManager.deletePost(postId)) {
                    this.showToast('Post deleted successfully', 'success');
                    this.loadPosts();
                } else {
                    this.showToast('Error deleting post', 'error');
                }
            }
        );
    }
    
    // Settings management
    setupSettingsSection() {
        const settingsForm = document.getElementById('settingsForm');
        const exportBtn = document.getElementById('exportDataBtn');
        const importBtn = document.getElementById('importDataBtn');
        const importInput = document.getElementById('importFileInput');
        
        if (settingsForm) {
            settingsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSettings();
            });
        }
        
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportData();
            });
        }
        
        if (importBtn && importInput) {
            importBtn.addEventListener('click', () => {
                importInput.click();
            });
            
            importInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    this.importData(file);
                }
            });
        }
    }
    
    loadSettings() {
        if (!blogManager) return;
        
        const settings = blogManager.settings;
        
        document.getElementById('blogTitle').value = settings.blogTitle || '';
        document.getElementById('blogTagline').value = settings.blogTagline || '';
        document.getElementById('blogDescription').value = settings.blogDescription || '';
    }
    
    saveSettings() {
        const newSettings = {
            blogTitle: document.getElementById('blogTitle').value.trim(),
            blogTagline: document.getElementById('blogTagline').value.trim(),
            blogDescription: document.getElementById('blogDescription').value.trim()
        };
        
        const newPassword = document.getElementById('adminPasswordNew').value.trim();
        if (newPassword) {
            newSettings.adminPassword = newPassword;
        }
        
        try {
            blogManager.updateSettings(newSettings);
            this.showToast('Settings saved successfully!', 'success');
            
            // Clear password field
            document.getElementById('adminPasswordNew').value = '';
        } catch (error) {
            console.error('Error saving settings:', error);
            this.showToast('Error saving settings. Please try again.', 'error');
        }
    }
    
    exportData() {
        try {
            blogManager.exportData();
            this.showToast('Data exported successfully!', 'success');
        } catch (error) {
            console.error('Export failed:', error);
            this.showToast('Export failed. Please try again.', 'error');
        }
    }
    
    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const success = blogManager.importData(e.target.result);
                if (success) {
                    this.showToast('Data imported successfully!', 'success');
                    this.loadPosts();
                    this.loadSettings();
                } else {
                    this.showToast('Import failed. Please check the file format.', 'error');
                }
            } catch (error) {
                console.error('Import failed:', error);
                this.showToast('Import failed. Please check the file format.', 'error');
            }
        };
        reader.readAsText(file);
    }
    
    // UI helpers
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const icon = document.getElementById('toastIcon');
        const messageEl = document.getElementById('toastMessage');
        
        if (!toast || !icon || !messageEl) return;
        
        // Set icon based on type
        icon.textContent = type === 'success' ? '✅' : '❌';
        messageEl.textContent = message;
        
        // Show toast
        toast.classList.add('show');
        
        // Hide after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
    
    showConfirmDialog(title, message, onConfirm) {
        const modal = document.getElementById('confirmModal');
        const titleEl = document.getElementById('confirmTitle');
        const messageEl = document.getElementById('confirmMessage');
        const cancelBtn = document.getElementById('confirmCancel');
        const okBtn = document.getElementById('confirmOk');
        
        if (!modal) return;
        
        titleEl.textContent = title;
        messageEl.textContent = message;
        
        // Show modal
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Handle buttons
        const closeModal = () => {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        };
        
        cancelBtn.onclick = closeModal;
        okBtn.onclick = () => {
            onConfirm();
            closeModal();
        };
        
        // Close on backdrop click
        modal.onclick = (e) => {
            if (e.target === modal) {
                closeModal();
            }
        };
    }
}

// Initialize admin manager when DOM is loaded
let adminManager;

document.addEventListener('DOMContentLoaded', () => {
    // Only initialize if we're on the admin page
    if (document.getElementById('loginScreen')) {
        adminManager = new AdminManager();
    }
});
