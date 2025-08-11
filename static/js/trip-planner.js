// Smart Trip Planner JavaScript with Google Maps Integration

// Global variables
let selectedAttractions = [];
let customPlaces = [];
let selectedPreferences = [];
let currentCity = '';
let currentCityCoords = null;
let map = null;
let service = null;
let markers = [];
let nearbyPlaces = [];
let currentPlaceType = 'all';
let searchRadius = 50000; // 50km default
let hotelSearchRadius = 5000; // 5km default for hotels
let hotelsByPlace = {}; // Store hotels for each selected place
let weatherByPlace = {}; // Store weather data for each selected place
let weatherUnits = 'metric'; // Default to Celsius
let weatherApiKey = 'YOUR_OPENWEATHER_API_KEY'; // Configure in production
let generatedItinerary = null; // Store the generated itinerary
let transportationMatrix = {}; // Store transportation data between places
let distanceMatrixService = null; // Google Distance Matrix service
let optimizationSettings = {
    optimizeRoutes: true,
    includeBreaks: true,
    considerWeather: true
};

// Tourist attractions database
const attractionsDatabase = {
    'delhi': [
        { name: 'Red Fort', type: 'heritage', description: 'Historic Mughal fortress' },
        { name: 'India Gate', type: 'heritage', description: 'War memorial and iconic landmark' },
        { name: 'Qutub Minar', type: 'heritage', description: 'UNESCO World Heritage Site' },
        { name: 'Lotus Temple', type: 'spiritual', description: 'Bahai House of Worship' },
        { name: 'Humayun\'s Tomb', type: 'heritage', description: 'Mughal architecture masterpiece' },
        { name: 'Akshardham Temple', type: 'spiritual', description: 'Modern Hindu temple complex' }
    ],
    'mumbai': [
        { name: 'Gateway of India', type: 'heritage', description: 'Iconic arch monument' },
        { name: 'Marine Drive', type: 'nature', description: 'Scenic coastal road' },
        { name: 'Elephanta Caves', type: 'heritage', description: 'Ancient rock-cut caves' },
        { name: 'Chhatrapati Shivaji Terminus', type: 'heritage', description: 'Victorian Gothic railway station' },
        { name: 'Juhu Beach', type: 'nature', description: 'Popular beach destination' },
        { name: 'Siddhivinayak Temple', type: 'spiritual', description: 'Famous Ganesha temple' }
    ],
    'jaipur': [
        { name: 'Hawa Mahal', type: 'heritage', description: 'Palace of Winds' },
        { name: 'Amber Fort', type: 'heritage', description: 'Hilltop fort with stunning views' },
        { name: 'City Palace', type: 'heritage', description: 'Royal palace complex' },
        { name: 'Jantar Mantar', type: 'heritage', description: 'Astronomical observatory' },
        { name: 'Nahargarh Fort', type: 'heritage', description: 'Fort with panoramic city views' },
        { name: 'Jal Mahal', type: 'heritage', description: 'Water palace in Man Sagar Lake' }
    ],
    'agra': [
        { name: 'Taj Mahal', type: 'heritage', description: 'Wonder of the World' },
        { name: 'Agra Fort', type: 'heritage', description: 'Mughal fortress' },
        { name: 'Fatehpur Sikri', type: 'heritage', description: 'Abandoned Mughal city' },
        { name: 'Mehtab Bagh', type: 'nature', description: 'Garden with Taj Mahal views' },
        { name: 'Itimad-ud-Daulah', type: 'heritage', description: 'Baby Taj tomb' }
    ],
    'goa': [
        { name: 'Baga Beach', type: 'beach', description: 'Popular beach with water sports' },
        { name: 'Calangute Beach', type: 'beach', description: 'Queen of beaches' },
        { name: 'Basilica of Bom Jesus', type: 'heritage', description: 'UNESCO World Heritage church' },
        { name: 'Fort Aguada', type: 'heritage', description: 'Portuguese fort' },
        { name: 'Dudhsagar Falls', type: 'nature', description: 'Spectacular waterfall' },
        { name: 'Anjuna Beach', type: 'beach', description: 'Hippie beach with flea market' }
    ],
    'kochi': [
        { name: 'Chinese Fishing Nets', type: 'heritage', description: 'Iconic fishing nets' },
        { name: 'Mattancherry Palace', type: 'heritage', description: 'Dutch Palace with murals' },
        { name: 'Jewish Synagogue', type: 'heritage', description: 'Historic synagogue' },
        { name: 'Fort Kochi Beach', type: 'nature', description: 'Historic beach area' },
        { name: 'St. Francis Church', type: 'heritage', description: 'Oldest European church in India' }
    ],
    'varanasi': [
        { name: 'Kashi Vishwanath Temple', type: 'spiritual', description: 'Sacred Hindu temple' },
        { name: 'Dashashwamedh Ghat', type: 'spiritual', description: 'Main ghat for Ganga Aarti' },
        { name: 'Sarnath', type: 'spiritual', description: 'Buddhist pilgrimage site' },
        { name: 'Manikarnika Ghat', type: 'spiritual', description: 'Sacred cremation ghat' },
        { name: 'Ramnagar Fort', type: 'heritage', description: 'Historic fort and museum' }
    ],
    'rishikesh': [
        { name: 'Laxman Jhula', type: 'spiritual', description: 'Iconic suspension bridge' },
        { name: 'Ram Jhula', type: 'spiritual', description: 'Sacred bridge over Ganges' },
        { name: 'Triveni Ghat', type: 'spiritual', description: 'Holy bathing ghat' },
        { name: 'Beatles Ashram', type: 'heritage', description: 'Abandoned ashram with graffiti' },
        { name: 'Neelkanth Mahadev Temple', type: 'spiritual', description: 'Ancient Shiva temple' }
    ],
    'manali': [
        { name: 'Rohtang Pass', type: 'nature', description: 'High mountain pass with snow' },
        { name: 'Solang Valley', type: 'adventure', description: 'Adventure sports destination' },
        { name: 'Hadimba Temple', type: 'spiritual', description: 'Ancient wooden temple' },
        { name: 'Old Manali', type: 'nature', description: 'Charming village area' },
        { name: 'Manu Temple', type: 'spiritual', description: 'Temple dedicated to sage Manu' }
    ]
};

// Enhanced destination search - supports any location in India
let autocompleteService = null;
let placesService = null;
let searchResults = [];
let isSearching = false;

// Google Maps initialization
function initMap() {
    console.log('Initializing Google Maps...');

    // Default center (India)
    const defaultCenter = { lat: 20.5937, lng: 78.9629 };

    // Initialize map
    map = new google.maps.Map(document.getElementById('map'), {
        zoom: 5,
        center: defaultCenter,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
        styles: [
            {
                featureType: 'poi',
                elementType: 'labels',
                stylers: [{ visibility: 'on' }]
            }
        ]
    });

    // Initialize Places service
    service = new google.maps.places.PlacesService(map);
    placesService = service;

    // Initialize Distance Matrix service
    distanceMatrixService = new google.maps.DistanceMatrixService();

    // Initialize Autocomplete service for enhanced search
    autocompleteService = new google.maps.places.AutocompleteService();

    console.log('Google Maps, Places, and Distance Matrix services initialized successfully');
}

// Initialize the trip planner
document.addEventListener('DOMContentLoaded', function() {
    console.log('Trip Planner initialized');

    // Set up event listeners
    setupEventListeners();

    // Check for URL parameters from universal search
    checkURLParameters();

    // Initialize with default values
    updateSelectedPlaces();

    // Initialize map if Google Maps is loaded
    if (typeof google !== 'undefined' && google.maps) {
        initMap();
    } else {
        // Show fallback message if Google Maps is not available
        showGoogleMapsError();
    }
});

// Check URL parameters for pre-selected place
function checkURLParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    const placeName = urlParams.get('place');
    const placeId = urlParams.get('placeId');

    if (placeName) {
        // Set the search input
        const citySearch = document.getElementById('citySearch');
        if (citySearch) {
            citySearch.value = placeName;
        }

        // Check sessionStorage for detailed place data
        const storedPlaceData = sessionStorage.getItem('selectedPlace');
        if (storedPlaceData) {
            try {
                const placeData = JSON.parse(storedPlaceData);

                // Set current city and coordinates
                currentCity = placeData.name;
                currentCityCoords = new google.maps.LatLng(placeData.coordinates.lat, placeData.coordinates.lng);

                // Update map if available
                if (map) {
                    map.setCenter(currentCityCoords);
                    map.setZoom(12);
                }

                // Trigger search for tourist attractions
                setTimeout(() => {
                    if (typeof searchDestinationsWithGoogleAPI === 'function') {
                        searchDestinationsWithGoogleAPI(placeName);
                    }
                }, 1000);

                // Clear the stored data
                sessionStorage.removeItem('selectedPlace');

            } catch (error) {
                console.error('Error parsing stored place data:', error);
            }
        } else if (placeId) {
            // Fallback: search using place name
            setTimeout(() => {
                if (typeof searchDestinationsWithGoogleAPI === 'function') {
                    searchDestinationsWithGoogleAPI(placeName);
                }
            }, 1000);
        }

        // Clean up URL
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);
    }
}

// Show error message when Google Maps is not available
function showGoogleMapsError() {
    const mapContainer = document.getElementById('map');
    if (mapContainer) {
        mapContainer.innerHTML = `
            <div class="maps-error">
                <i class="fas fa-exclamation-triangle"></i>
                <h4>Google Maps Not Available</h4>
                <p>Please configure your Google Maps API key to enable map features.</p>
                <p>See README_GOOGLE_MAPS_SETUP.md for setup instructions.</p>
            </div>
        `;
        mapContainer.style.display = 'flex';
        mapContainer.style.alignItems = 'center';
        mapContainer.style.justifyContent = 'center';
        mapContainer.style.background = '#f8f9fa';
        mapContainer.style.border = '2px dashed #dee2e6';
    }
}

function setupEventListeners() {
    // City selection listeners
    const citySearch = document.getElementById('citySearch');
    const cityDropdown = document.getElementById('cityDropdown');

    citySearch.addEventListener('input', handleCitySearch);
    citySearch.addEventListener('focus', showSearchSuggestions);
    citySearch.addEventListener('blur', hideSearchSuggestions);
    cityDropdown.addEventListener('change', handleCitySelection);

    // Trip details listeners
    const tripDays = document.getElementById('tripDays');
    const travelType = document.getElementById('travelType');
    const numPersons = document.getElementById('numPersons');

    tripDays.addEventListener('change', updateTripSummary);
    travelType.addEventListener('change', updateTripSummary);
    numPersons.addEventListener('change', updateTripSummary);

    // Create autocomplete container
    createAutocompleteContainer();
}

function createAutocompleteContainer() {
    const searchContainer = document.querySelector('.search-container');
    const autocompleteDiv = document.createElement('div');
    autocompleteDiv.id = 'autocomplete-suggestions';
    autocompleteDiv.className = 'autocomplete-suggestions';
    searchContainer.appendChild(autocompleteDiv);
}

function handleCitySearch() {
    const searchValue = document.getElementById('citySearch').value.trim();

    if (searchValue.length < 2) {
        hideSearchSuggestions();
        return;
    }

    // Debounce search to avoid too many API calls
    clearTimeout(window.searchTimeout);
    window.searchTimeout = setTimeout(() => {
        searchDestinationsWithGoogleAPI(searchValue);
    }, 300);
}

function searchDestinationsWithGoogleAPI(searchValue) {
    if (!autocompleteService || isSearching) {
        return;
    }

    isSearching = true;

    // Search for places in India
    const request = {
        input: searchValue,
        componentRestrictions: { country: 'IN' }, // Restrict to India
        types: ['(cities)'], // Focus on cities and localities
        language: 'en'
    };

    autocompleteService.getPlacePredictions(request, (predictions, status) => {
        isSearching = false;

        if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
            displaySearchSuggestions(predictions);
        } else {
            // Fallback to broader search if cities search fails
            searchBroaderDestinations(searchValue);
        }
    });
}

function searchBroaderDestinations(searchValue) {
    if (!autocompleteService) return;

    const request = {
        input: searchValue,
        componentRestrictions: { country: 'IN' },
        types: ['establishment', 'geocode'], // Broader search
        language: 'en'
    };

    autocompleteService.getPlacePredictions(request, (predictions, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
            displaySearchSuggestions(predictions);
        } else {
            hideSearchSuggestions();
        }
    });
}

function displaySearchSuggestions(predictions) {
    const suggestionsContainer = document.getElementById('autocomplete-suggestions');

    if (!predictions || predictions.length === 0) {
        suggestionsContainer.style.display = 'none';
        return;
    }

    suggestionsContainer.innerHTML = predictions.slice(0, 8).map(prediction => `
        <div class="suggestion-item" onclick="selectGoogleSuggestion('${prediction.place_id}', '${prediction.description.replace(/'/g, "\\'")}')">
            <i class="fas fa-map-pin"></i>
            <div class="suggestion-content">
                <div class="suggestion-main">${prediction.structured_formatting.main_text}</div>
                <div class="suggestion-secondary">${prediction.structured_formatting.secondary_text || ''}</div>
            </div>
        </div>
    `).join('');

    suggestionsContainer.style.display = 'block';

    // Position the suggestions container
    const searchInput = document.getElementById('citySearch');
    const rect = searchInput.getBoundingClientRect();
    suggestionsContainer.style.top = (rect.bottom + window.scrollY) + 'px';
    suggestionsContainer.style.left = rect.left + 'px';
    suggestionsContainer.style.width = rect.width + 'px';
}

function hideSearchSuggestions() {
    const suggestionsContainer = document.getElementById('autocomplete-suggestions');
    if (suggestionsContainer) {
        suggestionsContainer.style.display = 'none';
    }
}

function showSearchSuggestions() {
    const searchValue = document.getElementById('citySearch').value.trim();
    if (searchValue.length >= 2) {
        searchDestinationsWithGoogleAPI(searchValue);
    }
}

function selectGoogleSuggestion(placeId, description) {
    const citySearch = document.getElementById('citySearch');
    citySearch.value = description;

    hideSearchSuggestions();

    // Get place details and search for tourist attractions
    getPlaceDetailsAndSearchAttractions(placeId, description);
}

function getPlaceDetailsAndSearchAttractions(placeId, description) {
    if (!placesService) {
        console.error('Places service not initialized');
        return;
    }

    // Show loading indicator
    showSearchLoadingIndicator();

    const request = {
        placeId: placeId,
        fields: ['name', 'geometry', 'formatted_address', 'place_id', 'types']
    };

    placesService.getDetails(request, (place, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
            // Set current location
            currentCity = place.name;
            currentCityCoords = place.geometry.location;

            // Update map center
            if (map) {
                map.setCenter(place.geometry.location);
                map.setZoom(12);
            }

            // Search for tourist attractions in this area
            searchTouristAttractionsInArea(place);
        } else {
            hideSearchLoadingIndicator();
            alert('Unable to get details for the selected location. Please try another search.');
        }
    });
}

function searchTouristAttractionsInArea(selectedPlace) {
    const location = selectedPlace.geometry.location;

    // Search for tourist attractions within a radius
    const searchRadius = 50000; // 50km radius

    const request = {
        location: location,
        radius: searchRadius,
        type: 'tourist_attraction',
        language: 'en'
    };

    placesService.nearbySearch(request, (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
            // Also search for other points of interest
            searchAdditionalPOIs(location, results, selectedPlace);
        } else {
            hideSearchLoadingIndicator();
            displaySearchResults([], selectedPlace);
        }
    });
}

function searchAdditionalPOIs(location, touristAttractions, selectedPlace) {
    const additionalTypes = ['museum', 'park', 'zoo', 'amusement_park', 'aquarium', 'art_gallery', 'church', 'hindu_temple', 'mosque'];
    let completedSearches = 0;
    let allResults = [...touristAttractions];

    additionalTypes.forEach(type => {
        const request = {
            location: location,
            radius: 50000,
            type: type,
            language: 'en'
        };

        placesService.nearbySearch(request, (results, status) => {
            completedSearches++;

            if (status === google.maps.places.PlacesServiceStatus.OK) {
                allResults = allResults.concat(results);
            }

            // When all searches are complete
            if (completedSearches === additionalTypes.length) {
                // Remove duplicates and process results
                const uniqueResults = removeDuplicatePlaces(allResults);
                hideSearchLoadingIndicator();
                displaySearchResults(uniqueResults, selectedPlace);
            }
        });
    });
}

function removeDuplicatePlaces(places) {
    const seen = new Set();
    return places.filter(place => {
        if (seen.has(place.place_id)) {
            return false;
        }
        seen.add(place.place_id);
        return true;
    });
}

// Legacy function for backward compatibility
function selectSuggestion(city) {
    const citySearch = document.getElementById('citySearch');
    citySearch.value = city;
    hideSearchSuggestions();

    // Trigger Google search for this city
    searchDestinationsWithGoogleAPI(city);
}

function showSearchLoadingIndicator() {
    const placesContainer = document.getElementById('placesContainer');
    placesContainer.innerHTML = `
        <div class="search-loading">
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
            </div>
            <h3>Discovering Amazing Places...</h3>
            <p>Searching for tourist attractions and points of interest in your selected destination</p>
        </div>
    `;
    placesContainer.style.display = 'block';
}

function hideSearchLoadingIndicator() {
    // Loading will be hidden when results are displayed
}

