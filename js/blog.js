// Blog functionality
class BlogManager {
    constructor() {
        this.posts = [];
        this.settings = {
            blogTitle: "Bob's Blogs",
            blogTagline: "Stories, Adventures & Reflections",
            blogDescription: "Personal stories, travel adventures, and life reflections",
            adminPassword: "admin123" // Default password
        };
        this.postsPerPage = 6;
        this.currentPage = 1;
        
        this.init();
    }
    
    init() {
        this.loadSettings();
        this.loadPosts();
        this.setupEventListeners();
        this.renderPosts();
        this.updatePageTitle();
    }
    
    // Storage methods
    loadSettings() {
        const savedSettings = localStorage.getItem('blogSettings');
        if (savedSettings) {
            this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
        }
    }
    
    saveSettings() {
        localStorage.setItem('blogSettings', JSON.stringify(this.settings));
    }
    
    loadPosts() {
        const savedPosts = localStorage.getItem('blogPosts');
        if (savedPosts) {
            this.posts = JSON.parse(savedPosts);
        } else {
            // Load sample posts if no posts exist
            this.loadSamplePosts();
        }
        
        // Sort posts by date (newest first)
        this.posts.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    
    savePosts() {
        localStorage.setItem('blogPosts', JSON.stringify(this.posts));
    }
    
    loadSamplePosts() {
        this.posts = [
            {
                id: this.generateId(),
                title: "Welcome to My Blog!",
                excerpt: "This is my first post on this amazing journey of sharing stories and adventures.",
                content: `<p>Hello and welcome to my blog! I'm so excited to start this journey of sharing my thoughts, adventures, and discoveries with you.</p>
                         <p>This blog will be a place where I document my travels, share personal insights, and connect with fellow adventurers and storytellers. Whether I'm exploring a new city, trying a new hobby, or simply reflecting on life's beautiful moments, you'll find it all here.</p>
                         <p>I believe that every experience has a story worth telling, and I can't wait to share mine with you. Thank you for joining me on this adventure!</p>`,
                category: "Personal",
                date: new Date().toISOString(),
                status: "published",
                image: null
            },
            {
                id: this.generateId(),
                title: "My First Photography Adventure",
                excerpt: "Discovering the world through the lens - my journey into photography and what I've learned so far.",
                content: `<p>Last weekend, I decided to pick up my camera and explore the city with fresh eyes. What started as a casual walk turned into an incredible photography adventure.</p>
                         <p>I discovered that photography isn't just about capturing beautiful images - it's about seeing the world differently. Every corner, every shadow, every moment of light becomes a potential story.</p>
                         <p>Here are some key lessons I learned:</p>
                         <ul>
                           <li>Patience is everything - the best shots often require waiting for the perfect moment</li>
                           <li>Light is your best friend - golden hour really does make everything magical</li>
                           <li>Don't be afraid to experiment with different angles and perspectives</li>
                         </ul>
                         <p>I'm excited to continue this journey and share more of my photographic adventures with you!</p>`,
                category: "Photography",
                date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
                status: "published",
                image: null
            },
            {
                id: this.generateId(),
                title: "The Art of Slow Living",
                excerpt: "In our fast-paced world, I'm learning to embrace the beauty of slowing down and being present.",
                content: `<p>In today's rush-rush world, I've been experimenting with the concept of slow living. It's not about being lazy or unproductive - it's about being intentional with how we spend our time and energy.</p>
                         <p>Slow living means:</p>
                         <ul>
                           <li>Savoring your morning coffee instead of rushing through it</li>
                           <li>Taking time to really listen when someone is speaking</li>
                           <li>Choosing quality over quantity in all aspects of life</li>
                           <li>Being present in each moment rather than constantly planning the next</li>
                         </ul>
                         <p>This shift in mindset has brought more peace and joy into my daily routine. I'm finding beauty in simple moments that I used to overlook.</p>
                         <p>What does slow living mean to you? I'd love to hear your thoughts and experiences!</p>`,
                category: "Lifestyle",
                date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
                status: "published",
                image: null
            }
        ];
        this.savePosts();
    }
    
    // Utility methods
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    truncateText(text, maxLength = 150) {
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength).trim() + '...';
    }
    
