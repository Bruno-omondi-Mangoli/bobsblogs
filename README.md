# Bob's Blogs - User Guide

Welcome to your new blog, Bob! This guide will help you understand how to manage your blog content and settings.

## 1. Accessing Your Blog

Your blog consists of two main parts:

*   **Public Blog:** `index.html` - This is what your visitors will see. It displays your posts, an 

email subscription form, and a contact form.
*   **Admin Panel:** `admin.html` - This is where you manage your posts and blog settings. It's password-protected.

To view your blog, simply open `index.html` in your web browser. To access the admin panel, open `admin.html`.

## 2. Admin Panel Login

When you first open `admin.html`, you'll be prompted for a password.

*   **Default Password:** `admin123`

**Important:** You can change this password in the **Settings** section of the admin panel.

## 3. Managing Posts

Once logged into the admin panel, you'll see the **Manage Posts** section.

### 3.1. Creating a New Post

1.  Click the **"New Post"** button.
2.  Fill in the **Title**, **Excerpt** (a short summary), and **Category** (e.g., "Travel", "Personal").
3.  **Featured Image:** Click the upload area or drag and drop an image file. This image will appear at the top of your post and in the post card on the homepage.
4.  **Content:** Use the rich text editor to write your post. You can use the toolbar buttons to format text (bold, italic, lists, links).
5.  Click **"Publish"** to make your post live on the blog, or **"Save Draft"** to save it for later editing.

### 3.2. Editing an Existing Post

1.  In the **Manage Posts** list, find the post you want to edit.
2.  Click the **"Edit"** (pencil icon) button next to the post.
3.  The post editor will open with your existing content. Make your changes.
4.  Click **"Publish"** or **"Save Draft"** to save your changes.

### 3.3. Deleting a Post

1.  In the **Manage Posts** list, find the post you want to delete.
2.  Click the **"Delete"** (trash can icon) button next to the post.
3.  Confirm your decision in the pop-up window.

## 4. Blog Settings

Click the **"Settings"** button in the admin header to access blog settings.

*   **Blog Title:** Change the main title of your blog.
*   **Tagline:** Update the subtitle that appears below your blog title.
*   **Description:** Edit the meta description for SEO purposes.
*   **Admin Password:** Enter a new password here to change your admin login password. Leave blank to keep the current one.
*   Click **"Save Settings"** to apply your changes.

### 4.1. Data Management (Backup & Restore)

*   **Export All Data:** Click this button to download a JSON file containing all your posts, settings, and subscriber information. This is your blog's backup!
*   **Import Data:** Click this button, then select a previously exported JSON file to restore your blog's data. This is useful for moving your blog or restoring from a backup.

## 5. Email Subscription and Contact Forms

*   **Email Subscription:** Visitors can subscribe to your blog on the homepage. Their email addresses are stored locally in your browser's storage. You can access these by exporting your data from the admin panel.
*   **Contact Form:** Visitors can send you messages. These messages are also stored locally and can be exported via the admin panel.

## 6. SEO Basics

Your blog is set up with basic SEO features:

*   **Meta Title & Description:** These are automatically generated from your blog title and description (set in settings) and post titles/excerpts. These help search engines understand your content.
*   **Semantic HTML:** The website uses proper HTML tags (e.g., `<h1>`, `<p>`, `<article>`) to structure content, which is good for SEO.
*   **Mobile-Friendly:** The design is responsive, meaning it looks good on all devices, which search engines favor.

## 7. How to Deploy Your Blog

Since this blog is built with plain HTML, CSS, and JavaScript, it's very easy to deploy:

1.  **Upload Files:** Simply upload the entire `bobs-blog` folder (including `index.html`, `admin.html`, `css/`, `js/`, `images/`, `data/`, and `README.md`) to any web hosting service.
2.  **Access:** Once uploaded, your blog will be accessible via the URL provided by your hosting service.

That's it! You don't need a database or a complex server setup. All your content is stored directly in your browser's local storage.

Happy blogging, Bob!