function displaySearchResults(places, selectedPlace) {
    const placesContainer = document.getElementById('placesContainer');

    if (!places || places.length === 0) {
        placesContainer.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search"></i>
                <h3>No tourist attractions found</h3>
                <p>We couldn't find any tourist attractions in ${selectedPlace.name}. Try searching for a different location.</p>
            </div>
        `;
        return;
    }

    // Sort places by rating and popularity
    const sortedPlaces = places
        .filter(place => place.rating && place.rating > 3.5) // Filter by minimum rating
        .sort((a, b) => {
            // Sort by rating first, then by user_ratings_total
            if (b.rating !== a.rating) {
                return b.rating - a.rating;
            }
            return (b.user_ratings_total || 0) - (a.user_ratings_total || 0);
        })
        .slice(0, 20); // Limit to top 20 places

    // Display results
    placesContainer.innerHTML = `
        <div class="search-results-header">
            <h2>Tourist Attractions in ${selectedPlace.name}</h2>
            <p>Found ${sortedPlaces.length} amazing places to visit</p>
        </div>
        <div class="places-grid">
            ${sortedPlaces.map(place => generatePlaceCard(place)).join('')}
        </div>
    `;

    placesContainer.style.display = 'block';

    // Scroll to results
    placesContainer.scrollIntoView({ behavior: 'smooth' });
}

function generatePlaceCard(place) {
    const rating = place.rating ? place.rating.toFixed(1) : 'N/A';
    const totalRatings = place.user_ratings_total ? `(${place.user_ratings_total} reviews)` : '';

    // Get photo URL with better fallback handling
    let photoUrl = 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format';
    if (place.photos && place.photos[0]) {
        try {
            photoUrl = place.photos[0].getUrl({ maxWidth: 300, maxHeight: 200 });
        } catch (error) {
            console.warn('Error getting photo URL:', error);
        }
    }

    const types = place.types ? place.types
        .filter(type => !['establishment', 'point_of_interest'].includes(type))
        .slice(0, 2)
        .map(type => type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()))
        .join(', ') : 'Tourist Attraction';

    return `
        <div class="place-card google-place" data-place-id="${place.place_id}">
            <div class="place-image">
                <img src="${photoUrl}"
                     alt="${place.name}"
                     loading="lazy"
                     onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format';">
                <div class="place-rating">
                    <i class="fas fa-star"></i>
                    <span>${rating}</span>
                </div>
            </div>
            <div class="place-info">
                <h3>${place.name}</h3>
                <p class="place-type">${types}</p>
                <p class="place-address">${place.vicinity || place.formatted_address || ''}</p>
                <div class="place-stats">
                    <span class="rating-count">${totalRatings}</span>
                </div>
            </div>
            <div class="place-actions">
                <button class="select-place-btn" onclick="selectGooglePlace('${place.place_id}', '${place.name.replace(/'/g, "\\'")}', 'google_place')">
                    <i class="fas fa-plus"></i>
                    Add to Trip
                </button>
                <button class="view-place-btn" onclick="viewPlaceOnMap('${place.place_id}')">
                    <i class="fas fa-map-marker-alt"></i>
                    View on Map
                </button>
            </div>
        </div>
    `;
}

function selectGooglePlace(placeId, placeName, type) {
    // Get detailed place information
    const request = {
        placeId: placeId,
        fields: ['name', 'geometry', 'formatted_address', 'place_id', 'rating', 'photos', 'types', 'opening_hours']
    };

    placesService.getDetails(request, (place, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
            const placeData = {
                name: place.name,
                type: type,
                location: place.geometry.location,
                place_id: place.place_id,
                rating: place.rating,
                address: place.formatted_address,
                photos: place.photos,
                types: place.types,
                opening_hours: place.opening_hours
            };

            addPlaceToSelection(placeData);
        } else {
            alert('Unable to get place details. Please try again.');
        }
    });
}

function viewPlaceOnMap(placeId) {
    const request = {
        placeId: placeId,
        fields: ['name', 'geometry']
    };

    placesService.getDetails(request, (place, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
            map.setCenter(place.geometry.location);
            map.setZoom(15);

            // Add marker
            new google.maps.Marker({
                position: place.geometry.location,
                map: map,
                title: place.name
            });
        }
    });
}

function addPlaceToSelection(placeData) {
    // Check if place is already selected
    if (selectedAttractions.some(place => place.place_id === placeData.place_id)) {
        alert('This place is already added to your trip!');
        return;
    }

    selectedAttractions.push(placeData);
    updateSelectedPlacesDisplay();

    // Show success message
    showPlaceAddedMessage(placeData.name);
}

function showPlaceAddedMessage(placeName) {
    const message = document.createElement('div');
    message.className = 'place-added-message';
    message.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${placeName} added to your trip!</span>
    `;

    document.body.appendChild(message);

    setTimeout(() => {
        message.classList.add('show');
    }, 100);

    setTimeout(() => {
        message.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(message);
        }, 300);
    }, 3000);
}



function handleCitySelection() {
    const cityDropdown = document.getElementById('cityDropdown');
    const citySearch = document.getElementById('citySearch');

    currentCity = cityDropdown.value;

    if (currentCity) {
        // Update search input
        const cityName = cityDropdown.options[cityDropdown.selectedIndex].text;
        citySearch.value = cityName;

        // Geocode the city to get coordinates
        geocodeCity(cityName);

        // Load attractions for selected city
        loadSuggestedAttractions(currentCity);

        // Clear previous selections
        selectedAttractions = [];
        updateSelectedPlaces();

        // Enable refresh button
        document.querySelector('.refresh-places-btn').disabled = false;
    }
}

// Geocode city name to get coordinates
function geocodeCity(cityName) {
    if (!map) {
        console.error('Map not initialized');
        return;
    }

    const geocoder = new google.maps.Geocoder();

    geocoder.geocode({
        address: cityName + ', India',
        componentRestrictions: { country: 'IN' }
    }, (results, status) => {
        if (status === 'OK' && results[0]) {
            currentCityCoords = results[0].geometry.location;

            // Center map on city
            map.setCenter(currentCityCoords);
            map.setZoom(12);

            // Clear existing markers
            clearMarkers();

            // Add city marker
            const cityMarker = new google.maps.Marker({
                position: currentCityCoords,
                map: map,
                title: cityName,
                icon: {
                    url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
                    scaledSize: new google.maps.Size(40, 40)
                }
            });

            markers.push(cityMarker);

            // Search for nearby places
            searchNearbyPlaces();

        } else {
            console.error('Geocoding failed:', status);
            alert('Could not find location for: ' + cityName);
        }
    });
}

// Search for nearby tourist places using Google Places API
function searchNearbyPlaces() {
    if (!service || !currentCityCoords) {
        console.error('Places service or city coordinates not available');
        return;
    }

    // Show loading
    document.getElementById('loadingPlaces').style.display = 'flex';
    document.getElementById('nearbyAttractions').innerHTML = '';

    const request = {
        location: currentCityCoords,
        radius: searchRadius,
        type: currentPlaceType === 'all' ? 'tourist_attraction' : currentPlaceType,
        keyword: 'tourist attraction landmark monument temple'
    };

    // If searching for all types, use multiple searches
    if (currentPlaceType === 'all') {
        searchMultipleTypes();
    } else {
        service.nearbySearch(request, handlePlacesResults);
    }
}

// Search multiple place types for comprehensive results
function searchMultipleTypes() {
    const types = ['tourist_attraction', 'museum', 'park', 'place_of_worship', 'amusement_park'];
    let completedSearches = 0;
    nearbyPlaces = [];

    types.forEach(type => {
        const request = {
            location: currentCityCoords,
            radius: searchRadius,
            type: type
        };

        service.nearbySearch(request, (results, status) => {
            completedSearches++;

            if (status === google.maps.places.PlacesServiceStatus.OK) {
                nearbyPlaces = nearbyPlaces.concat(results);
            }

            // When all searches complete
            if (completedSearches === types.length) {
                // Remove duplicates and sort by rating
                nearbyPlaces = removeDuplicatePlaces(nearbyPlaces);
                nearbyPlaces.sort((a, b) => (b.rating || 0) - (a.rating || 0));

                displayNearbyPlaces(nearbyPlaces);
                addPlaceMarkersToMap(nearbyPlaces);

                // Hide loading
                document.getElementById('loadingPlaces').style.display = 'none';
            }
        });
    });
}

// Handle places search results
function handlePlacesResults(results, status) {
    document.getElementById('loadingPlaces').style.display = 'none';

    if (status === google.maps.places.PlacesServiceStatus.OK) {
        nearbyPlaces = results;
        displayNearbyPlaces(results);
        addPlaceMarkersToMap(results);
    } else {
        console.error('Places search failed:', status);
        document.getElementById('nearbyAttractions').innerHTML = `
            <div class="no-places-found">
                <i class="fas fa-exclamation-triangle"></i>
                <p>No places found. Try adjusting the search radius or type.</p>
            </div>
        `;
    }
}

