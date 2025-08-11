// Global variables
let allStates = [];
let currentPlaces = [];
let filteredPlaces = [];
let currentState = '';
let currentCategory = 'all';
let searchQuery = '';

// DOM elements
const stateSelect = document.getElementById('stateSelect');
const placesContainer = document.getElementById('placesContainer');
const statsBar = document.getElementById('statsBar');
const categoryFilters = document.getElementById('categoryFilters');
const totalPlacesEl = document.getElementById('totalPlaces');
const filteredPlacesEl = document.getElementById('filteredPlaces');
const selectedStateEl = document.getElementById('selectedState');

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing explore places page');
    loadStates();
    setupEventListeners();
    initializeAnimations();
});

// Initialize animations
function initializeAnimations() {
    // Add entrance animations to elements
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe elements for animation
    document.querySelectorAll('.place-card, .stat-item, .filter-btn').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// Load all available states
async function loadStates() {
    try {
        showLoadingStates();
        const response = await fetch('/api/get-states');
        const data = await response.json();
        
        if (data.states) {
            allStates = data.states;
            populateStateDropdown();
            hideLoadingStates();
        }
    } catch (error) {
        console.error('Error loading states:', error);
        showError('Failed to load states. Please try again.');
    }
}

// Show loading for states
function showLoadingStates() {
    stateSelect.innerHTML = '<option value="">Loading states...</option>';
    stateSelect.disabled = true;
}

// Hide loading for states
function hideLoadingStates() {
    stateSelect.disabled = false;
}

// Populate state dropdown
function populateStateDropdown() {
    stateSelect.innerHTML = '<option value="">Choose a state to explore...</option>';
    
    allStates.forEach((state, index) => {
        const option = document.createElement('option');
        option.value = state;
        option.textContent = state;
        option.style.animationDelay = `${index * 0.05}s`;
        stateSelect.appendChild(option);
    });
}

// Setup event listeners
function setupEventListeners() {
    // State selection
    stateSelect.addEventListener('change', handleStateChange);
    
    // Search functionality removed - using only category filters
    
    // Category filters
    categoryFilters.addEventListener('click', handleCategoryFilter);
    
    // Add 3D hover effects to cards
    setupCardHoverEffects();
}

// Setup hover effects for place cards (3D effects removed)
function setupCardHoverEffects() {
    // 3D hover effects have been removed for better accessibility
}

// Handle state change
async function handleStateChange() {
    const selectedState = stateSelect.value;
    console.log('State changed to:', selectedState);

    if (!selectedState) {
        resetView();
        return;
    }

    currentState = selectedState;
    
    // Add loading animation to state selector
    const stateSelector = document.querySelector('.state-selector');
    stateSelector.style.transform = 'scale(0.98)';
    
    showLoading();
    await loadPlacesForState(selectedState);
    
    // Reset state selector
    setTimeout(() => {
        stateSelector.style.transform = 'scale(1)';
    }, 500);
}

// Load places for selected state
async function loadPlacesForState(state) {
    try {
        console.log('Loading places for state:', state);
        const response = await fetch(`/api/get-places-by-state?state=${encodeURIComponent(state)}`);
        const data = await response.json();
        console.log('API response:', data);

        if (data.places && data.places.length > 0) {
            currentPlaces = data.places;
            filteredPlaces = [...currentPlaces];
            console.log('Places loaded:', currentPlaces.length);
            displayPlaces();
            updateStats();
            showFilters();
            animateStats();
        } else {
            console.log('No places found for state:', state);
            showNoPlaces();
        }
    } catch (error) {
        console.error('Error loading places:', error);
        showError('Failed to load places. Please try again.');
    }
}

// Handle search
function handleSearch(value) {
    searchQuery = value.toLowerCase();
    filterPlaces();
}

// Handle category filter
function handleCategoryFilter(event) {
    if (event.target.classList.contains('filter-btn')) {
        // Update active filter with animation
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
            btn.style.transform = 'scale(1)';
        });
        
        event.target.classList.add('active');
        event.target.style.transform = 'scale(1.1)';
        
        setTimeout(() => {
            event.target.style.transform = 'scale(1)';
        }, 200);
        
        currentCategory = event.target.dataset.category;
        filterPlaces();
    }
}

// Filter places based on search and category
function filterPlaces() {
    const startTime = performance.now();
    
    filteredPlaces = currentPlaces.filter(place => {
        const matchesSearch = !searchQuery || 
            place.name.toLowerCase().includes(searchQuery) ||
            place.description.toLowerCase().includes(searchQuery) ||
            place.city.toLowerCase().includes(searchQuery);
        
        const matchesCategory = currentCategory === 'all' || 
            (place.category && place.category === currentCategory);
        
        return matchesSearch && matchesCategory;
    });
    
    displayPlaces();
    updateStats();
    
    // Log performance
    const endTime = performance.now();
    console.log(`Filtering took ${endTime - startTime} milliseconds`);
}

