// Universal Search Functionality for Smart Yatra Planner
// This script provides global search capability across all pages

let universalAutocompleteService = null;
let universalPlacesService = null;
let universalMap = null;
let isUniversalSearching = false;

// Initialize universal search when Google Maps loads
function initUniversalSearch() {
    // Call the original initMap function if it exists (for trip planner page)
    if (typeof initMap === 'function' && window.location.pathname.includes('trip-planner')) {
        initMap();
    }

    if (typeof google !== 'undefined' && google.maps && google.maps.places) {
        universalAutocompleteService = new google.maps.places.AutocompleteService();
        
        // Create a hidden map for places service if not already available
        if (!universalMap) {
            const hiddenMapDiv = document.createElement('div');
            hiddenMapDiv.style.display = 'none';
            document.body.appendChild(hiddenMapDiv);
            
            universalMap = new google.maps.Map(hiddenMapDiv, {
                center: { lat: 20.5937, lng: 78.9629 }, // Center of India
                zoom: 5
            });
        }
        
        universalPlacesService = new google.maps.places.PlacesService(universalMap);
        
        console.log('Universal search initialized successfully');
    } else {
        // Retry after a short delay if Google Maps isn't loaded yet
        setTimeout(initUniversalSearch, 1000);
    }
}

// Create universal search bar
function createUniversalSearchBar() {
    const searchBarHTML = `
        <div class="universal-search-container">
            <div class="universal-search-bar">
                <div class="search-input-wrapper">
                    <i class="fas fa-search search-icon"></i>
                    <input type="text" 
                           id="universalSearchInput" 
                           placeholder="Search any place in India..." 
                           autocomplete="off">
                    <button class="search-clear-btn" onclick="clearUniversalSearch()" style="display: none;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="universal-suggestions" id="universalSuggestions" style="display: none;">
                    <!-- Search suggestions will appear here -->
                </div>
            </div>
        </div>
    `;
    
    return searchBarHTML;
}

// Handle universal search input
function handleUniversalSearch() {
    const searchInput = document.getElementById('universalSearchInput');
    const searchValue = searchInput.value.trim();
    const clearBtn = document.querySelector('.search-clear-btn');
    
    // Show/hide clear button
    if (searchValue.length > 0) {
        clearBtn.style.display = 'block';
    } else {
        clearBtn.style.display = 'none';
        hideUniversalSuggestions();
        return;
    }
    
    if (searchValue.length < 2) {
        hideUniversalSuggestions();
        return;
    }
    
    // Debounce search
    clearTimeout(window.universalSearchTimeout);
    window.universalSearchTimeout = setTimeout(() => {
        performUniversalSearch(searchValue);
    }, 300);
}

// Perform search using Google Places API
function performUniversalSearch(searchValue) {
    if (!universalAutocompleteService || isUniversalSearching) {
        return;
    }
    
    isUniversalSearching = true;
    
    // Search for places in India
    const request = {
        input: searchValue,
        componentRestrictions: { country: 'IN' },
        types: ['geocode', 'establishment'],
        language: 'en'
    };
    
    universalAutocompleteService.getPlacePredictions(request, (predictions, status) => {
        isUniversalSearching = false;
        
        if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
            displayUniversalSuggestions(predictions);
        } else {
            hideUniversalSuggestions();
        }
    });
}

// Display search suggestions
function displayUniversalSuggestions(predictions) {
    const suggestionsContainer = document.getElementById('universalSuggestions');
    
    if (!predictions || predictions.length === 0) {
        hideUniversalSuggestions();
        return;
    }
    
    const currentPage = getCurrentPageType();
    
    suggestionsContainer.innerHTML = predictions.slice(0, 8).map(prediction => {
        const mainText = prediction.structured_formatting.main_text;
        const secondaryText = prediction.structured_formatting.secondary_text || '';
        
        return `
            <div class="universal-suggestion-item" onclick="selectUniversalPlace('${prediction.place_id}', '${prediction.description.replace(/'/g, "\\'")}', '${mainText.replace(/'/g, "\\'")}')">
                <div class="suggestion-icon">
                    <i class="fas fa-map-marker-alt"></i>
                </div>
                <div class="suggestion-content">
                    <div class="suggestion-main">${mainText}</div>
                    <div class="suggestion-secondary">${secondaryText}</div>
                </div>
                <div class="suggestion-action">
                    <span class="action-text">${getActionText(currentPage)}</span>
                    <i class="fas fa-arrow-right"></i>
                </div>
            </div>
        `;
    }).join('');
    
    suggestionsContainer.style.display = 'block';
    positionUniversalSuggestions();
}

// Get current page type
function getCurrentPageType() {
    const path = window.location.pathname;
    
    if (path.includes('trip-planner')) return 'trip-planner';
    if (path.includes('plan-trip')) return 'plan-trip';
    if (path.includes('explore-places')) return 'explore-places';
    if (path.includes('explore-state')) return 'explore-state';
    return 'home';
}

// Get action text based on current page
function getActionText(pageType) {
    switch (pageType) {
        case 'trip-planner':
            return 'Plan Trip';
        case 'plan-trip':
            return 'Explore';
        case 'explore-places':
            return 'View Places';
        case 'explore-state':
            return 'Explore State';
        default:
            return 'Go to Place';
    }
}