// Display nearby places in the UI
function displayNearbyPlaces(places) {
    const container = document.getElementById('nearbyAttractions');

    if (!places || places.length === 0) {
        container.innerHTML = `
            <div class="no-places-found">
                <i class="fas fa-search"></i>
                <p>No tourist places found in this area. Try increasing the search radius.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = places.map((place, index) => {
        const distance = currentCityCoords ?
            calculateDistance(currentCityCoords, place.geometry.location) : 0;

        // Get photo URL with better fallback handling
        let photoUrl = 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=150&h=150&fit=crop&auto=format';
        if (place.photos && place.photos[0]) {
            try {
                photoUrl = place.photos[0].getUrl({ maxWidth: 150, maxHeight: 150 });
            } catch (error) {
                console.warn('Error getting photo URL for nearby place:', error);
            }
        }

        const isSelected = selectedAttractions.some(attr => attr.place_id === place.place_id);

        return `
            <div class="attraction-item ${isSelected ? 'selected' : ''}" data-place-id="${place.place_id}">
                <div class="attraction-info">
                    <h4>${place.name}</h4>
                    <p>${place.vicinity || 'Tourist attraction'}</p>
                    <div class="attraction-meta">
                        ${place.rating ? `
                            <div class="attraction-rating">
                                <i class="fas fa-star"></i>
                                <span>${place.rating.toFixed(1)}</span>
                            </div>
                        ` : ''}
                        <div class="attraction-distance">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${distance.toFixed(1)} km</span>
                        </div>
                    </div>
                </div>
                <img src="${photoUrl}" alt="${place.name}" class="attraction-photo"
                     onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=150&h=150&fit=crop&auto=format';">
                <div class="attraction-actions">
                    <button class="attraction-select ${isSelected ? 'selected' : ''}"
                            onclick="toggleGooglePlace(${index})">
                        <i class="fas ${isSelected ? 'fa-check' : 'fa-plus'}"></i>
                        ${isSelected ? 'Selected' : 'Select'}
                    </button>
                    <button class="view-on-map-btn" onclick="focusOnPlace(${index})">
                        <i class="fas fa-map-pin"></i>
                        View on Map
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Add place markers to map
function addPlaceMarkersToMap(places) {
    // Clear existing place markers (keep city marker)
    markers.slice(1).forEach(marker => marker.setMap(null));
    markers = markers.slice(0, 1);

    places.forEach((place, index) => {
        const marker = new google.maps.Marker({
            position: place.geometry.location,
            map: map,
            title: place.name,
            icon: {
                url: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
                scaledSize: new google.maps.Size(30, 30)
            }
        });

        // Add info window
        const infoWindow = new google.maps.InfoWindow({
            content: `
                <div style="max-width: 200px;">
                    <h4 style="margin: 0 0 8px 0; color: #333;">${place.name}</h4>
                    <p style="margin: 0 0 8px 0; color: #666; font-size: 14px;">${place.vicinity || 'Tourist attraction'}</p>
                    ${place.rating ? `
                        <div style="display: flex; align-items: center; gap: 4px; margin-bottom: 8px;">
                            <span style="color: #ffa500;">★</span>
                            <span style="font-size: 14px;">${place.rating.toFixed(1)}</span>
                        </div>
                    ` : ''}
                    <button onclick="selectPlaceFromMap('${place.place_id}')"
                            style="background: #ff9933; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">
                        Select Place
                    </button>
                </div>
            `
        });

        marker.addListener('click', () => {
            infoWindow.open(map, marker);
        });

        markers.push(marker);
    });
}

// Calculate distance between two points
function calculateDistance(pos1, pos2) {
    const R = 6371; // Earth's radius in km
    const dLat = (pos2.lat() - pos1.lat()) * Math.PI / 180;
    const dLon = (pos2.lng() - pos1.lng()) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(pos1.lat() * Math.PI / 180) * Math.cos(pos2.lat() * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Remove duplicate places based on place_id
function removeDuplicatePlaces(places) {
    const seen = new Set();
    return places.filter(place => {
        if (seen.has(place.place_id)) {
            return false;
        }
        seen.add(place.place_id);
        return true;
    });
}

// Clear all markers from map
function clearMarkers() {
    markers.forEach(marker => marker.setMap(null));
    markers = [];
}

function searchCities() {
    const searchValue = document.getElementById('citySearch').value;
    if (searchValue.trim()) {
        // Use geocoding to search for the city
        geocodeCity(searchValue);
    }
}

function loadSuggestedAttractions(city) {
    const attractionsGrid = document.getElementById('suggestedAttractions');
    const attractions = attractionsDatabase[city] || [];
    
    if (attractions.length === 0) {
        attractionsGrid.innerHTML = '<p class="no-attractions">No attractions found for this city. Try adding custom places.</p>';
        return;
    }
    
    attractionsGrid.innerHTML = attractions.map((attraction, index) => `
        <div class="attraction-item" data-index="${index}" onclick="toggleAttraction(${index})">
            <div class="attraction-info">
                <h4>${attraction.name}</h4>
                <p>${attraction.description}</p>
                <span class="attraction-type">${attraction.type}</span>
            </div>
            <button class="attraction-select" onclick="event.stopPropagation(); toggleAttraction(${index})">
                Select
            </button>
        </div>
    `).join('');
}

// Toggle Google Place selection
function toggleGooglePlace(index) {
    const place = nearbyPlaces[index];
    if (!place) return;

    const placeElement = document.querySelector(`[data-place-id="${place.place_id}"]`);
    const button = placeElement.querySelector('.attraction-select');

    // Check if already selected
    const existingIndex = selectedAttractions.findIndex(a => a.place_id === place.place_id);

    if (existingIndex > -1) {
        // Remove from selection
        selectedAttractions.splice(existingIndex, 1);
        placeElement.classList.remove('selected');
        button.innerHTML = '<i class="fas fa-plus"></i> Select';
        button.classList.remove('selected');

        // Update marker color
        updateMarkerColor(place.place_id, false);
    } else {
        // Add to selection
        const attractionData = {
            name: place.name,
            description: place.vicinity || 'Tourist attraction',
            type: 'google_place',
            place_id: place.place_id,
            rating: place.rating,
            location: place.geometry.location,
            photos: place.photos
        };

        selectedAttractions.push(attractionData);
        placeElement.classList.add('selected');
        button.innerHTML = '<i class="fas fa-check"></i> Selected';
        button.classList.add('selected');

        // Update marker color
        updateMarkerColor(place.place_id, true);
    }

    updateSelectedPlaces();
}

// Select place from map info window
function selectPlaceFromMap(placeId) {
    const placeIndex = nearbyPlaces.findIndex(p => p.place_id === placeId);
    if (placeIndex !== -1) {
        toggleGooglePlace(placeIndex);
    }
}

// Focus on place in map
function focusOnPlace(index) {
    const place = nearbyPlaces[index];
    if (place && map) {
        map.setCenter(place.geometry.location);
        map.setZoom(16);

        // Find and trigger marker click
        const marker = markers.find(m => m.getTitle() === place.name);
        if (marker) {
            google.maps.event.trigger(marker, 'click');
        }
    }
}

// Update marker color based on selection
function updateMarkerColor(placeId, isSelected) {
    const place = nearbyPlaces.find(p => p.place_id === placeId);
    if (!place) return;

    const marker = markers.find(m => m.getTitle() === place.name);
    if (marker) {
        marker.setIcon({
            url: isSelected ?
                'https://maps.google.com/mapfiles/ms/icons/green-dot.png' :
                'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
            scaledSize: new google.maps.Size(30, 30)
        });
    }
}

// Filter places by type
function filterPlacesByType(type) {
    currentPlaceType = type;

    // Update active tab
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-type="${type}"]`).classList.add('active');

    // Re-search with new type
    if (currentCityCoords) {
        searchNearbyPlaces();
    }
}

// Update search radius
function updateSearchRadius() {
    searchRadius = parseInt(document.getElementById('searchRadius').value);

    // Re-search with new radius
    if (currentCityCoords) {
        searchNearbyPlaces();
    }
}

// Refresh nearby places
function refreshNearbyPlaces() {
    if (currentCityCoords) {
        searchNearbyPlaces();
    }
}

function toggleAttraction(index) {
    const attractions = attractionsDatabase[currentCity] || [];
    const attraction = attractions[index];

    if (!attraction) return;

    const attractionElement = document.querySelector(`[data-index="${index}"]`);
    const button = attractionElement.querySelector('.attraction-select');

    // Check if already selected
    const existingIndex = selectedAttractions.findIndex(a => a.name === attraction.name);

    if (existingIndex > -1) {
        // Remove from selection
        selectedAttractions.splice(existingIndex, 1);
        attractionElement.classList.remove('selected');
        button.textContent = 'Select';
        button.style.background = 'var(--gradient-saffron)';
    } else {
        // Add to selection
        selectedAttractions.push(attraction);
        attractionElement.classList.add('selected');
        button.textContent = 'Selected';
        button.style.background = 'var(--gradient-emerald)';
    }

    updateSelectedPlaces();
}

function addCustomPlace() {
    const customPlaceInput = document.getElementById('customPlace');
    const placeName = customPlaceInput.value.trim();
    
    if (!placeName) {
        alert('Please enter a place name');
        return;
    }
    
    // Check if already added
    if (customPlaces.some(place => place.name.toLowerCase() === placeName.toLowerCase())) {
        alert('This place is already added');
        return;
    }
    
    const customPlace = {
        name: placeName,
        type: 'custom',
        description: 'Custom added place'
    };
    
    customPlaces.push(customPlace);
    selectedAttractions.push(customPlace);
    
    // Clear input
    customPlaceInput.value = '';
    
    // Update displays
    updateCustomPlacesList();
    updateSelectedPlaces();
}

function updateCustomPlacesList() {
    const customPlacesList = document.getElementById('customPlacesList');
    
    if (customPlaces.length === 0) {
        customPlacesList.innerHTML = '';
        return;
    }
    
    customPlacesList.innerHTML = customPlaces.map((place, index) => `
        <div class="custom-place-item">
            <div>
                <h4>${place.name}</h4>
                <p>Custom place</p>
            </div>
            <button class="remove-place-btn" onclick="removeCustomPlace(${index})">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
    `).join('');
}

function removeCustomPlace(index) {
    const place = customPlaces[index];
    
    // Remove from custom places
    customPlaces.splice(index, 1);
    
    // Remove from selected attractions
    const selectedIndex = selectedAttractions.findIndex(a => a.name === place.name);
    if (selectedIndex > -1) {
        selectedAttractions.splice(selectedIndex, 1);
    }
    
    // Update displays
    updateCustomPlacesList();
    updateSelectedPlaces();
}

function updateSelectedPlaces() {
    const selectedPlacesContainer = document.getElementById('selectedPlaces');

    if (selectedAttractions.length === 0) {
        selectedPlacesContainer.innerHTML = '<p class="no-selection">No places selected yet. Choose from suggestions or add custom places.</p>';
        hideHotelsSection();
        return;
    }

    // Show hotels section when places are selected
    showHotelsSection();
    
    selectedPlacesContainer.innerHTML = selectedAttractions.map((place, index) => `
        <div class="selected-place-item">
            <div>
                <h4>${place.name}</h4>
                <p>${place.description}</p>
                <span class="place-type">${place.type}</span>
            </div>
            <button class="remove-place-btn" onclick="removeSelectedPlace(${index})">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

function removeSelectedPlace(index) {
    const place = selectedAttractions[index];
    
    // Remove from selected attractions
    selectedAttractions.splice(index, 1);
    
    // Update attraction item if it's from suggestions
    if (attractionsDatabase[currentCity]) {
        const suggestionIndex = attractionsDatabase[currentCity].findIndex(a => a.name === place.name);
        if (suggestionIndex > -1) {
            const attractionElement = document.querySelector(`[data-index="${suggestionIndex}"]`);
            if (attractionElement) {
                attractionElement.classList.remove('selected');
                const button = attractionElement.querySelector('.attraction-select');
                button.textContent = 'Select';
                button.style.background = 'var(--gradient-saffron)';
            }
        }
    }
    
    // Remove from custom places if it's custom
    if (place.type === 'custom') {
        const customIndex = customPlaces.findIndex(p => p.name === place.name);
        if (customIndex > -1) {
            customPlaces.splice(customIndex, 1);
            updateCustomPlacesList();
        }
    }
    
    updateSelectedPlaces();
}

function adjustDays(change) {
    const daysInput = document.getElementById('tripDays');
    let currentDays = parseInt(daysInput.value) || 1;
    currentDays += change;
    
    if (currentDays < 1) currentDays = 1;
    if (currentDays > 30) currentDays = 30;
    
    daysInput.value = currentDays;
    updateTripSummary();
}

function adjustPersons(change) {
    const personsInput = document.getElementById('numPersons');
    let currentPersons = parseInt(personsInput.value) || 1;
    currentPersons += change;
    
    if (currentPersons < 1) currentPersons = 1;
    if (currentPersons > 20) currentPersons = 20;
    
    personsInput.value = currentPersons;
    updateTripSummary();
}

function togglePreference(element) {
    const preference = element.dataset.pref;
    
    if (element.classList.contains('active')) {
        element.classList.remove('active');
        selectedPreferences = selectedPreferences.filter(p => p !== preference);
    } else {
        element.classList.add('active');
        selectedPreferences.push(preference);
    }
}

function updateTripSummary() {
    // This function can be used to update trip summary in real-time
    console.log('Trip details updated');
}

function generateTripPlan() {
    // Validate inputs
    if (!currentCity) {
        alert('Please select a destination city');
        return;
    }

    if (selectedAttractions.length === 0) {
        alert('Please select at least one attraction or add custom places');
        return;
    }

    // Get trip details
    const tripDays = parseInt(document.getElementById('tripDays').value);
    const travelType = document.getElementById('travelType').value;
    const numPersons = parseInt(document.getElementById('numPersons').value);
    const budget = document.getElementById('budget').value;

    // Get optimization settings
    optimizationSettings.optimizeRoutes = document.getElementById('optimizeRoutes').checked;
    optimizationSettings.includeBreaks = document.getElementById('includeBreaks').checked;
    optimizationSettings.considerWeather = document.getElementById('considerWeather').checked;

    // Show loading state
    const generateBtn = document.querySelector('.generate-plan-btn');
    const originalText = generateBtn.innerHTML;
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating Smart Itinerary...';
    generateBtn.disabled = true;

    // Generate comprehensive itinerary
    setTimeout(async () => {
        const tripData = {
            city: currentCity,
            cityName: document.getElementById('citySearch').value,
            days: tripDays,
            travelType: travelType,
            persons: numPersons,
            budget: budget,
            attractions: selectedAttractions,
            preferences: selectedPreferences,
            hotels: hotelsByPlace,
            weather: weatherByPlace,
            optimization: optimizationSettings
        };

        try {
            generatedItinerary = await generateSmartItinerary(tripData);
            displayItinerary(generatedItinerary);
        } catch (error) {
            console.error('Error generating itinerary:', error);
            alert('Error generating itinerary. Please try again.');
        }

        // Reset button
        generateBtn.innerHTML = originalText;
        generateBtn.disabled = false;

        // Show preview section
        document.getElementById('tripPreviewSection').style.display = 'block';
        document.getElementById('tripPreviewSection').scrollIntoView({ behavior: 'smooth' });
    }, 3000);
}

function generateTripPreview(tripData) {
    const previewContent = document.getElementById('tripPreviewContent');
    
    previewContent.innerHTML = `
        <div class="trip-summary">
            <h3><i class="fas fa-map-marked-alt"></i> Trip Summary</h3>
            <div class="summary-grid">
                <div class="summary-item">
                    <strong>Destination:</strong> ${tripData.city.charAt(0).toUpperCase() + tripData.city.slice(1)}
                </div>
                <div class="summary-item">
                    <strong>Duration:</strong> ${tripData.days} days
                </div>
                <div class="summary-item">
                    <strong>Travel Type:</strong> ${tripData.travelType.charAt(0).toUpperCase() + tripData.travelType.slice(1)}
                </div>
                <div class="summary-item">
                    <strong>Group Size:</strong> ${tripData.persons} person(s)
                </div>
                <div class="summary-item">
                    <strong>Budget:</strong> ${tripData.budget.charAt(0).toUpperCase() + tripData.budget.slice(1)}
                </div>
            </div>
        </div>
        
        <div class="itinerary-preview">
            <h3><i class="fas fa-calendar-alt"></i> Suggested Itinerary</h3>
            <div class="itinerary-days">
                ${generateItinerary(tripData)}
            </div>
        </div>
        
        <div class="trip-actions">
            <button class="action-btn primary" onclick="downloadItinerary()">
                <i class="fas fa-download"></i> Download Itinerary
            </button>
            <button class="action-btn secondary" onclick="shareTrip()">
                <i class="fas fa-share"></i> Share Trip
            </button>
            <button class="action-btn secondary" onclick="modifyTrip()">
                <i class="fas fa-edit"></i> Modify Trip
            </button>
        </div>
    `;
}

function generateItinerary(tripData) {
    const days = parseInt(tripData.days);
    const attractions = tripData.attractions;
    const attractionsPerDay = Math.ceil(attractions.length / days);
    
    let itinerary = '';
    
    for (let day = 1; day <= days; day++) {
        const startIndex = (day - 1) * attractionsPerDay;
        const endIndex = Math.min(startIndex + attractionsPerDay, attractions.length);
        const dayAttractions = attractions.slice(startIndex, endIndex);
        
        itinerary += `
            <div class="day-plan">
                <h4>Day ${day}</h4>
                <div class="day-attractions">
                    ${dayAttractions.map(attraction => `
                        <div class="day-attraction">
                            <i class="fas fa-map-pin"></i>
                            <span>${attraction.name}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    return itinerary;
}

function downloadItinerary() {
    alert('Itinerary download feature would be implemented here');
}

function shareTrip() {
    if (navigator.share) {
        navigator.share({
            title: 'My Trip Plan - Smart Yatra Planner',
            text: 'Check out my trip plan created with Smart Yatra Planner',
            url: window.location.href
        });
    } else {
        alert('Trip sharing feature would be implemented here');
    }
}

function modifyTrip() {
    document.getElementById('tripPreviewSection').style.display = 'none';
    document.querySelector('.trip-planning-section').scrollIntoView({ behavior: 'smooth' });
}

// Hotel Suggestions Functions

// Show hotels section
function showHotelsSection() {
    const hotelsSection = document.getElementById('hotelsSection');
    if (hotelsSection) {
        hotelsSection.style.display = 'block';
        searchHotelsForAllPlaces();
    }

    // Also show weather section
    showWeatherSection();
}

// Hide hotels section
function hideHotelsSection() {
    const hotelsSection = document.getElementById('hotelsSection');
    if (hotelsSection) {
        hotelsSection.style.display = 'none';
    }
    hotelsByPlace = {};

    // Also hide weather section
    hideWeatherSection();
}

// Search hotels for all selected places
function searchHotelsForAllPlaces() {
    if (!service || selectedAttractions.length === 0) {
        return;
    }

    const hotelsContainer = document.getElementById('hotelsContainer');
    hotelsContainer.innerHTML = '<div class="loading-hotels"><i class="fas fa-spinner fa-spin"></i><span>Searching for hotels near your selected places...</span></div>';

    hotelsByPlace = {};
    let completedSearches = 0;
    const totalSearches = selectedAttractions.length;

    selectedAttractions.forEach((place, index) => {
        searchHotelsNearPlace(place, (hotels) => {
            hotelsByPlace[place.name] = hotels;
            completedSearches++;

            if (completedSearches === totalSearches) {
                displayAllHotels();
            }
        });
    });
}

// Search hotels near a specific place
function searchHotelsNearPlace(place, callback) {
    if (!service) {
        callback([]);
        return;
    }

    let searchLocation;

    // Determine search location based on place type
    if (place.location) {
        // Google Place with coordinates
        searchLocation = place.location;
    } else if (place.type === 'custom') {
        // Custom place - geocode the name
        geocodePlaceName(place.name, (coords) => {
            if (coords) {
                searchHotelsAtLocation(coords, callback);
            } else {
                callback([]);
            }
        });
        return;
    } else {
        // Fallback to city center
        searchLocation = currentCityCoords;
    }

    if (searchLocation) {
        searchHotelsAtLocation(searchLocation, callback);
    } else {
        callback([]);
    }
}

// Search hotels at specific location
function searchHotelsAtLocation(location, callback) {
    const request = {
        location: location,
        radius: hotelSearchRadius,
        type: 'lodging',
        keyword: 'hotel accommodation'
    };

    service.nearbySearch(request, (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
            // Sort by rating and limit to top 6 hotels
            const sortedHotels = results
                .filter(hotel => hotel.rating && hotel.rating > 3.0) // Filter low-rated hotels
                .sort((a, b) => (b.rating || 0) - (a.rating || 0))
                .slice(0, 6);
            callback(sortedHotels);
        } else {
            console.error('Hotel search failed:', status);
            callback([]);
        }
    });
}

// Geocode place name to coordinates
function geocodePlaceName(placeName, callback) {
    if (!map) {
        callback(null);
        return;
    }

    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({
        address: placeName + ', India',
        componentRestrictions: { country: 'IN' }
    }, (results, status) => {
        if (status === 'OK' && results[0]) {
            callback(results[0].geometry.location);
        } else {
            callback(null);
        }
    });
}

// Display all hotels for all places
function displayAllHotels() {
    const hotelsContainer = document.getElementById('hotelsContainer');

    if (Object.keys(hotelsByPlace).length === 0) {
        hotelsContainer.innerHTML = `
            <div class="no-hotels-found">
                <i class="fas fa-bed"></i>
                <p>No hotels found near your selected places. Try increasing the search radius.</p>
            </div>
        `;
        return;
    }

    let hotelsHTML = '';

    Object.entries(hotelsByPlace).forEach(([placeName, hotels]) => {
        if (hotels.length > 0) {
            hotelsHTML += `
                <div class="place-hotels">
                    <div class="place-hotels-header">
                        <h4>
                            <i class="fas fa-map-pin"></i>
                            Hotels near ${placeName}
                        </h4>
                        <span class="hotels-count">${hotels.length} hotel${hotels.length !== 1 ? 's' : ''} found</span>
                    </div>
                    <div class="hotels-grid">
                        ${hotels.map(hotel => createHotelCard(hotel, placeName)).join('')}
                    </div>
                </div>
            `;
        }
    });

    if (hotelsHTML === '') {
        hotelsContainer.innerHTML = `
            <div class="no-hotels-found">
                <i class="fas fa-bed"></i>
                <p>No hotels found near your selected places. Try increasing the search radius.</p>
            </div>
        `;
    } else {
        hotelsContainer.innerHTML = hotelsHTML;
    }
}

// Create hotel card HTML
function createHotelCard(hotel, placeName) {
    const rating = hotel.rating ? hotel.rating.toFixed(1) : 'N/A';
    const priceLevel = getPriceLevelText(hotel.price_level);
    const distance = calculateDistanceFromPlace(hotel, placeName);
    const mapsUrl = `https://www.google.com/maps/place/?q=place_id:${hotel.place_id}`;

    return `
        <div class="hotel-card">
            <div class="hotel-header">
                <div class="hotel-info">
                    <h5>${hotel.name}</h5>
                    <div class="hotel-address">${hotel.vicinity || 'Address not available'}</div>
                </div>
            </div>

            <div class="hotel-meta">
                ${hotel.rating ? `
                    <div class="hotel-rating">
                        <i class="fas fa-star"></i>
                        <span>${rating}</span>
                    </div>
                ` : ''}

                ${hotel.price_level !== undefined ? `
                    <div class="hotel-price-level">
                        <i class="fas fa-rupee-sign"></i>
                        <span>${priceLevel}</span>
                    </div>
                ` : ''}

                <div class="hotel-distance">
                    <i class="fas fa-route"></i>
                    <span>${distance}</span>
                </div>
            </div>

            <div class="hotel-actions">
                <a href="${mapsUrl}" target="_blank" class="hotel-maps-btn">
                    <i class="fab fa-google"></i>
                    View on Maps
                </a>
                <button class="hotel-details-btn" onclick="showHotelDetails('${hotel.place_id}')">
                    <i class="fas fa-info-circle"></i>
                    Details
                </button>
            </div>
        </div>
    `;
}

// Get price level text
function getPriceLevelText(priceLevel) {
    const priceLevels = {
        0: 'Free',
        1: 'Budget',
        2: 'Moderate',
        3: 'Expensive',
        4: 'Very Expensive'
    };
    return priceLevels[priceLevel] || 'Price N/A';
}

// Calculate distance from place (simplified)
function calculateDistanceFromPlace(hotel, placeName) {
    // This is a simplified version - in a real implementation,
    // you would calculate the actual distance between the hotel and the place
    return `${(Math.random() * 3 + 0.5).toFixed(1)} km`;
}

// Update hotel search radius
function updateHotelRadius() {
    hotelSearchRadius = parseInt(document.getElementById('hotelRadius').value);
    if (selectedAttractions.length > 0) {
        searchHotelsForAllPlaces();
    }
}

// Refresh all hotels
function refreshAllHotels() {
    if (selectedAttractions.length > 0) {
        searchHotelsForAllPlaces();
    }
}

// Show hotel details using Google Places Details API
function showHotelDetails(placeId) {
    if (!service) {
        alert('Places service not available');
        return;
    }

    const request = {
        placeId: placeId,
        fields: [
            'name', 'formatted_address', 'formatted_phone_number',
            'website', 'rating', 'user_ratings_total', 'price_level',
            'photos', 'reviews', 'opening_hours', 'types'
        ]
    };

    service.getDetails(request, (place, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
            displayHotelDetailsModal(place);
        } else {
            console.error('Place details request failed:', status);
            alert('Unable to load hotel details. Please try again.');
        }
    });
}

// Display hotel details in a modal
function displayHotelDetailsModal(place) {
    const modal = createHotelModal(place);
    document.body.appendChild(modal);

    // Show modal with animation
    setTimeout(() => {
        modal.classList.add('show');
    }, 10);

    // Close modal when clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeHotelModal(modal);
        }
    });
}