// Display places in grid with staggered animation
function displayPlaces() {
    console.log('Displaying places:', filteredPlaces.length);

    if (filteredPlaces.length === 0) {
        showNoPlaces();
        return;
    }

    const placesGrid = document.createElement('div');
    placesGrid.className = 'places-grid';
    placesGrid.style.display = 'grid';
    placesGrid.style.visibility = 'visible';
    placesGrid.style.opacity = '1';

    filteredPlaces.forEach((place, index) => {
        const placeCard = createPlaceCard(place, index);
        placesGrid.appendChild(placeCard);
    });

    // Clear container and add grid
    placesContainer.innerHTML = '';
    placesContainer.appendChild(placesGrid);

    // Ensure container is visible
    placesContainer.style.display = 'block';
    placesContainer.style.visibility = 'visible';
    placesContainer.style.opacity = '1';

    console.log('Places grid appended, cards count:', placesGrid.children.length);

    // Animate cards entrance
    setTimeout(() => {
        animateCardsEntrance();
    }, 100);
}

// Animate cards entrance
function animateCardsEntrance() {
    const cards = document.querySelectorAll('.place-card');
    console.log('Animating cards:', cards.length);

    cards.forEach((card, index) => {
        // Ensure card is visible first
        card.style.display = 'block';
        card.style.visibility = 'visible';

        // Set initial animation state
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px) scale(0.95)';

        setTimeout(() => {
            card.style.transition = 'all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0) scale(1)';
        }, index * 100 + 50);
    });
}

// Create place card with enhanced styling
function createPlaceCard(place, index) {
    const card = document.createElement('div');
    card.className = 'place-card';
    card.style.animationDelay = `${index * 0.1}s`;
    card.style.display = 'block';
    card.style.visibility = 'visible';
    card.style.opacity = '1';

    // Handle missing or poor quality data
    const image = place.image && place.image.trim() !== ''
        ? place.image
        : getDefaultImageForCategory(place.category || 'attraction');

    const category = place.category || 'Tourist Attraction';
    const city = place.city && place.city !== 'Unknown City' ? place.city : currentState;
    const description = place.description && place.description.length > 10
        ? place.description.substring(0, 150) + (place.description.length > 150 ? '...' : '')
        : `Explore this beautiful ${category.toLowerCase()} in ${city}`;

    console.log('Creating card for:', place.name);

    card.innerHTML = `
        <img src="${image}" alt="${place.name}" class="place-card-image"
             onerror="this.src='${getDefaultImageForCategory(category)}'">
        <div class="place-card-content">
            <h3 class="place-card-title">${place.name}</h3>
            <p class="place-card-location">
                <i class="fas fa-map-marker-alt"></i>
                ${city}
            </p>
            <p class="place-card-description">${description}</p>
            <div class="place-card-actions">
                <button class="plan-trip-btn" onclick="planTripToPlace('${place.name}', '${city}')">
                    <i class="fas fa-route"></i> Plan Trip
                </button>
                <span class="place-category-tag">${category}</span>
            </div>
        </div>
    `;

    // Add click event to show more details
    card.addEventListener('click', () => showPlaceDetails(place));

    return card;
}

// Get default image based on category
function getDefaultImageForCategory(category) {
    const categoryImages = {
        'temple': 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=400&h=300&fit=crop',
        'monument': 'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=400&h=300&fit=crop',
        'nature': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        'beach': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop',
        'hill-station': 'https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=400&h=300&fit=crop',
        'palace': 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=400&h=300&fit=crop',
        'fort': 'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=400&h=300&fit=crop',
        'default': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'
    };

    const categoryKey = category.toLowerCase().replace(/\s+/g, '-');
    return categoryImages[categoryKey] || categoryImages['default'];
}