// Handle place selection
function selectUniversalPlace(placeId, description, mainText) {
    const searchInput = document.getElementById('universalSearchInput');
    searchInput.value = description;
    
    hideUniversalSuggestions();
    
    // Get place details and navigate
    getPlaceDetailsAndNavigate(placeId, description, mainText);
}

// Get place details and navigate to appropriate page
function getPlaceDetailsAndNavigate(placeId, description, mainText) {
    if (!universalPlacesService) {
        console.error('Places service not initialized');
        return;
    }
    
    showUniversalSearchLoading();
    
    const request = {
        placeId: placeId,
        fields: ['name', 'geometry', 'formatted_address', 'place_id', 'types', 'address_components']
    };
    
    universalPlacesService.getDetails(request, (place, status) => {
        hideUniversalSearchLoading();
        
        if (status === google.maps.places.PlacesServiceStatus.OK) {
            navigateToPlace(place, description, mainText);
        } else {
            alert('Unable to get details for the selected location. Please try another search.');
        }
    });
}

// Navigate to appropriate page based on place type and current page
function navigateToPlace(place, description, mainText) {
    const currentPage = getCurrentPageType();
    const placeName = place.name;
    const coordinates = place.geometry.location;
    
    // Store place data in sessionStorage for use on destination page
    const placeData = {
        name: placeName,
        description: description,
        mainText: mainText,
        placeId: place.place_id,
        coordinates: {
            lat: coordinates.lat(),
            lng: coordinates.lng()
        },
        address: place.formatted_address,
        types: place.types
    };
    
    sessionStorage.setItem('selectedPlace', JSON.stringify(placeData));
    
    // Determine destination based on place type and user preference
    const stateInfo = extractStateFromPlace(place);
    
    // Navigation logic
    if (currentPage === 'trip-planner') {
        // If already on trip planner, trigger search for this place
        if (typeof searchDestinationsWithGoogleAPI === 'function') {
            document.getElementById('citySearch').value = mainText;
            searchDestinationsWithGoogleAPI(mainText);
        }
    } else {
        // Navigate to trip planner with this place
        window.location.href = `/trip-planner?place=${encodeURIComponent(mainText)}&placeId=${place.place_id}`;
    }
}

// Extract state information from place
function extractStateFromPlace(place) {
    if (!place.address_components) return null;
    
    for (const component of place.address_components) {
        if (component.types.includes('administrative_area_level_1')) {
            return {
                name: component.long_name,
                shortName: component.short_name
            };
        }
    }
    return null;
}

// Show loading indicator
function showUniversalSearchLoading() {
    const suggestionsContainer = document.getElementById('universalSuggestions');
    suggestionsContainer.innerHTML = `
        <div class="universal-search-loading">
            <i class="fas fa-spinner fa-spin"></i>
            <span>Getting place details...</span>
        </div>
    `;
    suggestionsContainer.style.display = 'block';
}

// Hide loading indicator
function hideUniversalSearchLoading() {
    hideUniversalSuggestions();
}

// Hide suggestions
function hideUniversalSuggestions() {
    const suggestionsContainer = document.getElementById('universalSuggestions');
    if (suggestionsContainer) {
        suggestionsContainer.style.display = 'none';
    }
}

// Clear search
function clearUniversalSearch() {
    const searchInput = document.getElementById('universalSearchInput');
    const clearBtn = document.querySelector('.search-clear-btn');
    
    searchInput.value = '';
    clearBtn.style.display = 'none';
    hideUniversalSuggestions();
    searchInput.focus();
}

// Position suggestions container
function positionUniversalSuggestions() {
    const searchInput = document.getElementById('universalSearchInput');
    const suggestionsContainer = document.getElementById('universalSuggestions');
    
    if (searchInput && suggestionsContainer) {
        const rect = searchInput.getBoundingClientRect();
        suggestionsContainer.style.top = (rect.bottom + window.scrollY + 5) + 'px';
        suggestionsContainer.style.left = rect.left + 'px';
        suggestionsContainer.style.width = rect.width + 'px';
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize universal search after a short delay to ensure Google Maps is loaded
    setTimeout(initUniversalSearch, 1000);
    
    // Add event listeners if search input exists
    const searchInput = document.getElementById('universalSearchInput');
    if (searchInput) {
        searchInput.addEventListener('input', handleUniversalSearch);
        searchInput.addEventListener('focus', function() {
            if (this.value.length >= 2) {
                performUniversalSearch(this.value);
            }
        });
        searchInput.addEventListener('blur', function() {
            // Delay hiding to allow click on suggestions
            setTimeout(hideUniversalSuggestions, 200);
        });
    }
    
    // Handle window resize
    window.addEventListener('resize', function() {
        const suggestionsContainer = document.getElementById('universalSuggestions');
        if (suggestionsContainer && suggestionsContainer.style.display === 'block') {
            positionUniversalSuggestions();
        }
    });
});

// Export functions for global use
window.initUniversalSearch = initUniversalSearch;
window.createUniversalSearchBar = createUniversalSearchBar;
window.handleUniversalSearch = handleUniversalSearch;
window.selectUniversalPlace = selectUniversalPlace;
window.clearUniversalSearch = clearUniversalSearch;