// Create hotel details modal
function createHotelModal(place) {
    const modal = document.createElement('div');
    modal.className = 'hotel-modal';

    const photos = place.photos ? place.photos.slice(0, 3).map(photo =>
        photo.getUrl({ maxWidth: 400, maxHeight: 300 })
    ) : [];

    const reviews = place.reviews ? place.reviews.slice(0, 3) : [];

    modal.innerHTML = `
        <div class="hotel-modal-content">
            <div class="hotel-modal-header">
                <h3>${place.name}</h3>
                <button class="hotel-modal-close" onclick="closeHotelModal(this.closest('.hotel-modal'))">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <div class="hotel-modal-body">
                ${photos.length > 0 ? `
                    <div class="hotel-photos">
                        <div class="hotel-photos-grid">
                            ${photos.map(photo => `
                                <img src="${photo}" alt="${place.name}" class="hotel-photo">
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <div class="hotel-details-grid">
                    <div class="hotel-basic-info">
                        <h4><i class="fas fa-info-circle"></i> Basic Information</h4>

                        ${place.formatted_address ? `
                            <div class="detail-item">
                                <i class="fas fa-map-marker-alt"></i>
                                <span>${place.formatted_address}</span>
                            </div>
                        ` : ''}

                        ${place.formatted_phone_number ? `
                            <div class="detail-item">
                                <i class="fas fa-phone"></i>
                                <a href="tel:${place.formatted_phone_number}">${place.formatted_phone_number}</a>
                            </div>
                        ` : ''}

                        ${place.website ? `
                            <div class="detail-item">
                                <i class="fas fa-globe"></i>
                                <a href="${place.website}" target="_blank">Visit Website</a>
                            </div>
                        ` : ''}

                        ${place.rating ? `
                            <div class="detail-item">
                                <i class="fas fa-star"></i>
                                <span>${place.rating.toFixed(1)} (${place.user_ratings_total || 0} reviews)</span>
                            </div>
                        ` : ''}

                        ${place.price_level !== undefined ? `
                            <div class="detail-item">
                                <i class="fas fa-rupee-sign"></i>
                                <span>${getPriceLevelText(place.price_level)}</span>
                            </div>
                        ` : ''}
                    </div>

                    ${place.opening_hours ? `
                        <div class="hotel-hours">
                            <h4><i class="fas fa-clock"></i> Opening Hours</h4>
                            <div class="hours-list">
                                ${place.opening_hours.weekday_text ?
                                    place.opening_hours.weekday_text.map(day => `
                                        <div class="hour-item">${day}</div>
                                    `).join('') :
                                    '<div class="hour-item">Hours not available</div>'
                                }
                            </div>
                        </div>
                    ` : ''}
                </div>

                ${reviews.length > 0 ? `
                    <div class="hotel-reviews">
                        <h4><i class="fas fa-comments"></i> Recent Reviews</h4>
                        <div class="reviews-list">
                            ${reviews.map(review => `
                                <div class="review-item">
                                    <div class="review-header">
                                        <span class="review-author">${review.author_name}</span>
                                        <div class="review-rating">
                                            ${Array(5).fill().map((_, i) => `
                                                <i class="fas fa-star ${i < review.rating ? 'active' : ''}"></i>
                                            `).join('')}
                                        </div>
                                    </div>
                                    <p class="review-text">${review.text}</p>
                                    <div class="review-time">${review.relative_time_description}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>

            <div class="hotel-modal-footer">
                <a href="https://www.google.com/maps/place/?q=place_id:${place.place_id}"
                   target="_blank" class="hotel-maps-btn">
                    <i class="fab fa-google"></i>
                    View on Google Maps
                </a>
                <button class="hotel-modal-close-btn" onclick="closeHotelModal(this.closest('.hotel-modal'))">
                    Close
                </button>
            </div>
        </div>
    `;

    return modal;
}

// Close hotel modal
function closeHotelModal(modal) {
    modal.classList.remove('show');
    setTimeout(() => {
        if (modal.parentNode) {
            modal.parentNode.removeChild(modal);
        }
    }, 300);
}

// Weather Information Functions

// Show weather section
function showWeatherSection() {
    const weatherSection = document.getElementById('weatherSection');
    if (weatherSection) {
        weatherSection.style.display = 'block';
        fetchWeatherForAllPlaces();
    }
}

// Hide weather section
function hideWeatherSection() {
    const weatherSection = document.getElementById('weatherSection');
    if (weatherSection) {
        weatherSection.style.display = 'none';
    }
    weatherByPlace = {};
}

// Fetch weather for all selected places
function fetchWeatherForAllPlaces() {
    if (selectedAttractions.length === 0) {
        return;
    }

    const weatherContainer = document.getElementById('weatherContainer');
    weatherContainer.innerHTML = '<div class="loading-weather"><i class="fas fa-spinner fa-spin"></i><span>Fetching weather information for your selected places...</span></div>';

    weatherByPlace = {};
    let completedRequests = 0;
    const totalRequests = selectedAttractions.length;

    selectedAttractions.forEach((place, index) => {
        fetchWeatherForPlace(place, (weatherData) => {
            if (weatherData) {
                weatherByPlace[place.name] = weatherData;
            }
            completedRequests++;

            if (completedRequests === totalRequests) {
                displayAllWeather();
            }
        });
    });
}

// Fetch weather for a specific place
function fetchWeatherForPlace(place, callback) {
    // Get coordinates for the place
    getPlaceCoordinates(place, (coords) => {
        if (coords) {
            fetchWeatherData(coords.lat, coords.lng, place.name, callback);
        } else {
            console.error('Could not get coordinates for place:', place.name);
            callback(null);
        }
    });
}

// Get coordinates for a place
function getPlaceCoordinates(place, callback) {
    if (place.location) {
        // Google Place with coordinates
        callback({
            lat: place.location.lat(),
            lng: place.location.lng()
        });
    } else if (place.type === 'custom' || !place.location) {
        // Custom place or fallback - geocode the name
        geocodePlaceForWeather(place.name, callback);
    } else {
        // Fallback to city center
        if (currentCityCoords) {
            callback({
                lat: currentCityCoords.lat(),
                lng: currentCityCoords.lng()
            });
        } else {
            callback(null);
        }
    }
}

// Geocode place name for weather
function geocodePlaceForWeather(placeName, callback) {
    if (!map) {
        callback(null);
        return;
    }

    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({
        address: placeName + ', India',
        componentRestrictions: { country: 'IN' }
    }, (results, status) => {
        if (status === 'OK' && results[0]) {
            const location = results[0].geometry.location;
            callback({
                lat: location.lat(),
                lng: location.lng()
            });
        } else {
            callback(null);
        }
    });
}

// Fetch weather data from OpenWeatherMap API
function fetchWeatherData(lat, lng, placeName, callback) {
    // Check if we have a valid API key
    if (!weatherApiKey || weatherApiKey === 'YOUR_OPENWEATHER_API_KEY') {
        console.warn('OpenWeatherMap API key not configured');
        callback(createMockWeatherData(placeName));
        return;
    }

    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${weatherApiKey}&units=${weatherUnits}`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lng}&appid=${weatherApiKey}&units=${weatherUnits}`;

    Promise.all([
        fetch(currentWeatherUrl).then(response => response.json()),
        fetch(forecastUrl).then(response => response.json())
    ])
    .then(([currentData, forecastData]) => {
        if (currentData.cod === 200 && forecastData.cod === '200') {
            const weatherData = {
                current: currentData,
                forecast: processForecastData(forecastData),
                placeName: placeName
            };
            callback(weatherData);
        } else {
            console.error('Weather API error:', currentData.message || forecastData.message);
            callback(createMockWeatherData(placeName));
        }
    })
    .catch(error => {
        console.error('Weather fetch error:', error);
        callback(createMockWeatherData(placeName));
    });
}

// Process forecast data to get daily forecasts
function processForecastData(forecastData) {
    const dailyForecasts = {};

    forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dateKey = date.toDateString();

        if (!dailyForecasts[dateKey]) {
            dailyForecasts[dateKey] = {
                date: date,
                temps: [],
                conditions: [],
                icons: [],
                humidity: [],
                windSpeed: []
            };
        }

        dailyForecasts[dateKey].temps.push(item.main.temp);
        dailyForecasts[dateKey].conditions.push(item.weather[0].description);
        dailyForecasts[dateKey].icons.push(item.weather[0].icon);
        dailyForecasts[dateKey].humidity.push(item.main.humidity);
        dailyForecasts[dateKey].windSpeed.push(item.wind.speed);
    });

    // Convert to array and get daily averages
    return Object.values(dailyForecasts).slice(0, 5).map(day => ({
        date: day.date,
        tempMax: Math.round(Math.max(...day.temps)),
        tempMin: Math.round(Math.min(...day.temps)),
        condition: day.conditions[0], // Use first condition of the day
        icon: day.icons[0], // Use first icon of the day
        humidity: Math.round(day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length),
        windSpeed: Math.round(day.windSpeed.reduce((a, b) => a + b, 0) / day.windSpeed.length)
    }));
}

// Create mock weather data when API is not available
function createMockWeatherData(placeName) {
    const mockConditions = ['clear sky', 'few clouds', 'scattered clouds', 'partly cloudy', 'sunny'];
    const mockIcons = ['01d', '02d', '03d', '04d', '01d'];

    return {
        current: {
            main: {
                temp: Math.round(Math.random() * 15 + 20), // 20-35°C
                feels_like: Math.round(Math.random() * 15 + 22),
                humidity: Math.round(Math.random() * 30 + 40), // 40-70%
                pressure: Math.round(Math.random() * 50 + 1000)
            },
            weather: [{
                main: 'Clear',
                description: mockConditions[Math.floor(Math.random() * mockConditions.length)],
                icon: mockIcons[Math.floor(Math.random() * mockIcons.length)]
            }],
            wind: {
                speed: Math.round(Math.random() * 10 + 2) // 2-12 m/s
            },
            visibility: Math.round(Math.random() * 5000 + 5000) // 5-10km
        },
        forecast: Array.from({length: 5}, (_, i) => ({
            date: new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000),
            tempMax: Math.round(Math.random() * 10 + 25),
            tempMin: Math.round(Math.random() * 10 + 15),
            condition: mockConditions[Math.floor(Math.random() * mockConditions.length)],
            icon: mockIcons[Math.floor(Math.random() * mockIcons.length)],
            humidity: Math.round(Math.random() * 30 + 40),
            windSpeed: Math.round(Math.random() * 8 + 3)
        })),
        placeName: placeName,
        isMock: true
    };
}

// Display all weather information
function displayAllWeather() {
    const weatherContainer = document.getElementById('weatherContainer');

    if (Object.keys(weatherByPlace).length === 0) {
        weatherContainer.innerHTML = `
            <div class="no-weather-found">
                <i class="fas fa-cloud-rain"></i>
                <p>No weather information available for your selected places.</p>
                <p>Please check your internet connection or try again later.</p>
            </div>
        `;
        return;
    }

    let weatherHTML = '';

    Object.entries(weatherByPlace).forEach(([placeName, weatherData]) => {
        if (weatherData) {
            weatherHTML += createWeatherCard(weatherData);
        }
    });

    if (weatherHTML === '') {
        weatherContainer.innerHTML = `
            <div class="weather-error">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Unable to load weather information. Please try again later.</p>
            </div>
        `;
    } else {
        weatherContainer.innerHTML = weatherHTML;
    }
}

// Create weather card HTML
function createWeatherCard(weatherData) {
    const current = weatherData.current;
    const forecast = weatherData.forecast;
    const tempUnit = getTemperatureUnit();
    const speedUnit = getSpeedUnit();

    return `
        <div class="place-weather">
            <div class="place-weather-header">
                <h4>
                    <i class="fas fa-map-pin"></i>
                    Weather for ${weatherData.placeName}
                </h4>
                <span class="weather-status">
                    ${weatherData.isMock ? 'Demo Data' : 'Live Data'}
                </span>
            </div>

            <div class="weather-content">
                <div class="current-weather">
                    <div class="current-weather-icon">
                        ${getWeatherIcon(current.weather[0].icon)}
                    </div>
                    <div class="current-temperature">
                        ${Math.round(current.main.temp)}${tempUnit}
                    </div>
                    <div class="current-condition">
                        ${current.weather[0].description}
                    </div>
                    <div class="current-details">
                        <div class="current-detail">
                            <div class="current-detail-label">Feels like</div>
                            <div class="current-detail-value">${Math.round(current.main.feels_like)}${tempUnit}</div>
                        </div>
                        <div class="current-detail">
                            <div class="current-detail-label">Humidity</div>
                            <div class="current-detail-value">${current.main.humidity}%</div>
                        </div>
                        <div class="current-detail">
                            <div class="current-detail-label">Wind</div>
                            <div class="current-detail-value">${current.wind.speed} ${speedUnit}</div>
                        </div>
                        <div class="current-detail">
                            <div class="current-detail-label">Pressure</div>
                            <div class="current-detail-value">${current.main.pressure} hPa</div>
                        </div>
                    </div>
                </div>

                <div class="forecast-weather">
                    <div class="forecast-header">
                        <i class="fas fa-calendar-week"></i>
                        5-Day Forecast
                    </div>
                    <div class="forecast-days">
                        ${forecast.map(day => `
                            <div class="forecast-day">
                                <div class="forecast-date">
                                    <div class="forecast-day-name">${getDayName(day.date)}</div>
                                    <div class="forecast-day-date">${formatDate(day.date)}</div>
                                </div>
                                <div class="forecast-icon">
                                    ${getWeatherIcon(day.icon)}
                                </div>
                                <div class="forecast-condition">${day.condition}</div>
                                <div class="forecast-temps">
                                    <div class="forecast-high">${day.tempMax}${tempUnit}</div>
                                    <div class="forecast-low">${day.tempMin}${tempUnit}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Get weather icon (using Font Awesome icons)
function getWeatherIcon(iconCode) {
    const iconMap = {
        '01d': '<i class="fas fa-sun" style="color: #ffd700;"></i>', // clear sky day
        '01n': '<i class="fas fa-moon" style="color: #4169e1;"></i>', // clear sky night
        '02d': '<i class="fas fa-cloud-sun" style="color: #ffd700;"></i>', // few clouds day
        '02n': '<i class="fas fa-cloud-moon" style="color: #4169e1;"></i>', // few clouds night
        '03d': '<i class="fas fa-cloud" style="color: #87ceeb;"></i>', // scattered clouds
        '03n': '<i class="fas fa-cloud" style="color: #87ceeb;"></i>',
        '04d': '<i class="fas fa-clouds" style="color: #696969;"></i>', // broken clouds
        '04n': '<i class="fas fa-clouds" style="color: #696969;"></i>',
        '09d': '<i class="fas fa-cloud-rain" style="color: #4682b4;"></i>', // shower rain
        '09n': '<i class="fas fa-cloud-rain" style="color: #4682b4;"></i>',
        '10d': '<i class="fas fa-cloud-sun-rain" style="color: #4682b4;"></i>', // rain day
        '10n': '<i class="fas fa-cloud-moon-rain" style="color: #4682b4;"></i>', // rain night
        '11d': '<i class="fas fa-bolt" style="color: #ffd700;"></i>', // thunderstorm
        '11n': '<i class="fas fa-bolt" style="color: #ffd700;"></i>',
        '13d': '<i class="fas fa-snowflake" style="color: #87ceeb;"></i>', // snow
        '13n': '<i class="fas fa-snowflake" style="color: #87ceeb;"></i>',
        '50d': '<i class="fas fa-smog" style="color: #696969;"></i>', // mist
        '50n': '<i class="fas fa-smog" style="color: #696969;"></i>'
    };

    return iconMap[iconCode] || '<i class="fas fa-question" style="color: #666;"></i>';
}

// Get temperature unit symbol
function getTemperatureUnit() {
    switch(weatherUnits) {
        case 'metric': return '°C';
        case 'imperial': return '°F';
        case 'kelvin': return 'K';
        default: return '°C';
    }
}

// Get speed unit
function getSpeedUnit() {
    switch(weatherUnits) {
        case 'metric': return 'm/s';
        case 'imperial': return 'mph';
        default: return 'm/s';
    }
}

// Get day name from date
function getDayName(date) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[date.getDay()];
}

// Format date for display
function formatDate(date) {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}/${day}`;
}

// Update weather units
function updateWeatherUnits() {
    weatherUnits = document.getElementById('weatherUnits').value;
    if (Object.keys(weatherByPlace).length > 0) {
        fetchWeatherForAllPlaces(); // Refresh with new units
    }
}

// Refresh all weather data
function refreshAllWeather() {
    if (selectedAttractions.length > 0) {
        fetchWeatherForAllPlaces();
    }
}

// Smart Itinerary Generation Functions

// Generate comprehensive smart itinerary
async function generateSmartItinerary(tripData) {
    console.log('Generating smart itinerary for:', tripData);

    // Step 1: Optimize attraction order based on location and preferences
    const optimizedAttractions = optimizeAttractionOrder(tripData.attractions, tripData.optimization);

    // Step 2: Distribute attractions across days
    const dailyDistribution = distributeAttractionsAcrossDays(optimizedAttractions, tripData.days);

    // Step 3: Generate detailed day-wise itinerary
    const detailedItinerary = generateDetailedDayPlans(dailyDistribution, tripData);

    // Step 4: Add travel routes and timing with Distance Matrix API
    const itineraryWithRoutes = await addTravelRoutes(detailedItinerary, tripData);

    // Step 5: Include weather and hotel recommendations
    const finalItinerary = enhanceWithWeatherAndHotels(itineraryWithRoutes, tripData);

    return {
        tripData: tripData,
        overview: generateItineraryOverview(finalItinerary, tripData),
        days: finalItinerary,
        totalDistance: calculateTotalDistance(finalItinerary),
        estimatedCost: estimateTripCost(tripData),
        recommendations: generateRecommendations(tripData)
    };
}

// Optimize attraction order using distance and preferences
function optimizeAttractionOrder(attractions, optimization) {
    if (!optimization.optimizeRoutes || !currentCityCoords) {
        return attractions;
    }

    // Simple optimization: sort by distance from city center
    const attractionsWithDistance = attractions.map(attraction => {
        let distance = 0;

        if (attraction.location) {
            distance = calculateDistance(currentCityCoords, attraction.location);
        } else {
            // Assign random distance for custom places
            distance = Math.random() * 20 + 5; // 5-25 km
        }

        return {
            ...attraction,
            distanceFromCenter: distance
        };
    });

    // Sort by distance and group nearby attractions
    return attractionsWithDistance.sort((a, b) => {
        // Prioritize by type and distance
        const typeWeight = getAttractionTypeWeight(a.type) - getAttractionTypeWeight(b.type);
        if (Math.abs(typeWeight) > 0.1) return typeWeight;

        return a.distanceFromCenter - b.distanceFromCenter;
    });
}

// Get weight for attraction types (for optimization)
function getAttractionTypeWeight(type) {
    const weights = {
        'heritage': 0.1,
        'spiritual': 0.2,
        'nature': 0.3,
        'adventure': 0.4,
        'beach': 0.5,
        'custom': 0.6,
        'google_place': 0.7
    };
    return weights[type] || 0.5;
}

// Distribute attractions across days
function distributeAttractionsAcrossDays(attractions, totalDays) {
    const dailyDistribution = Array.from({ length: totalDays }, () => []);
    const attractionsPerDay = Math.ceil(attractions.length / totalDays);

    // Distribute attractions evenly
    attractions.forEach((attraction, index) => {
        const dayIndex = Math.floor(index / attractionsPerDay);
        const targetDay = Math.min(dayIndex, totalDays - 1);
        dailyDistribution[targetDay].push(attraction);
    });

    // Balance the distribution
    balanceDailyDistribution(dailyDistribution);

    return dailyDistribution;
}

// Balance daily distribution to avoid overloaded days
function balanceDailyDistribution(dailyDistribution) {
    const maxAttractionsPerDay = 4;

    for (let i = 0; i < dailyDistribution.length; i++) {
        while (dailyDistribution[i].length > maxAttractionsPerDay && i < dailyDistribution.length - 1) {
            // Move excess attractions to next day
            const attraction = dailyDistribution[i].pop();
            dailyDistribution[i + 1].unshift(attraction);
        }
    }
}

// Generate detailed day plans with timing
function generateDetailedDayPlans(dailyDistribution, tripData) {
    return dailyDistribution.map((dayAttractions, dayIndex) => {
        const dayNumber = dayIndex + 1;
        const date = new Date();
        date.setDate(date.getDate() + dayIndex);

        // Generate visit times for each attraction
        const placesWithTiming = generateVisitTiming(dayAttractions, tripData.optimization);

        return {
            dayNumber: dayNumber,
            date: date,
            places: placesWithTiming,
            totalPlaces: dayAttractions.length,
            estimatedDuration: calculateDayDuration(placesWithTiming),
            theme: getDayTheme(dayAttractions)
        };
    });
}

// Generate visit timing for attractions
function generateVisitTiming(attractions, optimization) {
    let currentTime = 9; // Start at 9 AM
    const timeSlots = [];

    attractions.forEach((attraction, index) => {
        const visitDuration = getVisitDuration(attraction);
        const startTime = currentTime;
        const endTime = currentTime + visitDuration;

        timeSlots.push({
            ...attraction,
            visitTime: {
                start: formatTime(startTime),
                end: formatTime(endTime),
                duration: visitDuration
            },
            order: index + 1
        });

        currentTime = endTime;

        // Add break time if enabled
        if (optimization.includeBreaks && index < attractions.length - 1) {
            if (currentTime >= 12 && currentTime <= 14) {
                // Lunch break
                currentTime += 1;
            } else {
                // Short break
                currentTime += 0.5;
            }
        }
    });

    return timeSlots;
}

// Get estimated visit duration for attraction
function getVisitDuration(attraction) {
    const baseDurations = {
        'heritage': 2.5,
        'spiritual': 1.5,
        'nature': 3,
        'adventure': 4,
        'beach': 3,
        'museum': 2,
        'custom': 2,
        'google_place': 2
    };

    return baseDurations[attraction.type] || 2;
}

// Format time from decimal to HH:MM
function formatTime(decimalTime) {
    const hours = Math.floor(decimalTime);
    const minutes = Math.round((decimalTime - hours) * 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

// Calculate total day duration
function calculateDayDuration(places) {
    if (places.length === 0) return 0;

    const firstStart = parseTime(places[0].visitTime.start);
    const lastEnd = parseTime(places[places.length - 1].visitTime.end);

    return lastEnd - firstStart;
}

// Parse time string to decimal
function parseTime(timeString) {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours + minutes / 60;
}

// Get theme for the day based on attractions
function getDayTheme(attractions) {
    const types = attractions.map(a => a.type);

    if (types.includes('heritage')) return 'Historical & Cultural';
    if (types.includes('spiritual')) return 'Spiritual Journey';
    if (types.includes('nature')) return 'Nature & Scenic';
    if (types.includes('adventure')) return 'Adventure & Activities';
    if (types.includes('beach')) return 'Beach & Relaxation';

    return 'Mixed Exploration';
}

// Add travel routes and Google Maps links with Distance Matrix API
function addTravelRoutes(itinerary, tripData) {
    return new Promise((resolve) => {
        // First, collect all unique place pairs for distance matrix calculation
        const placePairs = [];
        const allPlaces = [];

        itinerary.forEach(day => {
            day.places.forEach((place, index) => {
                allPlaces.push(place);
                if (index > 0) {
                    const previousPlace = day.places[index - 1];
                    placePairs.push({
                        origin: previousPlace,
                        destination: place,
                        dayIndex: itinerary.indexOf(day),
                        placeIndex: index
                    });
                }
            });
        });

        // Calculate transportation matrix for all pairs
        calculateTransportationMatrix(placePairs, (transportationData) => {
            // Apply transportation data to itinerary
            const enhancedItinerary = itinerary.map((day, dayIndex) => {
                const placesWithRoutes = day.places.map((place, index) => {
                    let routeInfo = null;

                    if (index > 0) {
                        const pairKey = `${dayIndex}-${index}`;
                        routeInfo = transportationData[pairKey] || generateFallbackRouteInfo(day.places[index - 1], place);
                    }

                    return {
                        ...place,
                        routeInfo: routeInfo,
                        mapsLink: generatePlaceMapsLink(place),
                        directionsLink: index > 0 ? generateDirectionsLink(day.places[index - 1], place) : null
                    };
                });

                return {
                    ...day,
                    places: placesWithRoutes,
                    dayRouteLink: generateDayRouteLink(day.places),
                    totalDistance: calculateDayDistance(day.places)
                };
            });

            resolve(enhancedItinerary);
        });
    });
}

// Calculate transportation matrix using Google Distance Matrix API
function calculateTransportationMatrix(placePairs, callback) {
    if (!distanceMatrixService || placePairs.length === 0) {
        console.warn('Distance Matrix service not available or no place pairs');
        callback({});
        return;
    }

    const transportationData = {};
    let completedRequests = 0;
    const totalRequests = placePairs.length;

    // Process pairs in batches to avoid API limits
    const batchSize = 10; // Google allows up to 25 origins and 25 destinations per request
    const batches = [];

    for (let i = 0; i < placePairs.length; i += batchSize) {
        batches.push(placePairs.slice(i, i + batchSize));
    }

    if (batches.length === 0) {
        callback({});
        return;
    }

    batches.forEach((batch, batchIndex) => {
        processBatch(batch, batchIndex, (batchResults) => {
            Object.assign(transportationData, batchResults);
            completedRequests++;

            if (completedRequests === batches.length) {
                callback(transportationData);
            }
        });
    });
}

// Process a batch of place pairs
function processBatch(batch, batchIndex, callback) {
    const origins = batch.map(pair => getPlaceLatLng(pair.origin));
    const destinations = batch.map(pair => getPlaceLatLng(pair.destination));

    // Filter out null coordinates
    const validOrigins = origins.filter(origin => origin !== null);
    const validDestinations = destinations.filter(dest => dest !== null);

    if (validOrigins.length === 0 || validDestinations.length === 0) {
        console.warn('No valid coordinates for batch', batchIndex);
        callback({});
        return;
    }

    // Calculate for multiple travel modes
    const travelModes = ['DRIVING', 'WALKING', 'TRANSIT'];
    const batchResults = {};
    let completedModes = 0;

    travelModes.forEach(mode => {
        calculateDistanceMatrix(validOrigins, validDestinations, mode, (results) => {
            // Process results for this travel mode
            batch.forEach((pair, pairIndex) => {
                if (pairIndex < results.length) {
                    const pairKey = `${pair.dayIndex}-${pair.placeIndex}`;

                    if (!batchResults[pairKey]) {
                        batchResults[pairKey] = {
                            origin: pair.origin,
                            destination: pair.destination,
                            modes: {}
                        };
                    }

                    batchResults[pairKey].modes[mode] = results[pairIndex];
                }
            });

            completedModes++;
            if (completedModes === travelModes.length) {
                // Determine best transportation option for each pair
                Object.keys(batchResults).forEach(pairKey => {
                    batchResults[pairKey] = determineBestTransportation(batchResults[pairKey]);
                });

                callback(batchResults);
            }
        });
    });
}

// Calculate distance matrix for a specific travel mode
function calculateDistanceMatrix(origins, destinations, travelMode, callback) {
    const request = {
        origins: origins,
        destinations: destinations,
        travelMode: google.maps.TravelMode[travelMode],
        unitSystem: google.maps.UnitSystem.METRIC,
        avoidHighways: false,
        avoidTolls: false
    };

    distanceMatrixService.getDistanceMatrix(request, (response, status) => {
        if (status === google.maps.DistanceMatrixStatus.OK) {
            const results = [];

            for (let i = 0; i < response.rows.length; i++) {
                const row = response.rows[i];
                for (let j = 0; j < row.elements.length; j++) {
                    const element = row.elements[j];

                    if (element.status === 'OK') {
                        results.push({
                            distance: element.distance,
                            duration: element.duration,
                            status: 'OK'
                        });
                    } else {
                        results.push({
                            distance: null,
                            duration: null,
                            status: element.status
                        });
                    }
                }
            }

            callback(results);
        } else {
            console.error('Distance Matrix request failed:', status);
            callback([]);
        }
    });
}

// Get LatLng object for a place
function getPlaceLatLng(place) {
    if (place.location) {
        return place.location;
    } else if (place.coordinates) {
        return new google.maps.LatLng(place.coordinates.lat, place.coordinates.lng);
    } else {
        // For custom places without coordinates, try to geocode
        return null; // Will be handled by fallback
    }
}

// Determine best transportation option based on available modes
function determineBestTransportation(transportData) {
    const modes = transportData.modes;
    let bestOption = null;
    let recommendedModes = [];

    // Analyze each mode and determine recommendations
    Object.keys(modes).forEach(mode => {
        const data = modes[mode];
        if (data && data.status === 'OK') {
            const option = {
                mode: mode,
                distance: data.distance,
                duration: data.duration,
                distanceValue: data.distance ? data.distance.value : 0,
                durationValue: data.duration ? data.duration.value : 0
            };

            recommendedModes.push(option);
        }
    });

    // Sort by duration (fastest first)
    recommendedModes.sort((a, b) => a.durationValue - b.durationValue);

    // Determine primary recommendation based on distance and practical considerations
    if (recommendedModes.length > 0) {
        const driving = recommendedModes.find(m => m.mode === 'DRIVING');
        const walking = recommendedModes.find(m => m.mode === 'WALKING');
        const transit = recommendedModes.find(m => m.mode === 'TRANSIT');

        // Logic for best recommendation
        if (walking && walking.durationValue <= 1200) { // 20 minutes or less
            bestOption = walking;
        } else if (transit && transit.durationValue <= driving?.durationValue * 1.5) {
            bestOption = transit; // Transit if not much slower than driving
        } else if (driving) {
            bestOption = driving;
        } else {
            bestOption = recommendedModes[0]; // Fastest available
        }
    }

    return {
        ...transportData,
        recommendedMode: bestOption,
        allModes: recommendedModes,
        primaryRecommendation: getPrimaryRecommendation(bestOption),
        alternativeOptions: getAlternativeOptions(recommendedModes, bestOption)
    };
}

// Get primary transportation recommendation
function getPrimaryRecommendation(bestOption) {
    if (!bestOption) return null;

    const mode = bestOption.mode;
    const distance = bestOption.distance;
    const duration = bestOption.duration;

    let recommendation = {
        mode: mode,
        displayName: getTransportDisplayName(mode),
        icon: getTransportIcon(mode),
        distance: distance ? distance.text : 'Unknown',
        duration: duration ? duration.text : 'Unknown',
        distanceValue: bestOption.distanceValue,
        durationValue: bestOption.durationValue,
        cost: estimateTransportCost(mode, bestOption.distanceValue),
        tips: getTransportTips(mode, bestOption.distanceValue, bestOption.durationValue)
    };

    return recommendation;
}

// Get alternative transportation options
function getAlternativeOptions(allModes, bestOption) {
    return allModes
        .filter(mode => mode.mode !== bestOption?.mode)
        .slice(0, 2) // Top 2 alternatives
        .map(mode => ({
            mode: mode.mode,
            displayName: getTransportDisplayName(mode.mode),
            icon: getTransportIcon(mode.mode),
            distance: mode.distance ? mode.distance.text : 'Unknown',
            duration: mode.duration ? mode.duration.text : 'Unknown',
            cost: estimateTransportCost(mode.mode, mode.distanceValue),
            savings: calculateTimeSavings(mode.durationValue, bestOption?.durationValue)
        }));
}

// Get display name for transport mode
function getTransportDisplayName(mode) {
    const names = {
        'DRIVING': 'Car/Taxi',
        'WALKING': 'Walking',
        'TRANSIT': 'Public Transport',
        'BICYCLING': 'Bicycle'
    };
    return names[mode] || mode;
}

// Get icon for transport mode
function getTransportIcon(mode) {
    const icons = {
        'DRIVING': 'fas fa-car',
        'WALKING': 'fas fa-walking',
        'TRANSIT': 'fas fa-bus',
        'BICYCLING': 'fas fa-bicycle'
    };
    return icons[mode] || 'fas fa-route';
}

// Estimate transportation cost
function estimateTransportCost(mode, distanceInMeters) {
    const distanceInKm = distanceInMeters / 1000;

    const costPerKm = {
        'DRIVING': 15, // ₹15 per km (fuel + wear)
        'WALKING': 0,
        'TRANSIT': 5, // ₹5 per km average
        'BICYCLING': 2 // ₹2 per km (rental)
    };

    const baseCost = costPerKm[mode] || 10;
    const totalCost = Math.round(baseCost * distanceInKm);

    return {
        amount: totalCost,
        currency: '₹',
        breakdown: getTransportCostBreakdown(mode, distanceInKm, totalCost)
    };
}

// Get transport cost breakdown
function getTransportCostBreakdown(mode, distanceInKm, totalCost) {
    switch (mode) {
        case 'DRIVING':
            return {
                fuel: Math.round(totalCost * 0.6),
                parking: Math.round(totalCost * 0.2),
                tolls: Math.round(totalCost * 0.2)
            };
        case 'TRANSIT':
            return {
                tickets: totalCost,
                transfers: 0
            };
        case 'WALKING':
            return { cost: 0 };
        default:
            return { total: totalCost };
    }
}

// Get transportation tips
function getTransportTips(mode, distanceInMeters, durationInSeconds) {
    const distanceInKm = distanceInMeters / 1000;
    const durationInMinutes = durationInSeconds / 60;

    const tips = [];

    switch (mode) {
        case 'DRIVING':
            if (durationInMinutes > 30) {
                tips.push('Consider traffic conditions during peak hours');
            }
            if (distanceInKm > 20) {
                tips.push('Check fuel levels before starting');
            }
            tips.push('Look for parking availability at destination');
            break;

        case 'WALKING':
            if (durationInMinutes > 20) {
                tips.push('Wear comfortable walking shoes');
            }
            if (distanceInKm > 2) {
                tips.push('Carry water and take breaks if needed');
            }
            tips.push('Check weather conditions before walking');
            break;

        case 'TRANSIT':
            tips.push('Check public transport schedules');
            if (durationInMinutes > 45) {
                tips.push('Consider buying day passes for multiple trips');
            }
            tips.push('Allow extra time for transfers');
            break;

        case 'BICYCLING':
            tips.push('Wear helmet and follow traffic rules');
            tips.push('Check for bike rental availability');
            break;
    }

    return tips;
}

// Calculate time savings compared to another mode
function calculateTimeSavings(currentDuration, compareDuration) {
    if (!currentDuration || !compareDuration) return null;

    const savingsInSeconds = compareDuration - currentDuration;
    const savingsInMinutes = Math.round(savingsInSeconds / 60);

    if (savingsInMinutes > 0) {
        return `${savingsInMinutes} min faster`;
    } else if (savingsInMinutes < 0) {
        return `${Math.abs(savingsInMinutes)} min slower`;
    } else {
        return 'Similar time';
    }
}

// Generate fallback route info when Distance Matrix API is not available
function generateFallbackRouteInfo(fromPlace, toPlace) {
    const distance = estimateDistance(fromPlace, toPlace);
    const travelMethod = getTravelMethod(distance);
    const travelTime = estimateTravelTime(distance, travelMethod);

    return {
        primaryRecommendation: {
            mode: travelMethod.toUpperCase(),
            displayName: travelMethod,
            icon: getTravelIcon(travelMethod),
            distance: `${distance.toFixed(1)} km`,
            duration: `${travelTime} min`,
            distanceValue: distance * 1000,
            durationValue: travelTime * 60,
            cost: estimateTransportCost(travelMethod.toUpperCase(), distance * 1000),
            tips: [`Estimated ${travelMethod.toLowerCase()} time`]
        },
        allModes: [],
        alternativeOptions: [],
        isFallback: true
    };
}

// Generate route information between two places
function generateRouteInfo(fromPlace, toPlace) {
    // Estimate travel time and method
    const distance = estimateDistance(fromPlace, toPlace);
    const travelMethod = getTravelMethod(distance);
    const travelTime = estimateTravelTime(distance, travelMethod);

    return {
        distance: distance,
        method: travelMethod,
        duration: travelTime,
        icon: getTravelIcon(travelMethod)
    };
}

// Estimate distance between places
function estimateDistance(place1, place2) {
    if (place1.location && place2.location) {
        return calculateDistance(place1.location, place2.location);
    }
    // Fallback estimation for custom places
    return Math.random() * 10 + 2; // 2-12 km
}

// Get recommended travel method based on distance
function getTravelMethod(distance) {
    if (distance < 2) return 'Walking';
    if (distance < 5) return 'Auto/Taxi';
    if (distance < 15) return 'Car/Cab';
    return 'Car/Bus';
}

// Estimate travel time based on distance and method
function estimateTravelTime(distance, method) {
    const speeds = {
        'Walking': 4, // km/h
        'Auto/Taxi': 20,
        'Car/Cab': 30,
        'Car/Bus': 25
    };

    const speed = speeds[method] || 25;
    const timeInHours = distance / speed;

    // Convert to minutes and add buffer
    return Math.round(timeInHours * 60) + 10; // Add 10 min buffer
}

// Get travel icon for method
function getTravelIcon(method) {
    const icons = {
        'Walking': 'fas fa-walking',
        'Auto/Taxi': 'fas fa-taxi',
        'Car/Cab': 'fas fa-car',
        'Car/Bus': 'fas fa-bus'
    };

    return icons[method] || 'fas fa-route';
}

// Generate Google Maps link for a place
function generatePlaceMapsLink(place) {
    if (place.place_id) {
        return `https://www.google.com/maps/place/?q=place_id:${place.place_id}`;
    } else if (place.location) {
        const lat = place.location.lat();
        const lng = place.location.lng();
        return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    } else {
        // For custom places, search by name
        const query = encodeURIComponent(place.name + ' ' + currentCity);
        return `https://www.google.com/maps/search/?api=1&query=${query}`;
    }
}