// Show place details modal with enhanced animation
function showPlaceDetails(place) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        backdrop-filter: blur(15px);
        opacity: 0;
        transition: opacity 0.4s ease;
    `;
    
    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background: white;
        border-radius: 25px;
        padding: 3rem;
        max-width: 800px;
        max-height: 85vh;
        overflow-y: auto;
        position: relative;
        transform: scale(0.8) translateY(50px);
        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        box-shadow: 0 30px 60px rgba(0, 0, 0, 0.3);
    `;
    
    const image = place.image || 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop';
    const category = place.category || 'Attraction';
    
    modalContent.innerHTML = `
        <button onclick="this.closest('.modal').remove()" style="
            position: absolute;
            top: 1.5rem;
            right: 1.5rem;
            background: rgba(0, 0, 0, 0.1);
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            color: #666;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
        " onmouseover="this.style.background='rgba(0,0,0,0.2)'" onmouseout="this.style.background='rgba(0,0,0,0.1)'">&times;</button>
        
        <img src="${image}" alt="${place.name}" style="
            width: 100%;
            height: 350px;
            object-fit: cover;
            border-radius: 20px;
            margin-bottom: 2rem;
            box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
        " onerror="this.src='https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'">
        
        <h2 style="margin-bottom: 1rem; color: #333; font-size: 2.5rem; font-weight: 800;">${place.name}</h2>
        <p style="color: #666; margin-bottom: 1.5rem; font-size: 1.1rem;">
            <i class="fas fa-map-marker-alt"></i> 
            ${place.city || 'Unknown City'}
        </p>
        <span style="
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 0.6rem 1.2rem;
            border-radius: 25px;
            font-size: 0.9rem;
            margin-bottom: 1.5rem;
            box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
        ">${category}</span>
        
        <p style="line-height: 1.8; color: #555; margin-bottom: 2rem; font-size: 1.1rem;">
            ${place.description || 'No description available.'}
        </p>
        
        ${place.nearby_hotels ? `
        <div style="margin-top: 1.5rem; padding: 1.5rem; background: #f8f9fa; border-radius: 15px;">
            <h4 style="margin-bottom: 0.8rem; color: #333;">Nearby Hotels</h4>
            <p style="color: #666;">${place.nearby_hotels}</p>
        </div>
        ` : ''}
        
        <div style="margin-top: 3rem; text-align: center; display: flex; gap: 1.5rem; justify-content: center; flex-wrap: wrap;">
            <button onclick="planTripToPlace('${place.name}', '${place.city}')" style="
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border: none;
                padding: 1.2rem 2.5rem;
                border-radius: 30px;
                cursor: pointer;
                font-size: 1.2rem;
                font-weight: 600;
                box-shadow: 0 15px 35px rgba(102, 126, 234, 0.3);
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                gap: 0.8rem;
            " onmouseover="this.style.transform='translateY(-3px) scale(1.05)'" onmouseout="this.style.transform='translateY(0) scale(1)'">
                <i class="fas fa-plane"></i> Plan Trip Here
            </button>
            <button onclick="this.closest('.modal').remove()" style="
                background: #f8f9fa;
                color: #666;
                border: 2px solid #ddd;
                padding: 1.2rem 2.5rem;
                border-radius: 30px;
                cursor: pointer;
                font-size: 1.2rem;
                font-weight: 600;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                gap: 0.8rem;
            " onmouseover="this.style.background='#e9ecef'; this.style.transform='translateY(-3px)'" onmouseout="this.style.background='#f8f9fa'; this.style.transform='translateY(0)'">
                <i class="fas fa-times"></i> Close
            </button>
        </div>
    `;
    
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
    
    // Animate modal entrance
    setTimeout(() => {
        modal.style.opacity = '1';
        modalContent.style.transform = 'scale(1) translateY(0)';
    }, 10);
    
    // Close modal on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.opacity = '0';
            modalContent.style.transform = 'scale(0.8) translateY(50px)';
            setTimeout(() => modal.remove(), 300);
        }
    });
}

// Plan trip to specific place
function planTripToPlace(placeName, cityName) {
    // Add loading animation
    const button = event.target;
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Planning...';
    button.disabled = true;
    
    // Store the selected place in localStorage for the trip planner
    localStorage.setItem('selectedPlace', JSON.stringify({
        name: placeName,
        city: cityName
    }));
    
    // Redirect to trip planner with delay for animation
    setTimeout(() => {
        window.location.href = '/plan-trip';
    }, 1000);
}

// Update statistics with animation
function updateStats() {
    totalPlacesEl.textContent = currentPlaces.length;
    filteredPlacesEl.textContent = filteredPlaces.length;
    selectedStateEl.textContent = currentState;
}

// Animate statistics
function animateStats() {
    const stats = [totalPlacesEl, filteredPlacesEl];
    stats.forEach((stat, index) => {
        const finalValue = parseInt(stat.textContent);
        animateNumber(stat, 0, finalValue, 1000 + (index * 200));
    });
}

// Animate number counting
function animateNumber(element, start, end, duration) {
    const startTime = performance.now();
    const difference = end - start;
    
    function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = Math.floor(start + (difference * progress));
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }
    
    requestAnimationFrame(updateNumber);
}

