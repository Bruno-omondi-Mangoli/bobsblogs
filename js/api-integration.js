/**
 * API Integration for Bob's Blog
 * This script fetches blog posts from the centralized management API
 */

// Configuration
const API_BASE_URL = 'http://localhost:5000/api'; // Change this to your deployed API URL

// API functions
const blogAPI = {
    async getPosts() {
        try {
            const response = await fetch(`${API_BASE_URL}/blog/posts`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            return data.posts || [];
        } catch (error) {
            console.error('Error fetching posts:', error);
            return [];
        }
    },

    async getPost(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/blog/posts/${id}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            return data.post;
        } catch (error) {
            console.error('Error fetching post:', error);
            return null;
        }
    }
};

// Newsletter subscription
const newsletterAPI = {
    async subscribe(email) {
        try {
            const response = await fetch(`${API_BASE_URL}/newsletter/subscribe`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    website_source: 'bobs-blog'
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            return { success: true, message: data.message };
        } catch (error) {
            console.error('Error subscribing to newsletter:', error);
            return { success: false, message: 'Failed to subscribe. Please try again.' };
        }
    }
};

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function createPostHTML(post) {
    const tagsHTML = post.tags && post.tags.length > 0 
        ? post.tags.map(tag => `<span class="tag">${tag}</span>`).join('')
        : '';
    
    return `
        <article class="blog-post" data-post-id="${post.id}">
            ${post.image_url ? `<img src="${post.image_url}" alt="${post.title}" class="post-image">` : ''}
            <div class="post-content">
                <h2 class="post-title">${post.title}</h2>
                <div class="post-meta">
                    <span class="post-author">By ${post.author}</span>
                    <span class="post-date">${formatDate(post.date_created)}</span>
                </div>
                <div class="post-excerpt">
                    ${post.excerpt || post.content.substring(0, 200) + '...'}
                </div>
                <div class="post-tags">${tagsHTML}</div>
                <button class="read-more-btn" onclick="showFullPost(${post.id})">Read More</button>
            </div>
        </article>
    `;
}

// Main functions to load content
async function loadBlogPosts() {
    const postsContainer = document.getElementById('blog-posts');
    if (!postsContainer) return;

    // Show loading state
    postsContainer.innerHTML = '<div class="loading">Loading posts...</div>';

    try {
        const posts = await blogAPI.getPosts();
        
        if (posts.length === 0) {
            postsContainer.innerHTML = '<div class="no-posts">No posts available at the moment.</div>';
            return;
        }

        // Generate HTML for all posts
        const postsHTML = posts.map(post => createPostHTML(post)).join('');
        postsContainer.innerHTML = postsHTML;
        
    } catch (error) {
        console.error('Error loading blog posts:', error);
        postsContainer.innerHTML = '<div class="error">Failed to load posts. Please try again later.</div>';
    }
}

async function showFullPost(postId) {
    try {
        const post = await blogAPI.getPost(postId);
        if (!post) {
            alert('Post not found');
            return;
        }

        // Create modal or navigate to full post view
        const modal = document.createElement('div');
        modal.className = 'post-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close-modal" onclick="closeModal()">&times;</span>
                <article class="full-post">
                    ${post.image_url ? `<img src="${post.image_url}" alt="${post.title}" class="post-image">` : ''}
                    <h1>${post.title}</h1>
                    <div class="post-meta">
                        <span class="post-author">By ${post.author}</span>
                        <span class="post-date">${formatDate(post.date_created)}</span>
                    </div>
                    <div class="post-content">${post.content.replace(/\n/g, '<br>')}</div>
                    ${post.tags && post.tags.length > 0 ? `
                        <div class="post-tags">
                            ${post.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                        </div>
                    ` : ''}
                </article>
            </div>
        `;
        
        document.body.appendChild(modal);
        modal.style.display = 'block';
        
    } catch (error) {
        console.error('Error loading full post:', error);
        alert('Failed to load post. Please try again.');
    }
}

function closeModal() {
    const modal = document.querySelector('.post-modal');
    if (modal) {
        modal.remove();
    }
}

// Newsletter subscription handler
async function handleNewsletterSubscription(event) {
    event.preventDefault();
    
    const form = event.target;
    const emailInput = form.querySelector('input[type="email"]');
    const submitButton = form.querySelector('button[type="submit"]');
    
    if (!emailInput || !emailInput.value) {
        alert('Please enter a valid email address');
        return;
    }

    // Show loading state
    const originalButtonText = submitButton.textContent;
    submitButton.textContent = 'Subscribing...';
    submitButton.disabled = true;

    try {
        const result = await newsletterAPI.subscribe(emailInput.value);
        
        if (result.success) {
            alert(result.message || 'Successfully subscribed to newsletter!');
            emailInput.value = '';
        } else {
            alert(result.message || 'Failed to subscribe. Please try again.');
        }
    } catch (error) {
        console.error('Newsletter subscription error:', error);
        alert('Failed to subscribe. Please try again.');
    } finally {
        // Reset button state
        submitButton.textContent = originalButtonText;
        submitButton.disabled = false;
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Load blog posts if we're on the blog page
    loadBlogPosts();
    
    // Set up newsletter subscription forms
    const newsletterForms = document.querySelectorAll('.newsletter-form');
    newsletterForms.forEach(form => {
        form.addEventListener('submit', handleNewsletterSubscription);
    });
    
    // Close modal when clicking outside
    document.addEventListener('click', function(event) {
        if (event.target.classList.contains('post-modal')) {
            closeModal();
        }
    });
});

// Make functions globally available
window.showFullPost = showFullPost;
window.closeModal = closeModal;