// Generate directions link between two places
function generateDirectionsLink(fromPlace, toPlace) {
    const origin = getPlaceCoordinates(fromPlace);
    const destination = getPlaceCoordinates(toPlace);

    if (origin && destination) {
        return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;
    }

    // Fallback to search-based directions
    const originQuery = encodeURIComponent(fromPlace.name);
    const destQuery = encodeURIComponent(toPlace.name);
    return `https://www.google.com/maps/dir/${originQuery}/${destQuery}`;
}

// Get coordinates string for a place
function getPlaceCoordinates(place) {
    if (place.location) {
        return `${place.location.lat()},${place.location.lng()}`;
    }
    return null;
}

// Generate full day route link
function generateDayRouteLink(places) {
    if (places.length < 2) return null;

    const waypoints = places.map(place => {
        const coords = getPlaceCoordinates(place);
        return coords || encodeURIComponent(place.name);
    });

    const origin = waypoints[0];
    const destination = waypoints[waypoints.length - 1];
    const waypointsList = waypoints.slice(1, -1).join('|');

    let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;

    if (waypointsList) {
        url += `&waypoints=${waypointsList}`;
    }

    return url;
}

// Calculate total distance for a day
function calculateDayDistance(places) {
    let totalDistance = 0;

    for (let i = 1; i < places.length; i++) {
        if (places[i].routeInfo) {
            totalDistance += places[i].routeInfo.distance;
        }
    }

    return totalDistance;
}

