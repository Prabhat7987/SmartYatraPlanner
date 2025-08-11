// Google Places API Configuration
const GOOGLE_PLACES_API_KEY = 'AIzaSyCJZ-JxNb3Q01-u_VkqonMuVDyOlAfiNEM';

// Cache for city data to reduce API calls
const cityDataCache = new Map();

/**
 * Fetch city data from our backend API
 * @param {string} searchTerm - City name or part of it to search for
 * @param {number} limit - Maximum number of results to return
 * @returns {Promise<Array>} - Array of city objects
 */
async function fetchCityData(searchTerm = '', limit = 10) {
    // Check cache first
    const cacheKey = `${searchTerm.toLowerCase()}-${limit}`;
    if (cityDataCache.has(cacheKey)) {
        return cityDataCache.get(cacheKey);
    }

    try {
        let url = '/api/search-cities';
        
        // Add search parameter if search term is provided
        if (searchTerm) {
            url += `?q=${encodeURIComponent(searchTerm)}`;
        }

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const cities = data.cities || [];
        
        // Cache the results
        cityDataCache.set(cacheKey, cities);
        
        return cities;
    } catch (error) {
        console.error('Error fetching city data:', error);
        return [];
    }
}

/**
 * Get city details by name
 * @param {string} cityName - Name of the city to search for
 * @returns {Promise<Object|null>} - City details or null if not found
 */
async function getCityDetails(cityName) {
    try {
        const cities = await fetchCityData(cityName, 1);
        return cities.length > 0 ? cities[0] : null;
    } catch (error) {
        console.error('Error getting city details:', error);
        return null;
    }
}

/**
 * Get tourist places for a city
 * @param {string} cityName - Name of the city
 * @param {number} lat - Latitude of the city
 * @param {number} lng - Longitude of the city
 * @returns {Promise<Array>} - Array of tourist places
 */
async function getTouristPlaces(cityName, lat = null, lng = null) {
    try {
        let url = `/api/get-tourist-places?city=${encodeURIComponent(cityName)}`;
        
        if (lat && lng) {
            url += `&lat=${lat}&lng=${lng}`;
        }

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data.places || [];
    } catch (error) {
        console.error('Error fetching tourist places:', error);
        return [];
    }
}

/**
 * Get cost estimates for a city
 * @param {string} cityName - Name of the city
 * @returns {Promise<Object>} - Cost estimates object
 */
async function getCityCosts(cityName) {
    try {
        const response = await fetch(`/api/get-city-costs?city=${encodeURIComponent(cityName)}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data.costs || {};
    } catch (error) {
        console.error('Error fetching city costs:', error);
        return {};
    }
}

/**
 * Initialize city search functionality
 * @param {HTMLElement} inputElement - The input element for city search
 * @param {Function} onSelect - Callback function when a city is selected
 */
function initCitySearch(inputElement, onSelect) {
    if (!inputElement) return;

    let timeoutId;
    const dropdown = document.createElement('div');
    dropdown.className = 'city-search-dropdown';
    inputElement.parentNode.insertBefore(dropdown, inputElement.nextSibling);

    // Add styles for the dropdown
    const style = document.createElement('style');
    style.textContent = `
        .city-search-dropdown {
            position: absolute;
            width: 100%;
            max-height: 200px;
            overflow-y: auto;
            background: white;
            border: 1px solid #ddd;
            border-radius: 4px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            z-index: 1000;
            display: none;
        }
        .city-search-item {
            padding: 8px 12px;
            cursor: pointer;
            border-bottom: 1px solid #eee;
        }
        .city-search-item:hover {
            background-color: #f5f5f5;
        }
        .city-search-item:last-child {
            border-bottom: none;
        }
        .city-search-item .city-name {
            font-weight: bold;
        }
        .city-search-item .city-address {
            font-size: 0.8em;
            color: #666;
        }
    `;
    document.head.appendChild(style);

    inputElement.addEventListener('input', async (e) => {
        const searchTerm = e.target.value.trim();
        
        if (searchTerm.length < 2) {
            dropdown.style.display = 'none';
            return;
        }

        // Debounce the API call
        clearTimeout(timeoutId);
        timeoutId = setTimeout(async () => {
            const cities = await fetchCityData(searchTerm, 5);
            
            if (cities.length === 0) {
                dropdown.style.display = 'none';
            } else {
                showCityResults(dropdown, cities, (city) => {
                    inputElement.value = city.name;
                    inputElement.dataset.selectedCity = JSON.stringify(city);
                    dropdown.style.display = 'none';
                    if (onSelect) onSelect(city);
                });
            }
        }, 300);
    });
    
    // Hide dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!inputElement.contains(e.target) && !dropdown.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    });
    
    // Show initial popular cities
    showPopularCities(dropdown, (city) => {
        inputElement.value = city.name;
        inputElement.dataset.selectedCity = JSON.stringify(city);
        dropdown.style.display = 'none';
        if (onSelect) onSelect(city);
    });
}

// Helper function to show city results
function showCityResults(dropdown, cities, onSelect) {
    dropdown.innerHTML = '';
    cities.forEach(city => {
        const item = document.createElement('div');
        item.className = 'city-search-item';
        item.innerHTML = `
            <div class="city-name">${city.name}</div>
            <div class="city-address">${city.formatted_address || city.state || ''}</div>
        `;
        item.addEventListener('click', () => {
            onSelect(city);
            dropdown.style.display = 'none';
        });
        dropdown.appendChild(item);
    });
    dropdown.style.display = 'block';
}

// Helper function to show popular cities
function showPopularCities(dropdown, onSelect) {
    const popularCities = [
        { name: 'Mumbai', state: 'Maharashtra' },
        { name: 'Delhi', state: 'Delhi' },
        { name: 'Bangalore', state: 'Karnataka' },
        { name: 'Hyderabad', state: 'Telangana' },
        { name: 'Chennai', state: 'Tamil Nadu' },
        { name: 'Kolkata', state: 'West Bengal' },
        { name: 'Pune', state: 'Maharashtra' },
        { name: 'Ahmedabad', state: 'Gujarat' },
        { name: 'Jaipur', state: 'Rajasthan' },
        { name: 'Goa', state: 'Goa' }
    ];
    showCityResults(dropdown, popularCities, onSelect);
}

// Export functions for use in other modules
window.CityData = {
    fetchCityData,
    getCityDetails,
    getTouristPlaces,
    getCityCosts,
    initCitySearch
};

// Initialize city search if there's an element with id 'citySearch'
document.addEventListener('DOMContentLoaded', () => {
    const citySearchInput = document.getElementById('citySearch');
    if (citySearchInput) {
        initCitySearch(citySearchInput, (selectedCity) => {
            // Handle selected city (e.g., update map, show details)
            console.log('Selected city:', selectedCity);
            
            // Example: Center map on selected city
            if (window.map && selectedCity.lat && selectedCity.lng) {
                const location = new google.maps.LatLng(
                    parseFloat(selectedCity.lat),
                    parseFloat(selectedCity.lng)
                );
                map.setCenter(location);
                map.setZoom(12);
                
                // Clear existing markers and add new one
                if (window.clearMarkers) clearMarkers();
                if (window.addMarker) addMarker(location, selectedCity.name);
            }
        });
    }
});
