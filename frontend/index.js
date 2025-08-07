// In-memory data storage (can be replaced with API calls or localStorage)
let productsData = {
    1: {
        id: 1,
        name: "Wireless Bluetooth Headphones",
        price: "$79.99",
        icon: "🎧",
        reviews: [
            { id: 1, rating: 5, text: "Amazing sound quality! Perfect for workouts.", votes: { up: 8, down: 1 }, userVote: null },
            { id: 2, rating: 4, text: "Good battery life, comfortable fit.", votes: { up: 5, down: 0 }, userVote: null }
        ]
    },
    2: {
        id: 2,
        name: "Smart Fitness Watch",
        price: "$199.99", 
        icon: "⌚",
        reviews: [
            { id: 3, rating: 4, text: "Great for tracking workouts, but battery could be better.", votes: { up: 12, down: 3 }, userVote: null }
        ]
    },
    3: {
        id: 3,
        name: "Organic Green Tea Set",
        price: "$24.99",
        icon: "🍵", 
        reviews: [
            { id: 4, rating: 5, text: "Delicious and refreshing! Love the variety.", votes: { up: 15, down: 0 }, userVote: null },
            { id: 5, rating: 5, text: "Premium quality, great packaging.", votes: { up: 9, down: 1 }, userVote: null }
        ]
    },
    4: {
        id: 4,
        name: "Portable Phone Charger",
        price: "$29.99",
        icon: "🔋",
        reviews: [
            { id: 6, rating: 2, text: "Charges slowly and gets quite hot.", votes: { up: 3, down: 8 }, userVote: null },
            { id: 7, rating: 3, text: "Decent for emergencies but not great.", votes: { up: 2, down: 4 }, userVote: null }
        ]
    }
};

let nextReviewId = 8;

// Calculate average rating for a product
function calculateAverageRating(reviews) {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
}

// Determine product tag based on rating and review count
function getProductTag(avgRating, reviewCount) {
    if (avgRating >= 4.5 && reviewCount >= 2) return 'best-seller';
    if (avgRating < 3) return 'needs-improvement';
    return null;
}

// Render star rating HTML
function renderStars(rating, interactive = false, productId = null) {
    let starsHTML = '';
    for (let i = 1; i <= 5; i++) {
        const filled = i <= rating ? 'filled' : '';
        const interactiveClass = interactive ? 'interactive' : '';
        const onclick = interactive ? `onclick="setRating(${productId}, ${i})"` : '';
        starsHTML += `<span class="star ${filled} ${interactiveClass}" ${onclick}>★</span>`;
    }
    return starsHTML;
}

// Set rating when user clicks on stars
function setRating(productId, rating) {
    // Update all stars up to the selected rating
    const stars = document.querySelectorAll(`#product-${productId} .rating-form .star`);
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('filled');
        } else {
            star.classList.remove('filled');
        }
    });
    
    // Store the rating temporarily
    document.querySelector(`#product-${productId} .rating-form`).dataset.selectedRating = rating;
}

// Submit a new review
function submitReview(productId) {
    const product = productsData[productId];
    const ratingForm = document.querySelector(`#product-${productId} .rating-form`);
    const selectedRating = parseInt(ratingForm.dataset.selectedRating || 0);
    const reviewText = document.querySelector(`#product-${productId} .review-input`).value.trim();

    // Validation
    if (selectedRating === 0) {
        alert('Please select a rating!');
        return;
    }

    if (reviewText === '') {
        alert('Please write a review!');
        return;
    }

    // Add new review to product data
    const newReview = {
        id: nextReviewId++,
        rating: selectedRating,
        text: reviewText,
        votes: { up: 0, down: 0 },
        userVote: null
    };

    product.reviews.push(newReview);

    // Clear form
    document.querySelector(`#product-${productId} .review-input`).value = '';
    ratingForm.dataset.selectedRating = 0;
    const stars = document.querySelectorAll(`#product-${productId} .rating-form .star`);
    stars.forEach(star => star.classList.remove('filled'));

    // Re-render products to show updated reviews
    renderProducts();
}

// Handle voting on reviews
function voteReview(productId, reviewId, voteType) {
    const product = productsData[productId];
    const review = product.reviews.find(r => r.id === reviewId);
    
    if (review.userVote === voteType) {
        // Remove vote if same vote clicked
        review.votes[voteType]--;
        review.userVote = null;
    } else {
        // Remove previous vote if exists
        if (review.userVote) {
            review.votes[review.userVote]--;
        }
        // Add new vote
        review.votes[voteType]++;
        review.userVote = voteType;
    }

    // Re-render to show updated vote counts
    renderProducts();
}

// Main function to render all products
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '';

    Object.values(productsData).forEach(product => {
        const avgRating = calculateAverageRating(product.reviews);
        const tag = getProductTag(parseFloat(avgRating), product.reviews.length);
        
        // Generate tag HTML
        const tagHTML = tag ? `<span class="tag ${tag}">${tag.replace('-', ' ')}</span>` : '';
        
        // Generate reviews HTML
        const reviewsHTML = product.reviews.map(review => {
            const upActive = review.userVote === 'up' ? 'active-up' : '';
            const downActive = review.userVote === 'down' ? 'active-down' : '';
            
            return `
                <div class="review-item">
                    <div class="review-header">
                        <div class="review-rating">${renderStars(review.rating)}</div>
                    </div>
                    <div class="review-text">${review.text}</div>
                    <div class="review-actions">
                        <button class="vote-btn ${upActive}" onclick="voteReview(${product.id}, ${review.id}, 'up')">
                            👍 <span class="vote-count">${review.votes.up}</span>
                        </button>
                        <button class="vote-btn ${downActive}" onclick="voteReview(${product.id}, ${review.id}, 'down')">
                            👎 <span class="vote-count">${review.votes.down}</span>
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        // Generate complete product card HTML
        const productHTML = `
            <div class="product-card" id="product-${product.id}">
                <div class="product-image">
                    <div class="product-tags">${tagHTML}</div>
                    ${product.icon}
                </div>
                <div class="product-info">
                    <div class="product-title">${product.name}</div>
                    <div class="product-price">${product.price}</div>
                    
                    <div class="rating-section">
                        <div class="current-rating">
                            <div class="stars">${renderStars(Math.round(avgRating))}</div>
                            <div class="rating-info">
                                ${avgRating} stars (${product.reviews.length} reviews)
                            </div>
                        </div>
                        
                        <div class="review-form rating-form" data-selected-rating="0">
                            <h4>Rate this product:</h4>
                            <div class="stars">${renderStars(0, true, product.id)}</div>
                            <textarea class="review-input" placeholder="Share your experience with this product..."></textarea>
                            <button class="submit-btn" onclick="submitReview(${product.id})">Submit Review</button>
                        </div>
                    </div>
                    
                    <div class="reviews-list scrollbar">
                        ${reviewsHTML}
                    </div>
                </div>
            </div>
        `;
        
        grid.innerHTML += productHTML;
    });
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    renderProducts();
});

// Optional: Export functions for external use or testing
// window.eCommerceReviews = {
//     renderProducts,
//     submitReview,
//     voteReview,
//     setRating
// };