    stripHtml(html) {
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    }
    
    // Rendering methods
    updatePageTitle() {
        document.title = this.settings.blogTitle;
        
        // Update header elements
        const logoTitle = document.querySelector('.logo h1');
        const tagline = document.querySelector('.tagline');
        
        if (logoTitle) logoTitle.textContent = this.settings.blogTitle;
        if (tagline) tagline.textContent = this.settings.blogTagline;
        
        // Update meta description
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) metaDesc.content = this.settings.blogDescription;
    }
    
    renderPosts() {
        const postsContainer = document.getElementById('postsContainer');
        if (!postsContainer) return;
        
        const publishedPosts = this.posts.filter(post => post.status === 'published');
        
        if (publishedPosts.length === 0) {
            postsContainer.innerHTML = `
                <div class="empty-state">
                    <svg width="64" height="64" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/>
                    </svg>
                    <h3>No posts yet</h3>
                    <p>Check back soon for new content!</p>
                </div>
            `;
            return;
        }
        
        const startIndex = (this.currentPage - 1) * this.postsPerPage;
        const endIndex = startIndex + this.postsPerPage;
        const postsToShow = publishedPosts.slice(0, endIndex);
        
        postsContainer.innerHTML = postsToShow.map(post => this.renderPostCard(post)).join('');
        
        // Show/hide load more button
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            if (endIndex < publishedPosts.length) {
                loadMoreBtn.style.display = 'block';
            } else {
                loadMoreBtn.style.display = 'none';
            }
        }
    }
    
    renderPostCard(post) {
        const excerpt = post.excerpt || this.truncateText(this.stripHtml(post.content));
        const imageHtml = post.image ? 
            `<img src="${post.image}" alt="${post.title}">` : 
            `<svg width="64" height="64" fill="currentColor" viewBox="0 0 24 24">
                <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
            </svg>`;
        
        return `
            <article class="post-card" data-post-id="${post.id}">
                <div class="post-image">
                    ${imageHtml}
                </div>
                <div class="post-content">
                    <div class="post-meta">
                        <time>${this.formatDate(post.date)}</time>
                        ${post.category ? `<span class="post-category">${post.category}</span>` : ''}
                    </div>
                    <h3 class="post-title">${post.title}</h3>
                    <p class="post-excerpt">${excerpt}</p>
                    <div class="post-footer">
                        <a href="#" class="read-more" onclick="blogManager.showFullPost('${post.id}'); return false;">
                            Read More →
                        </a>
                    </div>
                </div>
            </article>
        `;
    }
    
    showFullPost(postId) {
        const post = this.posts.find(p => p.id === postId);
        if (!post) return;

        // Remove existing modal if any
        const oldModal = document.querySelector('.modal');
        if (oldModal) oldModal.remove();

        // Create modal
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
          <div class="modal-content">
            <span class="modal-close">&times;</span>
            <h2>${post.title}</h2>
            <time>${this.formatDate(post.date)}</time>
            <div class="modal-body">${post.content}</div>
          </div>`;

        document.body.appendChild(modal);

        // Close functionality
        modal.querySelector('.modal-close').addEventListener('click', () => modal.remove());
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
    }

    // Event handlers
    setupEventListeners() {
        // Load more posts
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                this.currentPage++;
                this.renderPosts();
            });
        }
        
        // Newsletter form
        const newsletterForm = document.getElementById('newsletterForm');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleNewsletterSubmit();
            });
        }
        
        // Contact form
        const contactForm = document.getElementById('contactForm');
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleContactSubmit();
            });
        }
        
        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
        
        // Update active navigation link on scroll
        window.addEventListener('scroll', () => {
            this.updateActiveNavLink();
        });
    }
    
    updateActiveNavLink() {
        const sections = ['home', 'posts', 'about', 'newsletter', 'contact'];
        const navLinks = document.querySelectorAll('.nav-link');
        
        let currentSection = 'home';
        
        sections.forEach(sectionId => {
            const section = document.getElementById(sectionId);
            if (section) {
                const rect = section.getBoundingClientRect();
                if (rect.top <= 100 && rect.bottom >= 100) {
                    currentSection = sectionId;
                }
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    }
    
    handleNewsletterSubmit() {
        const emailInput = document.getElementById('newsletterEmail');
        const successDiv = document.getElementById('newsletterSuccess');
        const form = document.getElementById('newsletterForm');
        
        if (emailInput && emailInput.value) {
            // Save subscription (in real app, this would go to a server)
            const subscriptions = JSON.parse(localStorage.getItem('newsletterSubscriptions') || '[]');
            if (!subscriptions.includes(emailInput.value)) {
                subscriptions.push({
                    email: emailInput.value,
                    date: new Date().toISOString()
                });
                localStorage.setItem('newsletterSubscriptions', JSON.stringify(subscriptions));
            }
            
            // Show success message
            form.style.display = 'none';
            successDiv.style.display = 'block';
            
            // Reset form after 3 seconds
            setTimeout(() => {
                form.style.display = 'block';
                successDiv.style.display = 'none';
                emailInput.value = '';
            }, 3000);
        }
    }
    
    handleContactSubmit() {
        const form = document.getElementById('contactForm');
        const successDiv = document.getElementById('contactSuccess');
        const formData = new FormData(form);
        
        // Save contact message (in real app, this would go to a server)
        const messages = JSON.parse(localStorage.getItem('contactMessages') || '[]');
        messages.push({
            name: document.getElementById('contactName').value,
            email: document.getElementById('contactEmail').value,
            subject: document.getElementById('contactSubject').value,
            message: document.getElementById('contactMessage').value,
            date: new Date().toISOString()
        });
        localStorage.setItem('contactMessages', JSON.stringify(messages));
        
        // Show success message
        form.style.display = 'none';
        successDiv.style.display = 'block';
        
        // Reset form after 3 seconds
        setTimeout(() => {
            form.style.display = 'block';
            successDiv.style.display = 'none';
            form.reset();
        }, 3000);
    }
    
    // Public methods for admin interface
    getPost(id) {
        return this.posts.find(post => post.id === id);
    }
    
    addPost(postData) {
        const post = {
            id: this.generateId(),
            ...postData,
            date: new Date().toISOString()
        };
        
        this.posts.unshift(post);
        this.savePosts();
        this.renderPosts();
        
        return post;
    }
    
    updatePost(id, postData) {
        const index = this.posts.findIndex(post => post.id === id);
        if (index !== -1) {
            this.posts[index] = { ...this.posts[index], ...postData };
            this.savePosts();
            this.renderPosts();
            return this.posts[index];
        }
        return null;
    }
    
    deletePost(id) {
        const index = this.posts.findIndex(post => post.id === id);
        if (index !== -1) {
            this.posts.splice(index, 1);
            this.savePosts();
            this.renderPosts();
            return true;
        }
        return false;
    }
    
    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        this.saveSettings();
        this.updatePageTitle();
    }
    
    exportData() {
        const data = {
            posts: this.posts,
            settings: this.settings,
            subscriptions: JSON.parse(localStorage.getItem('newsletterSubscriptions') || '[]'),
            messages: JSON.parse(localStorage.getItem('contactMessages') || '[]'),
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `blog-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            if (data.posts) {
                this.posts = data.posts;
                this.savePosts();
            }
            
            if (data.settings) {
                this.settings = { ...this.settings, ...data.settings };
                this.saveSettings();
            }
            
            if (data.subscriptions) {
                localStorage.setItem('newsletterSubscriptions', JSON.stringify(data.subscriptions));
            }
            
            if (data.messages) {
                localStorage.setItem('contactMessages', JSON.stringify(data.messages));
            }
            
            this.renderPosts();
            this.updatePageTitle();
            
            return true;
        } catch (error) {
            console.error('Import failed:', error);
            return false;
        }
    }
}

// Initialize blog manager when DOM is loaded
let blogManager;

document.addEventListener('DOMContentLoaded', () => {
    blogManager = new BlogManager();
});

// Auto-update footer year
document.addEventListener("DOMContentLoaded", () => {
  const yearSpan = document.getElementById("footerYear");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
});