// Enhance itinerary with weather and hotel data
function enhanceWithWeatherAndHotels(itinerary, tripData) {
    return itinerary.map(day => {
        const enhancedPlaces = day.places.map(place => {
            const weather = weatherByPlace[place.name];
            const hotels = hotelsByPlace[place.name];

            return {
                ...place,
                weather: weather,
                nearbyHotels: hotels ? hotels.slice(0, 3) : [], // Top 3 hotels
                weatherAdvice: generateWeatherAdvice(weather),
                bestTimeToVisit: getBestTimeToVisit(place, weather)
            };
        });

        return {
            ...day,
            places: enhancedPlaces,
            dayWeather: getDayWeatherSummary(enhancedPlaces),
            recommendedHotels: getRecommendedHotelsForDay(enhancedPlaces)
        };
    });
}

// Generate weather advice for a place
function generateWeatherAdvice(weather) {
    if (!weather || !weather.current) return null;

    const temp = weather.current.main.temp;
    const condition = weather.current.weather[0].main.toLowerCase();
    const humidity = weather.current.main.humidity;

    let advice = [];

    if (temp > 35) advice.push('Very hot - carry water and wear light clothing');
    else if (temp > 30) advice.push('Hot weather - stay hydrated');
    else if (temp < 10) advice.push('Cold weather - dress warmly');

    if (condition.includes('rain')) advice.push('Carry umbrella or raincoat');
    if (humidity > 80) advice.push('High humidity - dress comfortably');

    return advice.length > 0 ? advice.join('. ') : 'Pleasant weather for sightseeing';
}

// Get best time to visit based on weather
function getBestTimeToVisit(place, weather) {
    if (!weather) return 'Anytime';

    const condition = weather.current.weather[0].main.toLowerCase();
    const temp = weather.current.main.temp;

    if (condition.includes('rain')) return 'Indoor activities recommended';
    if (temp > 35) return 'Early morning or evening';
    if (temp < 10) return 'Midday when warmer';

    return 'Anytime during the day';
}

// Get day weather summary
function getDayWeatherSummary(places) {
    const weatherData = places.map(p => p.weather).filter(w => w);
    if (weatherData.length === 0) return null;

    // Use first place's weather as representative
    return weatherData[0];
}

// Get recommended hotels for the day
function getRecommendedHotelsForDay(places) {
    const allHotels = places.flatMap(p => p.nearbyHotels || []);

    // Remove duplicates and get top rated
    const uniqueHotels = allHotels.filter((hotel, index, self) =>
        index === self.findIndex(h => h.place_id === hotel.place_id)
    );

    return uniqueHotels
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 3);
}

// Generate itinerary overview
function generateItineraryOverview(itinerary, tripData) {
    const totalPlaces = itinerary.reduce((sum, day) => sum + day.totalPlaces, 0);
    const totalDistance = calculateTotalDistance(itinerary);
    const totalDuration = itinerary.reduce((sum, day) => sum + day.estimatedDuration, 0);

    return {
        totalDays: tripData.days,
        totalPlaces: totalPlaces,
        totalDistance: Math.round(totalDistance * 10) / 10,
        totalDuration: Math.round(totalDuration * 10) / 10,
        averagePlacesPerDay: Math.round((totalPlaces / tripData.days) * 10) / 10,
        tripType: tripData.travelType,
        groupSize: tripData.persons,
        budget: tripData.budget,
        startDate: new Date(),
        endDate: new Date(Date.now() + (tripData.days - 1) * 24 * 60 * 60 * 1000)
    };
}

// Calculate total distance for entire trip
function calculateTotalDistance(itinerary) {
    return itinerary.reduce((total, day) => total + (day.totalDistance || 0), 0);
}

// Estimate trip cost
function estimateTripCost(tripData) {
    const baseCostPerPerson = {
        'budget': 2000,
        'mid-range': 5000,
        'luxury': 12000
    };

    const costPerPerson = baseCostPerPerson[tripData.budget] || 5000;
    const totalCost = costPerPerson * tripData.persons * tripData.days;

    return {
        perPerson: costPerPerson,
        total: totalCost,
        breakdown: {
            accommodation: Math.round(totalCost * 0.4),
            food: Math.round(totalCost * 0.3),
            transport: Math.round(totalCost * 0.2),
            activities: Math.round(totalCost * 0.1)
        }
    };
}

// Generate recommendations
function generateRecommendations(tripData) {
    const recommendations = [];

    // Weather-based recommendations
    if (tripData.optimization.considerWeather) {
        recommendations.push({
            type: 'weather',
            title: 'Weather Considerations',
            content: 'Check weather forecasts before each day and pack accordingly.'
        });
    }

    // Route optimization recommendations
    if (tripData.optimization.optimizeRoutes) {
        recommendations.push({
            type: 'route',
            title: 'Route Optimization',
            content: 'Routes are optimized to minimize travel time between attractions.'
        });
    }

    // Group size recommendations
    if (tripData.persons > 4) {
        recommendations.push({
            type: 'group',
            title: 'Large Group Tips',
            content: 'Consider booking group tickets in advance and allow extra time for coordination.'
        });
    }

    return recommendations;
}

// Display the generated itinerary
function displayItinerary(itinerary) {
    const previewContent = document.getElementById('tripPreviewContent');

    previewContent.innerHTML = `
        ${generateOverviewHTML(itinerary.overview)}
        ${generateItineraryDaysHTML(itinerary.days)}
        ${generateRecommendationsHTML(itinerary.recommendations)}
        ${generateActionButtonsHTML()}
    `;
}

// Generate overview HTML
function generateOverviewHTML(overview) {
    return `
        <div class="itinerary-overview">
            <h3><i class="fas fa-chart-line"></i> Trip Overview</h3>
            <div class="overview-stats">
                <div class="overview-stat">
                    <div class="overview-stat-value">${overview.totalDays}</div>
                    <div class="overview-stat-label">Days</div>
                </div>
                <div class="overview-stat">
                    <div class="overview-stat-value">${overview.totalPlaces}</div>
                    <div class="overview-stat-label">Places</div>
                </div>
                <div class="overview-stat">
                    <div class="overview-stat-value">${overview.totalDistance} km</div>
                    <div class="overview-stat-label">Total Distance</div>
                </div>
                <div class="overview-stat">
                    <div class="overview-stat-value">${overview.averagePlacesPerDay}</div>
                    <div class="overview-stat-label">Places/Day</div>
                </div>
            </div>
        </div>
    `;
}

// Generate itinerary days HTML
function generateItineraryDaysHTML(days) {
    return `
        <div class="itinerary-days">
            ${days.map(day => generateDayHTML(day)).join('')}
        </div>
    `;
}

// Generate individual day HTML with comprehensive formatting
function generateDayHTML(day) {
    const dayDate = day.date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return `
        <div class="itinerary-day">
            <div class="day-header">
                <div class="day-title">
                    <div class="day-number">${day.dayNumber}</div>
                    <div class="day-info">
                        <h4>Day ${day.dayNumber} - ${day.theme}</h4>
                        <div class="day-date">${dayDate}</div>
                        <div class="day-subtitle">
                            ${day.totalPlaces} ${day.totalPlaces === 1 ? 'place' : 'places'} •
                            ${day.estimatedDuration.toFixed(1)} hours •
                            ${(day.totalDistance || 0).toFixed(1)} km total travel
                        </div>
                    </div>
                </div>
                <div class="day-actions">
                    ${day.dayRouteLink ? `
                        <a href="${day.dayRouteLink}" target="_blank" class="day-route-btn">
                            <i class="fab fa-google"></i>
                            Full Day Route
                        </a>
                    ` : ''}
                    <button class="day-export-btn" onclick="exportDayItinerary(${day.dayNumber})">
                        <i class="fas fa-download"></i>
                        Export Day
                    </button>
                </div>
            </div>

            ${generateDayWeatherSummary(day)}
            ${generateDayHotelSummary(day)}

            <div class="day-places">
                ${day.places.map((place, index) => generateEnhancedPlaceHTML(place, index, day.dayNumber)).join('')}
            </div>

            ${generateDayFooter(day)}
        </div>
    `;
}