// Show loading state with enhanced animation
function showLoading() {
    placesContainer.innerHTML = `
        <div class="loading">
            <div style="position: relative; display: inline-block;">
                <i class="fas fa-spinner fa-spin fa-4x" style="color: #667eea; margin-bottom: 1.5rem;"></i>
                <div style="
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 60px;
                    height: 60px;
                    border: 3px solid rgba(102, 126, 234, 0.2);
                    border-top: 3px solid #667eea;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                "></div>
            </div>
            <p style="font-size: 1.3rem; margin-top: 1rem; margin-bottom: 0.5rem;">Loading places for ${currentState}...</p>
            <p style="color: #999; font-size: 1rem;">Discovering amazing destinations</p>
            <div style="
                width: 250px;
                height: 6px;
                background: rgba(102, 126, 234, 0.2);
                border-radius: 3px;
                margin: 1.5rem auto;
                overflow: hidden;
            ">
                <div style="
                    width: 30%;
                    height: 100%;
                    background: linear-gradient(135deg, #667eea, #764ba2);
                    border-radius: 3px;
                    animation: loading 2s ease-in-out infinite;
                "></div>
            </div>
        </div>
    `;
}

// Show no places message with enhanced styling
function showNoPlaces() {
    placesContainer.innerHTML = `
        <div class="no-places">
            <div style="
                width: 120px;
                height: 120px;
                background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1));
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 2rem;
            ">
                <i class="fas fa-map-marked-alt" style="font-size: 3rem; color: #667eea;"></i>
            </div>
            <h3>No places found for ${currentState}</h3>
            <p>We couldn't find any tourist places for this state. Try selecting a different state or check back later.</p>
            <button class="retry-btn" onclick="resetView()">Select Another State</button>
        </div>
    `;
}

// Show filters with animation
function showFilters() {
    statsBar.style.display = 'block';
    categoryFilters.style.display = 'flex';
    
    // Animate filters entrance
    const filters = categoryFilters.querySelectorAll('.filter-btn');
    filters.forEach((filter, index) => {
        filter.style.opacity = '0';
        filter.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            filter.style.transition = 'all 0.4s ease';
            filter.style.opacity = '1';
            filter.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Reset view with smooth transitions
function resetView() {
    currentState = '';
    currentPlaces = [];
    filteredPlaces = [];
    searchQuery = '';
    currentCategory = 'all';
    
    // Smooth hide stats and filters
    if (statsBar.style.display !== 'none') {
        statsBar.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        statsBar.style.opacity = '0';
        statsBar.style.transform = 'translateY(-20px)';
        setTimeout(() => {
            statsBar.style.display = 'none';
        }, 300);
    }
    
    if (categoryFilters.style.display !== 'none') {
        categoryFilters.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        categoryFilters.style.opacity = '0';
        categoryFilters.style.transform = 'translateY(-20px)';
        setTimeout(() => {
            categoryFilters.style.display = 'none';
        }, 300);
    }
    
    // Reset filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector('.filter-btn[data-category="all"]').classList.add('active');
    
    placesContainer.innerHTML = `
        <div class="loading">
            <i class="fas fa-map-marked-alt fa-4x" style="color: #667eea; margin-bottom: 1.5rem;"></i>
            <p style="font-size: 1.2rem;">Select a state to explore tourist places</p>
        </div>
    `;
}

// Show error message with enhanced styling
function showError(message) {
    placesContainer.innerHTML = `
        <div class="loading">
            <div style="
                width: 120px;
                height: 120px;
                background: linear-gradient(135deg, rgba(220, 53, 69, 0.1), rgba(220, 53, 69, 0.05));
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 2rem;
            ">
                <i class="fas fa-exclamation-triangle fa-3x" style="color: #dc3545;"></i>
            </div>
            <h3 style="color: #dc3545; margin-bottom: 1rem;">Oops! Something went wrong</h3>
            <p style="color: #666;">${message}</p>
        </div>
    `;
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        0% { transform: translate(-50%, -50%) rotate(0deg); }
        100% { transform: translate(-50%, -50%) rotate(360deg); }
    }
    
    @keyframes loading {
        0%, 100% { transform: translateX(-100%); }
        50% { transform: translateX(300%); }
    }
    
    .card-image-container {
        position: relative;
        overflow: hidden;
    }
    
    .card-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(135deg, rgba(102, 126, 234, 0.8), rgba(118, 75, 162, 0.8));
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    .place-card:hover .card-overlay {
        opacity: 1;
    }
    
    .overlay-content {
        color: white;
        text-align: center;
    }
    
    .overlay-content i {
        font-size: 2rem;
        margin-bottom: 0.5rem;
        display: block;
    }
`;
document.head.appendChild(style);