// Generate enhanced individual place HTML with comprehensive information
function generateEnhancedPlaceHTML(place, index, dayNumber) {
    const isFirstPlace = index === 0;

    return `
        <div class="place-item enhanced" data-place-index="${index}">
            ${!isFirstPlace && place.routeInfo ? generateTransportationHTML(place.routeInfo) : ''}

            <div class="place-container">
                <div class="place-header">
                    <div class="place-number">${index + 1}</div>
                    <div class="place-main-info">
                        <div class="place-title-section">
                            <h5 class="place-name">${place.name}</h5>
                            <div class="place-type-badge">${getPlaceTypeBadge(place.type)}</div>
                        </div>
                        <div class="place-description">${place.description || 'Discover this amazing destination with rich cultural heritage and stunning views.'}</div>
                        ${place.rating ? `
                            <div class="place-rating">
                                <div class="rating-stars">
                                    ${generateStarRating(place.rating)}
                                </div>
                                <span class="rating-text">${place.rating.toFixed(1)} rating</span>
                            </div>
                        ` : ''}
                    </div>
                    <div class="place-timing-section">
                        <div class="visit-time-card">
                            <div class="time-label">Visit Time</div>
                            <div class="time-range">${place.visitTime.start} - ${place.visitTime.end}</div>
                            <div class="duration-info">${place.visitTime.duration} hours</div>
                        </div>
                        ${place.bestTimeToVisit ? `
                            <div class="best-time-info">
                                <i class="fas fa-clock"></i>
                                <span>Best time: ${place.bestTimeToVisit}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>

                ${generatePlaceDetailsSection(place)}
                ${generatePlaceWeatherSection(place)}
                ${generatePlaceHotelSection(place)}
                ${generatePlaceActionsSection(place, dayNumber)}
            </div>
        </div>
    `;
}

// Generate legacy place HTML for backward compatibility
function generatePlaceHTML(place) {
    return generateEnhancedPlaceHTML(place, 0, 1);
}

// Generate place details section
function generatePlaceDetailsSection(place) {
    return `
        <div class="place-details-section">
            <div class="details-grid">
                ${place.location ? `
                    <div class="detail-item">
                        <div class="detail-icon">
                            <i class="fas fa-map-marker-alt"></i>
                        </div>
                        <div class="detail-content">
                            <div class="detail-label">Location</div>
                            <div class="detail-value">Lat: ${place.location.lat().toFixed(4)}, Lng: ${place.location.lng().toFixed(4)}</div>
                        </div>
                    </div>
                ` : ''}

                ${place.distanceFromCenter ? `
                    <div class="detail-item">
                        <div class="detail-icon">
                            <i class="fas fa-route"></i>
                        </div>
                        <div class="detail-content">
                            <div class="detail-label">From City Center</div>
                            <div class="detail-value">${place.distanceFromCenter.toFixed(1)} km</div>
                        </div>
                    </div>
                ` : ''}

                <div class="detail-item">
                    <div class="detail-icon">
                        <i class="fas fa-clock"></i>
                    </div>
                    <div class="detail-content">
                        <div class="detail-label">Recommended Duration</div>
                        <div class="detail-value">${place.visitTime.duration} hours</div>
                    </div>
                </div>

                ${place.type ? `
                    <div class="detail-item">
                        <div class="detail-icon">
                            <i class="fas fa-tag"></i>
                        </div>
                        <div class="detail-content">
                            <div class="detail-label">Category</div>
                            <div class="detail-value">${getPlaceTypeDisplayName(place.type)}</div>
                        </div>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

// Generate place weather section
function generatePlaceWeatherSection(place) {
    if (!place.weather || !place.weather.current) return '';

    const weather = place.weather.current;
    const tempUnit = getTemperatureUnit();

    return `
        <div class="place-weather-section">
            <div class="section-title">
                <i class="fas fa-cloud-sun"></i>
                Weather Information
            </div>
            <div class="weather-content">
                <div class="current-weather-compact">
                    <div class="weather-icon-temp">
                        ${getWeatherIcon(weather.weather[0].icon)}
                        <span class="temp-display">${Math.round(weather.main.temp)}${tempUnit}</span>
                    </div>
                    <div class="weather-details">
                        <div class="weather-condition">${weather.weather[0].description}</div>
                        <div class="weather-stats">
                            <span><i class="fas fa-tint"></i> ${weather.main.humidity}%</span>
                            <span><i class="fas fa-wind"></i> ${weather.wind.speed} ${getSpeedUnit()}</span>
                            <span><i class="fas fa-thermometer-half"></i> Feels like ${Math.round(weather.main.feels_like)}${tempUnit}</span>
                        </div>
                    </div>
                </div>
                ${place.weatherAdvice ? `
                    <div class="weather-advice-compact">
                        <i class="fas fa-lightbulb"></i>
                        <span>${place.weatherAdvice}</span>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

// Generate place hotel section
function generatePlaceHotelSection(place) {
    if (!place.nearbyHotels || place.nearbyHotels.length === 0) return '';

    const topHotels = place.nearbyHotels.slice(0, 3);

    return `
        <div class="place-hotel-section">
            <div class="section-title">
                <i class="fas fa-bed"></i>
                Nearby Hotels (${place.nearbyHotels.length} found)
            </div>
            <div class="hotels-compact-list">
                ${topHotels.map(hotel => `
                    <div class="hotel-compact-item">
                        <div class="hotel-info">
                            <div class="hotel-name">${hotel.name}</div>
                            <div class="hotel-details">
                                ${hotel.rating ? `
                                    <span class="hotel-rating">
                                        <i class="fas fa-star"></i>
                                        ${hotel.rating.toFixed(1)}
                                    </span>
                                ` : ''}
                                ${hotel.price_level !== undefined ? `
                                    <span class="hotel-price">
                                        <i class="fas fa-rupee-sign"></i>
                                        ${getPriceLevelText(hotel.price_level)}
                                    </span>
                                ` : ''}
                            </div>
                            <div class="hotel-address">${hotel.vicinity || 'Address not available'}</div>
                        </div>
                        <div class="hotel-actions">
                            <a href="https://www.google.com/maps/place/?q=place_id:${hotel.place_id}"
                               target="_blank" class="hotel-link-btn">
                                <i class="fab fa-google"></i>
                                View
                            </a>
                        </div>
                    </div>
                `).join('')}
                ${place.nearbyHotels.length > 3 ? `
                    <div class="more-hotels-info">
                        <button class="show-more-hotels-btn" onclick="showAllHotelsForPlace('${place.name}')">
                            <i class="fas fa-plus"></i>
                            View ${place.nearbyHotels.length - 3} more hotels
                        </button>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

// Generate place actions section
function generatePlaceActionsSection(place, dayNumber) {
    return `
        <div class="place-actions-section">
            <div class="primary-actions">
                <a href="${place.mapsLink}" target="_blank" class="place-action-btn primary">
                    <i class="fab fa-google"></i>
                    View on Google Maps
                </a>
                ${place.directionsLink ? `
                    <a href="${place.directionsLink}" target="_blank" class="place-action-btn secondary">
                        <i class="fas fa-directions"></i>
                        Get Directions
                    </a>
                ` : ''}
            </div>
            <div class="secondary-actions">
                <button class="place-action-btn tertiary" onclick="sharePlace('${place.name}', '${place.mapsLink}')">
                    <i class="fas fa-share-alt"></i>
                    Share Place
                </button>
                <button class="place-action-btn tertiary" onclick="addToFavorites('${place.name}')">
                    <i class="fas fa-heart"></i>
                    Add to Favorites
                </button>
                ${place.nearbyHotels && place.nearbyHotels.length > 0 ? `
                    <button class="place-action-btn tertiary" onclick="showNearbyHotels('${place.name}')">
                        <i class="fas fa-bed"></i>
                        Hotels (${place.nearbyHotels.length})
                    </button>
                ` : ''}
            </div>
        </div>
    `;
}

// Generate day weather summary
function generateDayWeatherSummary(day) {
    if (!day.dayWeather || !day.dayWeather.current) return '';

    const weather = day.dayWeather.current;
    const tempUnit = getTemperatureUnit();

    return `
        <div class="day-weather-summary">
            <div class="weather-summary-header">
                <i class="fas fa-cloud-sun"></i>
                <span>Weather for ${day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
            </div>
            <div class="weather-summary-content">
                <div class="weather-main">
                    ${getWeatherIcon(weather.weather[0].icon)}
                    <span class="temp">${Math.round(weather.main.temp)}${tempUnit}</span>
                    <span class="condition">${weather.weather[0].description}</span>
                </div>
                <div class="weather-details-summary">
                    <span><i class="fas fa-tint"></i> ${weather.main.humidity}%</span>
                    <span><i class="fas fa-wind"></i> ${weather.wind.speed} ${getSpeedUnit()}</span>
                </div>
            </div>
        </div>
    `;
}

// Generate day hotel summary
function generateDayHotelSummary(day) {
    if (!day.recommendedHotels || day.recommendedHotels.length === 0) return '';

    const topHotel = day.recommendedHotels[0];

    return `
        <div class="day-hotel-summary">
            <div class="hotel-summary-header">
                <i class="fas fa-bed"></i>
                <span>Recommended Stay</span>
            </div>
            <div class="hotel-summary-content">
                <div class="hotel-main-info">
                    <div class="hotel-name">${topHotel.name}</div>
                    <div class="hotel-rating-price">
                        ${topHotel.rating ? `
                            <span class="rating">
                                <i class="fas fa-star"></i>
                                ${topHotel.rating.toFixed(1)}
                            </span>
                        ` : ''}
                        ${topHotel.price_level !== undefined ? `
                            <span class="price-level">
                                ${getPriceLevelText(topHotel.price_level)}
                            </span>
                        ` : ''}
                    </div>
                </div>
                <div class="hotel-actions-summary">
                    <a href="https://www.google.com/maps/place/?q=place_id:${topHotel.place_id}"
                       target="_blank" class="hotel-view-btn">
                        <i class="fab fa-google"></i>
                        View Hotel
                    </a>
                    ${day.recommendedHotels.length > 1 ? `
                        <button class="show-all-hotels-btn" onclick="showDayHotels(${day.dayNumber})">
                            <i class="fas fa-list"></i>
                            ${day.recommendedHotels.length} Hotels
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
}

// Generate day footer
function generateDayFooter(day) {
    return `
        <div class="day-footer">
            <div class="day-summary-stats">
                <div class="summary-stat">
                    <i class="fas fa-clock"></i>
                    <span>Total Time: ${day.estimatedDuration.toFixed(1)} hours</span>
                </div>
                <div class="summary-stat">
                    <i class="fas fa-route"></i>
                    <span>Total Distance: ${(day.totalDistance || 0).toFixed(1)} km</span>
                </div>
                <div class="summary-stat">
                    <i class="fas fa-map-pin"></i>
                    <span>${day.totalPlaces} ${day.totalPlaces === 1 ? 'Place' : 'Places'}</span>
                </div>
            </div>
            <div class="day-footer-actions">
                <button class="day-action-btn" onclick="optimizeDay(${day.dayNumber})">
                    <i class="fas fa-route"></i>
                    Optimize Route
                </button>
                <button class="day-action-btn" onclick="modifyDay(${day.dayNumber})">
                    <i class="fas fa-edit"></i>
                    Modify Day
                </button>
                <button class="day-action-btn" onclick="duplicateDay(${day.dayNumber})">
                    <i class="fas fa-copy"></i>
                    Duplicate Day
                </button>
            </div>
        </div>
    `;
}

// Utility functions for itinerary formatting

// Get place type badge
function getPlaceTypeBadge(type) {
    const badges = {
        'heritage': '<span class="type-badge heritage"><i class="fas fa-monument"></i> Heritage</span>',
        'spiritual': '<span class="type-badge spiritual"><i class="fas fa-pray"></i> Spiritual</span>',
        'nature': '<span class="type-badge nature"><i class="fas fa-tree"></i> Nature</span>',
        'adventure': '<span class="type-badge adventure"><i class="fas fa-mountain"></i> Adventure</span>',
        'beach': '<span class="type-badge beach"><i class="fas fa-umbrella-beach"></i> Beach</span>',
        'museum': '<span class="type-badge museum"><i class="fas fa-university"></i> Museum</span>',
        'custom': '<span class="type-badge custom"><i class="fas fa-star"></i> Custom</span>',
        'google_place': '<span class="type-badge google"><i class="fab fa-google"></i> Popular</span>'
    };
    return badges[type] || '<span class="type-badge default"><i class="fas fa-map-pin"></i> Place</span>';
}

// Get place type display name
function getPlaceTypeDisplayName(type) {
    const names = {
        'heritage': 'Historical Heritage',
        'spiritual': 'Spiritual & Religious',
        'nature': 'Nature & Scenic',
        'adventure': 'Adventure & Sports',
        'beach': 'Beach & Coastal',
        'museum': 'Museum & Cultural',
        'custom': 'Custom Place',
        'google_place': 'Popular Destination'
    };
    return names[type] || 'Tourist Attraction';
}

// Generate star rating HTML
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    let starsHTML = '';

    // Full stars
    for (let i = 0; i < fullStars; i++) {
        starsHTML += '<i class="fas fa-star"></i>';
    }

    // Half star
    if (hasHalfStar) {
        starsHTML += '<i class="fas fa-star-half-alt"></i>';
    }

    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
        starsHTML += '<i class="far fa-star"></i>';
    }

    return starsHTML;
}

// Get price level text
function getPriceLevelText(priceLevel) {
    const levels = {
        0: 'Free',
        1: 'Budget',
        2: 'Moderate',
        3: 'Expensive',
        4: 'Very Expensive'
    };
    return levels[priceLevel] || 'Price varies';
}

// Get speed unit based on weather units
function getSpeedUnit() {
    switch(weatherUnits) {
        case 'imperial': return 'mph';
        case 'metric': return 'm/s';
        default: return 'm/s';
    }
}

// Action functions for place interactions
function sharePlace(placeName, mapsLink) {
    const shareData = {
        title: `Check out ${placeName}`,
        text: `I found this amazing place: ${placeName}`,
        url: mapsLink
    };

    if (navigator.share) {
        navigator.share(shareData)
            .then(() => console.log('Place shared successfully'))
            .catch(err => console.log('Error sharing:', err));
    } else {
        // Fallback: copy to clipboard
        const shareText = `${shareData.title}\n\n${shareData.text}\n\n${shareData.url}`;
        navigator.clipboard.writeText(shareText)
            .then(() => alert('Place details copied to clipboard!'))
            .catch(() => alert('Unable to copy to clipboard. Please share manually.'));
    }
}

function addToFavorites(placeName) {
    // Store in localStorage for now
    let favorites = JSON.parse(localStorage.getItem('favoritePlaces') || '[]');
    if (!favorites.includes(placeName)) {
        favorites.push(placeName);
        localStorage.setItem('favoritePlaces', JSON.stringify(favorites));
        alert(`${placeName} added to favorites!`);
    } else {
        alert(`${placeName} is already in your favorites!`);
    }
}

function showAllHotelsForPlace(placeName) {
    const hotels = hotelsByPlace[placeName];
    if (!hotels || hotels.length === 0) {
        alert('No hotels found for this location');
        return;
    }

    // Create a detailed modal or new page with all hotels
    const hotelList = hotels.map(hotel =>
        `${hotel.name} - Rating: ${hotel.rating || 'N/A'} - ${hotel.vicinity || 'Address not available'}`
    ).join('\n');

    alert(`All hotels near ${placeName}:\n\n${hotelList}`);
}

function showDayHotels(dayNumber) {
    if (!generatedItinerary || !generatedItinerary.days[dayNumber - 1]) {
        alert('Day information not available');
        return;
    }

    const day = generatedItinerary.days[dayNumber - 1];
    const hotels = day.recommendedHotels || [];

    if (hotels.length === 0) {
        alert('No hotels found for this day');
        return;
    }

    const hotelList = hotels.map(hotel =>
        `${hotel.name} - Rating: ${hotel.rating || 'N/A'} - ${hotel.vicinity || 'Address not available'}`
    ).join('\n');

    alert(`Hotels for Day ${dayNumber}:\n\n${hotelList}`);
}

// Day action functions
function exportDayItinerary(dayNumber) {
    if (!generatedItinerary || !generatedItinerary.days[dayNumber - 1]) {
        alert('Day information not available');
        return;
    }

    const day = generatedItinerary.days[dayNumber - 1];
    const exportData = {
        dayNumber: day.dayNumber,
        date: day.date.toLocaleDateString(),
        theme: day.theme,
        places: day.places.map(place => ({
            name: place.name,
            time: `${place.visitTime.start} - ${place.visitTime.end}`,
            duration: `${place.visitTime.duration} hours`,
            description: place.description,
            mapsLink: place.mapsLink
        })),
        totalDuration: day.estimatedDuration,
        totalDistance: day.totalDistance
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `day_${dayNumber}_itinerary.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    alert(`Day ${dayNumber} itinerary exported successfully!`);
}

function optimizeDay(dayNumber) {
    alert(`Route optimization for Day ${dayNumber} - Feature coming soon!`);
}

function modifyDay(dayNumber) {
    alert(`Modify Day ${dayNumber} - Feature coming soon!`);
}

function duplicateDay(dayNumber) {
    alert(`Duplicate Day ${dayNumber} - Feature coming soon!`);
}

// Generate recommendations HTML
function generateRecommendationsHTML(recommendations) {
    if (!recommendations || recommendations.length === 0) return '';

    return `
        <div class="itinerary-recommendations">
            <h3><i class="fas fa-lightbulb"></i> Travel Tips & Recommendations</h3>
            <div class="recommendations-list">
                ${recommendations.map(rec => `
                    <div class="recommendation-item">
                        <div class="recommendation-icon">
                            <i class="fas fa-${rec.type === 'weather' ? 'cloud-sun' : rec.type === 'route' ? 'route' : 'users'}"></i>
                        </div>
                        <div class="recommendation-content">
                            <h4>${rec.title}</h4>
                            <p>${rec.content}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// Generate action buttons HTML
function generateActionButtonsHTML() {
    return `
        <div class="itinerary-actions">
            <button class="action-btn primary" onclick="exportItinerary()">
                <i class="fas fa-download"></i>
                Download Itinerary
            </button>
            <button class="action-btn secondary" onclick="shareItinerary()">
                <i class="fas fa-share"></i>
                Share Trip
            </button>
            <button class="action-btn secondary" onclick="modifyTrip()">
                <i class="fas fa-edit"></i>
                Modify Trip
            </button>
            <button class="action-btn secondary" onclick="printItinerary()">
                <i class="fas fa-print"></i>
                Print Itinerary
            </button>
        </div>
    `;
}

// Itinerary Action Functions

// Export itinerary as PDF using jsPDF
function exportItinerary() {
    if (!generatedItinerary) {
        alert('Please generate an itinerary first');
        return;
    }

    // Show loading indicator
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'pdf-loading';
    loadingDiv.innerHTML = `
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); z-index: 10000; display: flex; align-items: center; justify-content: center; color: white; font-size: 1.2rem;">
            <div style="text-align: center;">
                <i class="fas fa-spinner fa-spin" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                <div>Generating PDF...</div>
                <div style="font-size: 0.9rem; margin-top: 0.5rem;">Please wait while we create your travel guide</div>
            </div>
        </div>
    `;
    document.body.appendChild(loadingDiv);

    // Generate PDF after a short delay to show loading
    setTimeout(() => {
        generateComprehensivePDF();
    }, 500);
}

// Generate comprehensive PDF with all elements
async function generateComprehensivePDF() {
    try {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');

        // PDF dimensions
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 20;
        const contentWidth = pageWidth - (margin * 2);

        let currentY = margin;
        let pageNumber = 1;

        // Add custom fonts and colors
        pdf.setFont('helvetica');

        // Generate cover page
        currentY = await generatePDFCoverPage(pdf, pageWidth, pageHeight, margin);

        // Add new page for content
        pdf.addPage();
        currentY = margin;
        pageNumber++;

        // Generate overview section
        currentY = await generatePDFOverview(pdf, currentY, contentWidth, margin);

        // Generate day-wise itinerary
        for (let i = 0; i < generatedItinerary.days.length; i++) {
            const day = generatedItinerary.days[i];

            // Check if we need a new page
            if (currentY > pageHeight - 60) {
                pdf.addPage();
                currentY = margin;
                pageNumber++;
                addPDFHeader(pdf, pageWidth, margin, pageNumber);
            }

            currentY = await generatePDFDaySection(pdf, day, currentY, contentWidth, margin, pageWidth, pageHeight);
        }

        // Add footer with QR codes and links
        await addPDFFooter(pdf, pageWidth, pageHeight, margin);

        // Save the PDF
        const fileName = `${generatedItinerary.tripData.cityName}_Travel_Guide.pdf`;
        pdf.save(fileName);

        // Remove loading indicator
        const loadingDiv = document.getElementById('pdf-loading');
        if (loadingDiv) {
            loadingDiv.remove();
        }

        // Show success message
        showPDFSuccessMessage(fileName);

    } catch (error) {
        console.error('PDF generation error:', error);

        // Remove loading indicator
        const loadingDiv = document.getElementById('pdf-loading');
        if (loadingDiv) {
            loadingDiv.remove();
        }

        alert('Error generating PDF. Please try again.');
    }
}

// Generate comprehensive transportation HTML
function generateTransportationHTML(routeInfo) {
    if (!routeInfo || routeInfo.isFallback) {
        return generateSimpleTransportHTML(routeInfo);
    }

    const recommended = routeInfo.primaryRecommendation;
    const alternatives = routeInfo.alternativeOptions || [];

    return `
        <div class="transportation-info">
            <div class="transport-header">
                <div class="transport-title">
                    <i class="fas fa-route"></i>
                    Transportation Options
                </div>
                <div class="transport-summary">
                    <div class="transport-stat">
                        <i class="fas fa-clock"></i>
                        <span>${recommended.duration}</span>
                    </div>
                    <div class="transport-stat">
                        <i class="fas fa-road"></i>
                        <span>${recommended.distance}</span>
                    </div>
                    <div class="transport-stat">
                        <i class="fas fa-rupee-sign"></i>
                        <span>${recommended.cost.currency}${recommended.cost.amount}</span>
                    </div>
                </div>
            </div>

            <div class="transport-modes">
                <!-- Recommended Mode -->
                <div class="transport-mode recommended">
                    <div class="mode-header">
                        <div class="mode-info">
                            <div class="mode-icon">
                                <i class="${recommended.icon}"></i>
                            </div>
                            <div class="mode-details">
                                <h4>${recommended.displayName}</h4>
                                <p>Recommended option</p>
                            </div>
                        </div>
                        <div class="mode-badge">Best Choice</div>
                    </div>

                    <div class="mode-stats">
                        <div class="mode-stat">
                            <div class="mode-stat-value">${recommended.duration}</div>
                            <div class="mode-stat-label">Travel Time</div>
                        </div>
                        <div class="mode-stat">
                            <div class="mode-stat-value">${recommended.distance}</div>
                            <div class="mode-stat-label">Distance</div>
                        </div>
                        <div class="mode-stat">
                            <div class="mode-stat-value">${recommended.cost.currency}${recommended.cost.amount}</div>
                            <div class="mode-stat-label">Est. Cost</div>
                        </div>
                    </div>

                    ${recommended.tips && recommended.tips.length > 0 ? `
                        <div class="mode-tips">
                            <h5><i class="fas fa-lightbulb"></i> Travel Tips</h5>
                            <ul class="tips-list">
                                ${recommended.tips.map(tip => `<li>${tip}</li>`).join('')}
                            </ul>
                        </div>
                    ` : ''}

                    ${recommended.cost.breakdown ? generateCostBreakdownHTML(recommended.cost) : ''}
                </div>
            </div>

            ${alternatives.length > 0 ? `
                <div class="alternative-modes">
                    <h5><i class="fas fa-exchange-alt"></i> Alternative Options</h5>
                    <div class="alternative-options">
                        ${alternatives.map(alt => `
                            <div class="alternative-option">
                                <div class="alt-mode-icon">
                                    <i class="${alt.icon}"></i>
                                </div>
                                <div class="alt-mode-name">${alt.displayName}</div>
                                <div class="alt-mode-details">
                                    ${alt.duration} • ${alt.distance}<br>
                                    ${alt.cost.currency}${alt.cost.amount}
                                    ${alt.savings ? `<br><small>${alt.savings}</small>` : ''}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
        </div>
    `;
}

// Generate simple transport HTML for fallback
function generateSimpleTransportHTML(routeInfo) {
    if (!routeInfo || !routeInfo.primaryRecommendation) return '';

    const rec = routeInfo.primaryRecommendation;

    return `
        <div class="travel-info">
            <div class="travel-icon">
                <i class="${rec.icon}"></i>
            </div>
            <div class="travel-details">
                <div class="travel-method">${rec.displayName}</div>
                <div class="travel-duration">${rec.duration} • ${rec.distance}</div>
            </div>
        </div>
    `;
}

// Generate cost breakdown HTML
function generateCostBreakdownHTML(cost) {
    if (!cost.breakdown || Object.keys(cost.breakdown).length === 0) return '';

    return `
        <div class="cost-breakdown">
            <h5><i class="fas fa-calculator"></i> Cost Breakdown</h5>
            <div class="cost-items">
                ${Object.entries(cost.breakdown).map(([key, value]) => `
                    <div class="cost-item">
                        <div class="cost-item-value">${cost.currency}${value}</div>
                        <div class="cost-item-label">${key}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// Share itinerary
function shareItinerary() {
    if (!generatedItinerary) {
        alert('Please generate an itinerary first');
        return;
    }

    const shareData = {
        title: `${generatedItinerary.tripData.cityName} Trip Itinerary`,
        text: `Check out my ${generatedItinerary.overview.totalDays}-day trip to ${generatedItinerary.tripData.cityName} with ${generatedItinerary.overview.totalPlaces} amazing places to visit!`,
        url: window.location.href
    };

    if (navigator.share) {
        navigator.share(shareData)
            .then(() => console.log('Itinerary shared successfully'))
            .catch(err => console.log('Error sharing:', err));
    } else {
        // Fallback: copy to clipboard
        const shareText = `${shareData.title}\n\n${shareData.text}\n\n${shareData.url}`;
        navigator.clipboard.writeText(shareText)
            .then(() => alert('Itinerary details copied to clipboard!'))
            .catch(() => alert('Unable to copy to clipboard. Please share manually.'));
    }
}

// Print itinerary
function printItinerary() {
    if (!generatedItinerary) {
        alert('Please generate an itinerary first');
        return;
    }

    // Create a print-friendly version
    const printWindow = window.open('', '_blank');
    const printContent = generatePrintHTML(generatedItinerary);

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
}

// Generate print-friendly HTML
function generatePrintHTML(itinerary) {
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <title>${itinerary.tripData.cityName} Trip Itinerary</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .overview { margin-bottom: 30px; }
                .day { margin-bottom: 25px; page-break-inside: avoid; }
                .day-header { background: #f0f0f0; padding: 10px; margin-bottom: 15px; }
                .place { margin-bottom: 15px; padding: 10px; border-left: 3px solid #ff9933; }
                .place-name { font-weight: bold; font-size: 1.1em; }
                .place-time { color: #666; }
                @media print { .no-print { display: none; } }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>${itinerary.tripData.cityName} Trip Itinerary</h1>
                <p>${itinerary.overview.totalDays} Days • ${itinerary.overview.totalPlaces} Places • ${itinerary.overview.totalDistance} km</p>
            </div>

            ${itinerary.days.map(day => `
                <div class="day">
                    <div class="day-header">
                        <h2>Day ${day.dayNumber} - ${day.theme}</h2>
                        <p>${day.date.toLocaleDateString()}</p>
                    </div>
                    ${day.places.map(place => `
                        <div class="place">
                            <div class="place-name">${place.name}</div>
                            <div class="place-time">${place.visitTime.start} - ${place.visitTime.end} (${place.visitTime.duration} hours)</div>
                            <div class="place-description">${place.description || ''}</div>
                        </div>
                    `).join('')}
                </div>
            `).join('')}
        </body>
        </html>
    `;
}

// Show nearby hotels for a place
function showNearbyHotels(placeName) {
    const hotels = hotelsByPlace[placeName];
    if (!hotels || hotels.length === 0) {
        alert('No hotels found for this location');
        return;
    }

    // Create a simple modal or alert with hotel information
    const hotelList = hotels.slice(0, 3).map(hotel =>
        `${hotel.name} - Rating: ${hotel.rating || 'N/A'} - ${hotel.vicinity || 'Address not available'}`
    ).join('\n');

    alert(`Top hotels near ${placeName}:\n\n${hotelList}`);
}

// Legacy functions for backward compatibility
function downloadItinerary() {
    exportItinerary();
}

function shareTrip() {
    shareItinerary();
}

// PDF Generation Helper Functions

// Generate PDF cover page
async function generatePDFCoverPage(pdf, pageWidth, pageHeight, margin) {
    // Background gradient effect
    pdf.setFillColor(255, 153, 51); // Saffron color
    pdf.rect(0, 0, pageWidth, pageHeight / 3, 'F');

    pdf.setFillColor(0, 0, 128); // Royal blue
    pdf.rect(0, pageHeight / 3, pageWidth, pageHeight / 3, 'F');

    pdf.setFillColor(40, 167, 69); // Green
    pdf.rect(0, (pageHeight / 3) * 2, pageWidth, pageHeight / 3, 'F');

    // Title
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(28);
    pdf.setFont('helvetica', 'bold');
    const title = `${generatedItinerary.tripData.cityName} Travel Guide`;
    const titleWidth = pdf.getTextWidth(title);
    pdf.text(title, (pageWidth - titleWidth) / 2, pageHeight / 2 - 20);

    // Subtitle
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'normal');
    const subtitle = `${generatedItinerary.overview.totalDays} Days • ${generatedItinerary.overview.totalPlaces} Places • ${generatedItinerary.overview.totalDistance} km`;
    const subtitleWidth = pdf.getTextWidth(subtitle);
    pdf.text(subtitle, (pageWidth - subtitleWidth) / 2, pageHeight / 2);

    // Generated date
    pdf.setFontSize(12);
    const dateText = `Generated on ${new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })}`;
    const dateWidth = pdf.getTextWidth(dateText);
    pdf.text(dateText, (pageWidth - dateWidth) / 2, pageHeight / 2 + 20);

    // Smart Yatra Planner branding
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    const brandText = 'Smart Yatra Planner';
    const brandWidth = pdf.getTextWidth(brandText);
    pdf.text(brandText, (pageWidth - brandWidth) / 2, pageHeight - 40);

    return pageHeight;
}

// Generate PDF overview section
async function generatePDFOverview(pdf, currentY, contentWidth, margin) {
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Trip Overview', margin, currentY);
    currentY += 15;

    // Overview stats
    const stats = [
        { label: 'Total Days', value: generatedItinerary.overview.totalDays },
        { label: 'Places to Visit', value: generatedItinerary.overview.totalPlaces },
        { label: 'Total Distance', value: `${generatedItinerary.overview.totalDistance} km` },
        { label: 'Average Places/Day', value: generatedItinerary.overview.averagePlacesPerDay }
    ];

    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');

    const colWidth = contentWidth / 2;
    let col = 0;

    stats.forEach((stat, index) => {
        const x = margin + (col * colWidth);

        pdf.setFont('helvetica', 'bold');
        pdf.text(`${stat.label}:`, x, currentY);

        pdf.setFont('helvetica', 'normal');
        pdf.text(stat.value.toString(), x + 40, currentY);

        if (col === 1) {
            currentY += 8;
            col = 0;
        } else {
            col++;
        }
    });

    if (col === 1) currentY += 8;

    return currentY + 10;
}

// Generate PDF day section
async function generatePDFDaySection(pdf, day, currentY, contentWidth, margin, pageWidth, pageHeight) {
    // Day header
    pdf.setFillColor(255, 153, 51);
    pdf.rect(margin, currentY - 5, contentWidth, 15, 'F');

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`Day ${day.dayNumber} - ${day.theme}`, margin + 5, currentY + 5);

    pdf.setTextColor(0, 0, 0);
    currentY += 20;

    // Day date and summary
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    const dayDate = day.date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    pdf.text(`${dayDate} • ${day.totalPlaces} places • ${day.estimatedDuration.toFixed(1)} hours • ${(day.totalDistance || 0).toFixed(1)} km`, margin, currentY);
    currentY += 15;

    // Places
    for (let i = 0; i < day.places.length; i++) {
        const place = day.places[i];

        // Check if we need a new page
        if (currentY > pageHeight - 80) {
            pdf.addPage();
            currentY = margin;
            addPDFHeader(pdf, pageWidth, margin, pdf.internal.getNumberOfPages());
        }

        currentY = await generatePDFPlaceSection(pdf, place, i + 1, currentY, contentWidth, margin);
    }

    return currentY + 10;
}

// Generate PDF place section
async function generatePDFPlaceSection(pdf, place, placeNumber, currentY, contentWidth, margin) {
    // Place header
    pdf.setFillColor(240, 240, 240);
    pdf.rect(margin, currentY - 2, contentWidth, 12, 'F');

    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${placeNumber}. ${place.name}`, margin + 5, currentY + 6);

    // Visit time
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    const timeText = `${place.visitTime.start} - ${place.visitTime.end} (${place.visitTime.duration} hours)`;
    const timeWidth = pdf.getTextWidth(timeText);
    pdf.text(timeText, margin + contentWidth - timeWidth - 5, currentY + 6);

    currentY += 18;

    // Description
    if (place.description) {
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        const lines = pdf.splitTextToSize(place.description, contentWidth - 10);
        pdf.text(lines, margin + 5, currentY);
        currentY += lines.length * 5 + 5;
    }

    // Weather info
    if (place.weather && place.weather.current) {
        const weather = place.weather.current;
        const tempUnit = getTemperatureUnit();

        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'italic');
        const weatherText = `Weather: ${Math.round(weather.main.temp)}${tempUnit}, ${weather.weather[0].description}`;
        pdf.text(weatherText, margin + 5, currentY);
        currentY += 8;
    }

    // Transportation info
    if (place.routeInfo && place.routeInfo.primaryRecommendation) {
        const transport = place.routeInfo.primaryRecommendation;
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'italic');
        const transportText = `Transportation: ${transport.displayName} • ${transport.duration} • ${transport.distance} • ${transport.cost.currency}${transport.cost.amount}`;
        pdf.text(transportText, margin + 5, currentY);
        currentY += 8;
    }

    // Google Maps link
    pdf.setFontSize(9);
    pdf.setTextColor(0, 0, 255);
    pdf.textWithLink('View on Google Maps', margin + 5, currentY, { url: place.mapsLink });
    pdf.setTextColor(0, 0, 0);
    currentY += 12;

    return currentY;
}

// Add PDF header
function addPDFHeader(pdf, pageWidth, margin, pageNumber) {
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(128, 128, 128);

    // Header line
    pdf.setDrawColor(200, 200, 200);
    pdf.line(margin, margin - 5, pageWidth - margin, margin - 5);

    // Page number
    const pageText = `Page ${pageNumber}`;
    const pageWidth_text = pdf.getTextWidth(pageText);
    pdf.text(pageText, pageWidth - margin - pageWidth_text, margin - 8);

    // Title
    pdf.text(`${generatedItinerary.tripData.cityName} Travel Guide`, margin, margin - 8);

    pdf.setTextColor(0, 0, 0);
}

// Add PDF footer with QR codes and links
async function addPDFFooter(pdf, pageWidth, pageHeight, margin) {
    const footerY = pageHeight - 30;

    // Footer line
    pdf.setDrawColor(200, 200, 200);
    pdf.line(margin, footerY, pageWidth - margin, footerY);

    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(128, 128, 128);

    // Generated by text
    pdf.text('Generated by Smart Yatra Planner', margin, footerY + 10);

    // Website link
    pdf.setTextColor(0, 0, 255);
    pdf.textWithLink('www.smartyatraplanner.com', margin, footerY + 20, { url: 'https://www.smartyatraplanner.com' });

    // QR Code for the trip (if QRCode library is available)
    if (typeof QRCode !== 'undefined') {
        try {
            const qrData = `Smart Yatra Planner - ${generatedItinerary.tripData.cityName} Trip`;
            const qrCanvas = document.createElement('canvas');
            await QRCode.toCanvas(qrCanvas, qrData, { width: 60, height: 60 });

            const qrDataURL = qrCanvas.toDataURL();
            pdf.addImage(qrDataURL, 'PNG', pageWidth - margin - 20, footerY + 5, 15, 15);
        } catch (error) {
            console.warn('QR Code generation failed:', error);
        }
    }

    pdf.setTextColor(0, 0, 0);
}

// Show PDF success message
function showPDFSuccessMessage(fileName) {
    const successDiv = document.createElement('div');
    successDiv.innerHTML = `
        <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; padding: 2rem; border-radius: 15px; box-shadow: 0 20px 40px rgba(0,0,0,0.3); z-index: 10001; text-align: center; max-width: 400px;">
            <div style="color: #28a745; font-size: 3rem; margin-bottom: 1rem;">
                <i class="fas fa-check-circle"></i>
            </div>
            <h3 style="color: #333; margin-bottom: 1rem;">PDF Generated Successfully!</h3>
            <p style="color: #666; margin-bottom: 1.5rem;">Your travel guide "${fileName}" has been downloaded.</p>
            <div style="display: flex; gap: 1rem; justify-content: center;">
                <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: #007bff; color: white; border: none; padding: 0.8rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: 600;">
                    <i class="fas fa-check"></i> OK
                </button>
                <button onclick="exportItinerary()" style="background: #28a745; color: white; border: none; padding: 0.8rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: 600;">
                    <i class="fas fa-download"></i> Download Again
                </button>
            </div>
        </div>
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 10000;" onclick="this.parentElement.remove()"></div>
    `;
    document.body.appendChild(successDiv);

    // Auto-remove after 10 seconds
    setTimeout(() => {
        if (successDiv.parentElement) {
            successDiv.remove();
        }
    }, 10000);
}

// Enhanced day export with PDF
function exportDayItinerary(dayNumber) {
    if (!generatedItinerary || !generatedItinerary.days[dayNumber - 1]) {
        alert('Day information not available');
        return;
    }

    const day = generatedItinerary.days[dayNumber - 1];

    // Show options for export format
    const optionsDiv = document.createElement('div');
    optionsDiv.innerHTML = `
        <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; padding: 2rem; border-radius: 15px; box-shadow: 0 20px 40px rgba(0,0,0,0.3); z-index: 10001; text-align: center; max-width: 400px;">
            <h3 style="color: #333; margin-bottom: 1.5rem;">Export Day ${dayNumber}</h3>
            <p style="color: #666; margin-bottom: 1.5rem;">Choose your preferred export format:</p>
            <div style="display: flex; flex-direction: column; gap: 1rem;">
                <button onclick="exportDayAsPDF(${dayNumber}); this.parentElement.parentElement.parentElement.remove();" style="background: #dc3545; color: white; border: none; padding: 1rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
                    <i class="fas fa-file-pdf"></i> Export as PDF
                </button>
                <button onclick="exportDayAsJSON(${dayNumber}); this.parentElement.parentElement.parentElement.remove();" style="background: #007bff; color: white; border: none; padding: 1rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
                    <i class="fas fa-file-code"></i> Export as JSON
                </button>
                <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: #6c757d; color: white; border: none; padding: 0.8rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: 600;">
                    Cancel
                </button>
            </div>
        </div>
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 10000;" onclick="this.parentElement.remove()"></div>
    `;
    document.body.appendChild(optionsDiv);
}

// Export single day as PDF
async function exportDayAsPDF(dayNumber) {
    const day = generatedItinerary.days[dayNumber - 1];

    try {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 20;
        const contentWidth = pageWidth - (margin * 2);

        let currentY = margin;

        // Title
        pdf.setFontSize(20);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(255, 153, 51);
        const title = `Day ${day.dayNumber} - ${day.theme}`;
        pdf.text(title, margin, currentY);
        currentY += 15;

        // Generate day content
        currentY = await generatePDFDaySection(pdf, day, currentY, contentWidth, margin, pageWidth, pageHeight);

        // Save
        const fileName = `Day_${dayNumber}_${generatedItinerary.tripData.cityName}.pdf`;
        pdf.save(fileName);

        alert(`Day ${dayNumber} exported as PDF successfully!`);

    } catch (error) {
        console.error('Day PDF export error:', error);
        alert('Error exporting day as PDF. Please try again.');
    }
}

// Export single day as JSON (legacy)
function exportDayAsJSON(dayNumber) {
    const day = generatedItinerary.days[dayNumber - 1];
    const exportData = {
        dayNumber: day.dayNumber,
        date: day.date.toLocaleDateString(),
        theme: day.theme,
        places: day.places.map(place => ({
            name: place.name,
            time: `${place.visitTime.start} - ${place.visitTime.end}`,
            duration: `${place.visitTime.duration} hours`,
            description: place.description,
            mapsLink: place.mapsLink
        })),
        totalDuration: day.estimatedDuration,
        totalDistance: day.totalDistance
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `day_${dayNumber}_itinerary.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    alert(`Day ${dayNumber} exported as JSON successfully!`);
}
}
