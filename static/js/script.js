// Global variables
let currentMembers = 1;
let currentDuration = 3;
let selectedPlaces = [];
let currentState = '';
let stateAttractions = [];
let selectedAttractions = [];

// DOM elements
const travelForm = document.getElementById('travelForm');
const resultsContainer = document.getElementById('resultsContainer');

// Map weather conditions to Font Awesome icons
const weatherIcons = {
    // Clear
    '01d': 'fa-sun',
    '01n': 'fa-moon',
    // Few clouds
    '02d': 'fa-cloud-sun',
    '02n': 'fa-cloud-moon',
    // Scattered clouds
    '03d': 'fa-cloud',
    '03n': 'fa-cloud',
    // Broken clouds
    '04d': 'fa-cloud-sun',
    '04n': 'fa-cloud-moon',
    // Shower rain
    '09d': 'fa-cloud-rain',
    '09n': 'fa-cloud-rain',
    // Rain
    '10d': 'fa-cloud-sun-rain',
    '10n': 'fa-cloud-moon-rain',
    // Thunderstorm
    '11d': 'fa-bolt',
    '11n': 'fa-bolt',
    // Snow
    '13d': 'fa-snowflake',
    '13n': 'fa-snowflake',
    // Mist
    '50d': 'fa-smog',
    '50n': 'fa-smog'
};

// Function to fetch weather data
async function fetchWeather(lat, lon) {
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=14398fb71d762a16cf187c6de54f682a&units=metric`
        );
        if (!response.ok) {
            throw new Error('Weather data not available');
        }
        return await response.json();
    } catch (error) {
        console.error('Error fetching weather:', error);
        return null;
    }
}

// Function to update weather UI
function updateWeatherUI(card, weatherData) {
    const weatherLoading = card.querySelector('.weather-loading');
    const weatherDataEl = card.querySelector('.weather-data');
    const tempEl = card.querySelector('.weather-temp');
    const iconEl = card.querySelector('.weather-icon');

    if (!weatherData) {
        weatherLoading.innerHTML = '<i class="fas fa-cloud-question"></i>';
        weatherLoading.style.display = 'flex';
        weatherDataEl.style.display = 'none';
        return;
    }

    const temp = Math.round(weatherData.main.temp);
    const iconCode = weatherData.weather[0].icon;
    const iconClass = weatherIcons[iconCode] || 'fa-cloud';

    // Update the UI
    tempEl.textContent = `${temp}°C`;
    iconEl.className = `weather-icon fas ${iconClass}`;
    
    // Show data, hide loading
    weatherLoading.style.display = 'none';
    weatherDataEl.style.display = 'flex';

    // Add tooltip with more weather info
    const description = weatherData.weather[0].description;
    const humidity = weatherData.main.humidity;
    const windSpeed = weatherData.wind.speed;
    
    card.querySelector('.weather-data').setAttribute('title', 
        `${description.charAt(0).toUpperCase() + description.slice(1)}\n` +
        `Humidity: ${humidity}%\n` +
        `Wind: ${windSpeed} m/s`
    );
}

// Initialize weather for all destination cards
function initializeWeather() {
    const destinationCards = document.querySelectorAll('.destination-card');
    
    destinationCards.forEach(card => {
        const lat = card.dataset.lat;
        const lon = card.dataset.lon;
        
        if (lat && lon) {
            fetchWeather(lat, lon)
                .then(weatherData => {
                    updateWeatherUI(card, weatherData);
                });
        }
    });
}

// Initialize animations and interactions
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    setupEventListeners();
    initializeAnimations();
    initializeCounters();
    setupSmoothScrolling();
    initializeWeather();
    checkForSelectedPlace();
});

// Initialize form elements
function initializeForm() {
    // Set default values
    currentDuration = 3;
    const durationInput = document.getElementById('duration');
    if (durationInput) {
        durationInput.value = currentDuration;
    }

    // Initialize state selection
    loadStates();

    // Add event listeners
    const stateSelect = document.getElementById('stateSelect');
    const generateButton = document.getElementById('generateTripPlan');

    if (stateSelect) {
        stateSelect.addEventListener('change', handleStateChange);
    }

    if (durationInput) {
        durationInput.addEventListener('input', handleDurationChange);
    }

    if (generateButton) {
        generateButton.addEventListener('click', handleGenerateTripPlan);
    }
    
    // Add loading animation to calculate button
    const calculateBtn = document.querySelector('.calculate-btn');
    calculateBtn.addEventListener('click', function(e) {
        e.preventDefault();
        calculateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Calculating...';
        calculateBtn.disabled = true;
        
        setTimeout(() => {
            handleFormSubmission();
            calculateBtn.innerHTML = '<i class="fas fa-calculator"></i> Calculate Trip Cost';
            calculateBtn.disabled = false;
        }, 1000);
    });
}

// Initialize counter animations
function initializeCounters() {
    const counters = document.querySelectorAll('.stat-number[data-target]');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-target'));
                animateCounter(counter, target);
                observer.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });
    
    counters.forEach(counter => observer.observe(counter));
}

// Animate counter from 0 to target value
function animateCounter(counter, target) {
    let current = 0;
    const increment = target / 100;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        counter.textContent = Math.floor(current) + (target === 98 ? '%' : '+');
    }, 20);
}

// Setup smooth scrolling for navigation links
function setupSmoothScrolling() {
    const navLinks = document.querySelectorAll('a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetSection.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Setup event listeners
function setupEventListeners() {
    // Travel type change
    document.querySelectorAll('input[name="travelType"]').forEach(radio => {
        radio.addEventListener('change', function() {
            updateMemberLimits();
        });
    });
    
    // Destination change
    const destinationInput = document.getElementById('destinationInput');
    if (destinationInput) {
        destinationInput.addEventListener('change', function() {
            if (this.value) {
                this.style.borderColor = '#667eea';
            } else {
                this.style.borderColor = '#e1e5e9';
            }
            loadTouristPlaces();
        });

        // Also listen for input events for real-time updates
        destinationInput.addEventListener('input', function() {
            // Debounce the input to avoid too many API calls
            clearTimeout(this.searchTimeout);
            this.searchTimeout = setTimeout(() => {
                if (this.value.length > 2) {
                    loadTouristPlaces();
                }
            }, 500);
        });
    }
    
    // Hotel type change
    document.querySelectorAll('input[name="hotelType"]').forEach(radio => {
        radio.addEventListener('change', function() {
            // Add visual feedback
            document.querySelectorAll('.hotel-option label').forEach(label => {
                label.style.transform = 'translateY(0)';
            });
        });
    });
}

// Initialize animations
function initializeAnimations() {
    // Add scroll animations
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
    document.querySelectorAll('.info-card, .step-item, .feature-card, .tip-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease';
        observer.observe(el);
    });
}

// Scroll to planning section
function scrollToPlanning() {
    const planningSection = document.getElementById('planning');
    if (planningSection) {
        planningSection.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    }
}

// Enhanced scroll to features function
function scrollToFeatures() {
    const featuresSection = document.getElementById('features');
    if (featuresSection) {
        const headerHeight = document.querySelector('.header').offsetHeight;
        const targetPosition = featuresSection.offsetTop - headerHeight;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}

// Change number of members
function changeMembers(delta) {
    const newValue = currentMembers + delta;
    const travelType = document.querySelector('input[name="travelType"]:checked').value;
    
    if (travelType === 'single') {
        if (newValue >= 1 && newValue <= 4) {
            currentMembers = newValue;
        }
    } else {
        if (newValue >= 2 && newValue <= 8) {
            currentMembers = newValue;
        }
    }
    
    document.getElementById('members').value = currentMembers;
    updateMemberLimits();
}

// Change trip duration
function changeDuration(delta) {
    const newValue = currentDuration + delta;
    if (newValue >= 1 && newValue <= 30) {
        currentDuration = newValue;
        document.getElementById('duration').value = currentDuration;
    }
}

// Update member limits based on travel type
function updateMemberLimits() {
    const travelType = document.querySelector('input[name="travelType"]:checked').value;
    const memberInput = document.getElementById('members');
    
    if (travelType === 'single') {
        if (currentMembers > 4) {
            currentMembers = 4;
            memberInput.value = currentMembers;
        }
    } else {
        if (currentMembers < 2) {
            currentMembers = 2;
            memberInput.value = currentMembers;
        }
        if (currentMembers > 8) {
            currentMembers = 8;
            memberInput.value = currentMembers;
        }
    }
}

// Handle form submission
function handleFormSubmission() {
    const formData = new FormData(travelForm);

    // Validate state and attractions selection
    if (!currentState) {
        showError('Please select a state first');
        return;
    }

    if (selectedAttractions.length === 0) {
        showError('Please select at least one attraction');
        return;
    }

    const data = {
        travelType: formData.get('travelType'),
        members: currentMembers,
        destination: currentState, // Use state as destination
        hotelType: formData.get('hotelType'),
        duration: currentDuration,
        selectedPlaces: selectedAttractions, // Use selected attractions
        state: currentState
    };

    // Validate form
    if (!data.travelType || !data.hotelType) {
        showError('Please fill in all required fields');
        return;
    }

    // Generate optimized itinerary for multiple attractions
    generateOptimizedItinerary(data);
}

// Calculate trip cost (original functionality)
function calculateTripCost(data) {
    fetch('/calculate', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(result => {
        displayResults(result);
        showSuccess('Trip cost calculated successfully!');
    })
    .catch(error => {
        console.error('Error:', error);
        showError('An error occurred while calculating. Please try again.');
    });
}

// Generate optimized itinerary for multiple places
function generateOptimizedItinerary(data) {
    showLoading('Optimizing your route and generating itinerary...');

    const startDate = document.getElementById('startDate').value || new Date().toISOString().split('T')[0];

    const itineraryData = {
        places: data.selectedPlaces,
        city: data.state || data.destination,
        duration: data.duration,
        startDate: startDate,
        state: data.state
    };

    fetch('/api/generate-itinerary', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(itineraryData)
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            // Calculate costs first
            calculateTripCost(data);
            // Display the complete results package
            displayCompleteResults(result, data);
            showSuccess('Complete trip plan generated successfully!');
        } else {
            showError(result.error || 'Failed to generate itinerary');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showError('Failed to generate itinerary. Please try again.');
    })
    .finally(() => {
        hideLoading();
    });
}

// Display results
function displayResults(result) {
    console.log('Displaying results:', result); // Debug log
    
    // Update trip details
    const tripDetails = result.tripDetails || {};
    const destination = tripDetails.destination || 'Not specified';
    const duration = tripDetails.duration || document.getElementById('duration').value || 3;
    const members = tripDetails.members || document.getElementById('members').value || 1;
    const travelType = tripDetails.travelType === 'family' ? 'Family' : 'Solo';
    
    document.getElementById('tripDestination').innerHTML = `<strong>${destination}</strong>`;
    document.getElementById('tripDuration').innerHTML = `<strong>${duration} Day${duration > 1 ? 's' : ''}</strong> <small>(${travelType} Trip)</small>`;
    document.getElementById('tripMembers').innerHTML = `<strong>${members} ${members == 1 ? 'Person' : 'People'}</strong>`;
    
    // Update costs with animation
    const costs = result.costs || {};
    animateCost('hotelCost', costs.hotel || 0);
    animateCost('foodCost', costs.food || 0);
    animateCost('transportCost', costs.transport || 0);
    animateCost('placesCost', costs.places || 0);
    animateCost('totalCost', costs.total || 0);
    animateCost('perPersonCost', costs.perPerson || 0);
    
    // Update attractions
    const attractionsList = document.getElementById('attractionsList');
    attractionsList.innerHTML = '';
    
    // Use selected places if available, otherwise use default attractions
    const attractions = tripDetails.selectedPlaces && tripDetails.selectedPlaces.length > 0 
        ? tripDetails.selectedPlaces 
        : (result.attractions || []);
    
    if (attractions.length === 0) {
        const noPlaces = document.createElement('div');
        noPlaces.className = 'no-attractions';
        noPlaces.innerHTML = `
            <i class="fas fa-info-circle"></i>
            <span>No places selected. We've included some popular attractions for you.</span>
        `;
        attractionsList.appendChild(noPlaces);
    } else {
        attractions.forEach(attraction => {
            const attractionItem = document.createElement('div');
            attractionItem.className = 'attraction-item';
            attractionItem.innerHTML = `
                <div class="attraction-content" onclick="showRouteToPlace('${attraction.replace(/'/g, "\\'")}')">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${attraction}</span>
                </div>
                <button class="show-route-btn" data-place="${attraction.replace(/'/g, "\\'")}">
                    <i class="fas fa-route"></i> Route
                </button>
            `;
            attractionsList.appendChild(attractionItem);
        });
    }
    
    // Add event listeners to all route buttons
    document.querySelectorAll('.show-route-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const placeName = button.dataset.place;
            showRouteToPlace(placeName);
        });
    });
    
    // Show weather information if available
    updateWeatherInfo(destination);
    
    // Show results with animation
    const resultsContainer = document.getElementById('resultsContainer');
    resultsContainer.style.display = 'block';
    resultsContainer.style.opacity = '0';
    resultsContainer.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        resultsContainer.style.transition = 'all 0.5s ease';
        resultsContainer.style.opacity = '1';
        resultsContainer.style.transform = 'translateY(0)';
    }, 100);
    
    // Scroll to results
    resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Update weather information for the destination
async function updateWeatherInfo(destination) {
    const weatherInfo = document.createElement('div');
    weatherInfo.id = 'weatherInfo';
    weatherInfo.className = 'weather-info';
    weatherInfo.innerHTML = `
        <div class="weather-loading">
            <i class="fas fa-sun fa-spin"></i>
            <span>Loading weather for ${destination}...</span>
        </div>
    `;
    
    // Find or create weather info container
    let weatherContainer = document.querySelector('.trip-weather');
    if (!weatherContainer) {
        weatherContainer = document.createElement('div');
        weatherContainer.className = 'trip-weather';
        document.querySelector('.trip-details').appendChild(weatherContainer);
    }
    
    weatherContainer.innerHTML = '';
    weatherContainer.appendChild(weatherInfo);
    
    try {
        // Get weather data from the server
        const response = await fetch(`/get_weather?city=${encodeURIComponent(destination)}`);
        const weatherData = await response.json();
        
        if (weatherData.error) {
            throw new Error(weatherData.error);
        }
        
        // Map weather condition to Font Awesome icons
        const weatherIcons = {
            '01': 'sun',           // clear sky
            '02': 'cloud-sun',     // few clouds
            '03': 'cloud',         // scattered clouds
            '04': 'cloud',         // broken clouds
            '09': 'cloud-rain',    // shower rain
            '10': 'cloud-rain',    // rain
            '11': 'bolt',          // thunderstorm
            '13': 'snowflake',     // snow
            '50': 'smog'           // mist
        };
        
        // Get the appropriate icon based on weather condition code
        const weatherCode = weatherData.weather[0].icon.substring(0, 2);
        const weatherIcon = weatherIcons[weatherCode] || 'cloud-sun';
        
        // Format temperature with one decimal place
        const temperature = Math.round(weatherData.main.temp);
        
        // Update the weather info with real data
        weatherInfo.innerHTML = `
            <div class="weather-details">
                <i class="fas fa-${weatherIcon}"></i>
                <div class="weather-text">
                    <div class="weather-temp">${temperature}°C</div>
                    <div class="weather-condition">${weatherData.weather[0].description}</div>
                    <div class="weather-location">${weatherData.name}, ${weatherData.sys.country}</div>
                </div>
            </div>
            <div class="weather-forecast">
                <div class="weather-detail">
                    <i class="fas fa-temperature-high"></i>
                    <span>Feels like: ${Math.round(weatherData.main.feels_like)}°C</span>
                </div>
                <div class="weather-detail">
                    <i class="fas fa-tint"></i>
                    <span>Humidity: ${weatherData.main.humidity}%</span>
                </div>
                <div class="weather-detail">
                    <i class="fas fa-wind"></i>
                    <span>Wind: ${Math.round(weatherData.wind.speed * 3.6)} km/h</span>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error fetching weather data:', error);
        weatherInfo.innerHTML = `
            <div class="weather-error">
                <i class="fas fa-exclamation-triangle"></i>
                <div>
                    <div>Weather data unavailable</div>
                    <small>${error.message || 'Failed to load weather information'}</small>
                </div>
            </div>
        `;
    }
}

// Animate cost display
function animateCost(elementId, finalValue) {
    const element = document.getElementById(elementId);
    const startValue = 0;
    const duration = 1000;
    const startTime = performance.now();
    
    function updateCost(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentValue = startValue + (finalValue - startValue) * easeOutQuart;
        
        element.textContent = `₹${Math.round(currentValue).toLocaleString()}`;
        
        if (progress < 1) {
            requestAnimationFrame(updateCost);
        }
    }
    
    requestAnimationFrame(updateCost);
}

// Hide results
function hideResults() {
    resultsContainer.style.transition = 'all 0.3s ease';
    resultsContainer.style.opacity = '0';
    resultsContainer.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        resultsContainer.style.display = 'none';
    }, 300);
}

// Save trip function
function saveTrip() {
    const tripData = {
        destination: document.getElementById('tripDestination').textContent,
        duration: document.getElementById('tripDuration').textContent,
        members: document.getElementById('tripMembers').textContent,
        totalCost: document.getElementById('totalCost').textContent,
        timestamp: new Date().toISOString()
    };
    
    // Save to localStorage
    const savedTrips = JSON.parse(localStorage.getItem('savedTrips') || '[]');
    savedTrips.push(tripData);
    localStorage.setItem('savedTrips', JSON.stringify(savedTrips));
    
    showSuccess('Trip plan saved successfully!');
}

// Share trip function
function shareTrip() {
    const tripData = {
        destination: document.getElementById('tripDestination').textContent,
        duration: document.getElementById('tripDuration').textContent,
        members: document.getElementById('tripMembers').textContent,
        totalCost: document.getElementById('totalCost').textContent,
        perPersonCost: document.getElementById('perPersonCost').textContent
    };
    
    const shareText = `Check out my trip plan!\n\nDestination: ${tripData.destination}\nDuration: ${tripData.duration}\nTravelers: ${tripData.members}\nTotal Cost: ${tripData.totalCost}\nCost per Person: ${tripData.perPersonCost}\n\nPlanned with Smart Yatra Planner!`;
    
    if (navigator.share) {
        navigator.share({
            title: 'My Trip Plan',
            text: shareText,
            url: window.location.href
        });
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(shareText).then(() => {
            showSuccess('Trip details copied to clipboard!');
        }).catch(() => {
            showError('Could not copy to clipboard');
        });
    }
}

// Plan new trip function
function planNewTrip() {
    // Reset form
    document.getElementById('travelForm').reset();
    currentMembers = 1;
    currentDuration = 3;
    document.getElementById('members').value = currentMembers;
    document.getElementById('duration').value = currentDuration;
    
    // Hide results
    hideResults();
    
    // Scroll to form
    const formContainer = document.querySelector('.form-container');
    if (formContainer) {
        formContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    showSuccess('Form reset! Start planning your new trip.');
}

// Show error message
function showError(message) {
    // Create error notification
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-notification';
    errorDiv.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add styles
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ff6b6b;
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(255, 107, 107, 0.3);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(errorDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentElement) {
            errorDiv.remove();
        }
    }, 5000);
}

// Add success notification
function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-notification';
    successDiv.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    successDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #51cf66;
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(81, 207, 102, 0.3);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        if (successDiv.parentElement) {
            successDiv.remove();
        }
    }, 3000);
}

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .error-notification button,
    .success-notification button {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 5px;
        border-radius: 50%;
        transition: background 0.3s ease;
    }
    
    .error-notification button:hover,
    .success-notification button:hover {
        background: rgba(255, 255, 255, 0.2);
    }
    
    .calculate-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }
    
    .calculate-btn:disabled:hover {
        transform: none;
        box-shadow: none;
    }
    
    /* Smooth scrolling for the entire page */
    html {
        scroll-behavior: smooth;
    }
    
    /* Hero section animations */
    .hero-title {
        animation: fadeInUp 1s ease-out;
    }
    
    .hero-description {
        animation: fadeInUp 1s ease-out 0.2s both;
    }
    
    .hero-stats {
        animation: fadeInUp 1s ease-out 0.4s both;
    }
    
    .hero-cta {
        animation: fadeInUp 1s ease-out 0.6s both;
    }
    
    .floating-cards .card {
        animation: fadeInScale 1s ease-out 0.8s both;
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes fadeInScale {
        from {
            opacity: 0;
            transform: scale(0.8);
        }
        to {
            opacity: 1;
            transform: scale(1);
        }
    }
`;
document.head.appendChild(style);

// Add smooth scrolling for better UX
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add form validation feedback
document.querySelectorAll('input, select').forEach(input => {
    input.addEventListener('blur', function() {
        if (this.hasAttribute('required') && !this.value) {
            this.style.borderColor = '#ff6b6b';
        } else {
            this.style.borderColor = '#667eea';
        }
    });
    
    input.addEventListener('input', function() {
        if (this.style.borderColor === 'rgb(255, 107, 107)') {
            this.style.borderColor = '#667eea';
        }
    });
});

// Add keyboard navigation
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        hideResults();
    }
});

// Add loading states for better UX
function showLoading(element) {
    element.style.opacity = '0.7';
    element.style.pointerEvents = 'none';
}

function hideLoading(element) {
    element.style.opacity = '1';
    element.style.pointerEvents = 'auto';
}

// Add parallax effect for hero section
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const heroBackground = document.querySelector('.hero-background');
    if (heroBackground) {
        heroBackground.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});

// Add counter animation for stats
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    counters.forEach(counter => {
        const target = parseInt(counter.textContent);
        const increment = target / 100;
        let current = 0;
        
        const updateCounter = () => {
            if (current < target) {
                current += increment;
                counter.textContent = Math.ceil(current) + (counter.textContent.includes('+') ? '+' : '') + (counter.textContent.includes('%') ? '%' : '');
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target + (counter.textContent.includes('+') ? '+' : '') + (counter.textContent.includes('%') ? '%' : '');
            }
        };
        
        updateCounter();
    });
}

// Trigger counter animation when hero section is visible
const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            heroObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

const heroSection = document.querySelector('.hero-section');
if (heroSection) {
    heroObserver.observe(heroSection);
} 

// Load tourist places when destination is selected
function loadTouristPlaces() {
    const destinationInput = document.getElementById('destinationInput');
    const destination = destinationInput ? destinationInput.value : '';
    const placesSection = document.getElementById('touristPlaces');
    const placesContainer = document.getElementById('placesGrid');

    if (!destination) {
        placesSection.style.display = 'none';
        selectedPlaces = [];
        return;
    }

    // Show loading state
    placesContainer.innerHTML = '<div class="loading">Loading tourist places...</div>';
    placesSection.style.display = 'block';

    // Get selected city data if available
    const selectedCityData = destinationInput ? destinationInput.dataset.selectedCity : null;
    let lat = null;
    let lng = null;
    
    if (selectedCityData) {
        try {
            const cityData = JSON.parse(selectedCityData);
            lat = cityData.lat;
            lng = cityData.lng;
        } catch (e) {
            console.error('Error parsing city data:', e);
        }
    }
    
    // Fetch tourist places from backend using new API
    fetch(`/api/get-tourist-places?city=${encodeURIComponent(destination)}&lat=${lat || ''}&lng=${lng || ''}`)
        .then(response => response.json())
        .then(data => {
            if (data.places && data.places.length > 0) {
                displayTouristPlaces(data.places);
            } else {
                placesContainer.innerHTML = '<div class="error">No tourist places found for this destination</div>';
            }
        })
        .catch(error => {
            console.error('Error:', error);
            placesContainer.innerHTML = '<div class="error">Error loading tourist places</div>';
        });
}

// Display tourist places in cards with placeholders
function displayTouristPlaces(places) {
    const placesContainer = document.getElementById('placesGrid');

    placesContainer.innerHTML = places.map((place, index) => {
        // Get a reliable fallback image based on category
        const fallbackImage = getFallbackImageByCategory(place.category);
        const imageUrl = place.image || fallbackImage;

        return `
            <div class="place-card" data-place="${place.name}">
                <div class="place-image-container">
                    <div class="image-loading-placeholder" id="loading-${index}">
                        <i class="fas fa-image"></i>
                        <span>Loading...</span>
                    </div>
                    <img class="place-image"
                         src="${imageUrl}"
                         alt="${place.name}"
                         loading="lazy"
                         onload="handlePlaceImageLoad(this, '${index}')"
                         onerror="handlePlaceImageError(this, '${place.category}', '${index}')">
                </div>
                <div class="place-content" onclick="togglePlaceSelection('${place.name}')">
                    <h4 class="place-name">${place.name}</h4>
                    <p class="place-description">${place.description || 'Tourist attraction'}</p>
                    <div class="place-meta">
                        <span class="place-category">${place.category || 'Attraction'}</span>
                        ${place.rating ? `<span class="place-rating"><i class="fas fa-star"></i> ${place.rating}</span>` : ''}
                    </div>
                    <div class="place-actions">
                        <button type="button" class="view-picture-btn" onclick="event.stopPropagation(); openPlaceModal('${place.name.replace(/'/g, "\\'")}')">
                            <i class="fas fa-image"></i> View
                        </button>
                        <button type="button" class="show-route-btn" onclick="event.stopPropagation(); showRouteToPlace('${place.name.replace(/'/g, "\\'")}')">
                            <i class="fas fa-route"></i> Route
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // Store places for modal lookup
    window._currentTouristPlaces = places;
}

// Get fallback image based on place category
function getFallbackImageByCategory(category) {
    const categoryImages = {
        'Heritage': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop&auto=format',
        'Monument': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format',
        'Beach': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop&auto=format',
        'Nature': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop&auto=format',
        'Religious': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop&auto=format',
        'Shopping': 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop&auto=format',
        'Modern': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format',
        'Scenic': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop&auto=format'
    };

    return categoryImages[category] || 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format';
}

// Handle successful image load
function handlePlaceImageLoad(img, index) {
    const loadingPlaceholder = document.getElementById(`loading-${index}`);
    if (loadingPlaceholder) {
        loadingPlaceholder.style.display = 'none';
    }
    img.style.opacity = '1';
    img.classList.add('loaded');
}

// Handle image load error with better fallback
function handlePlaceImageError(img, category, index) {
    const loadingPlaceholder = document.getElementById(`loading-${index}`);
    if (loadingPlaceholder) {
        loadingPlaceholder.style.display = 'none';
    }

    // Try a different fallback image
    const fallbackImage = getFallbackImageByCategory(category);
    if (img.src !== fallbackImage) {
        img.src = fallbackImage;
    } else {
        // If even the fallback fails, use a solid color placeholder
        img.style.display = 'none';
        const container = img.parentElement;
        if (container && !container.querySelector('.image-error-placeholder')) {
            const placeholder = document.createElement('div');
            placeholder.className = 'image-error-placeholder';
            placeholder.innerHTML = `
                <i class="fas fa-image"></i>
                <span>Image not available</span>
            `;
            container.appendChild(placeholder);
        }
    }
}

// Modal logic for viewing place images
function openPlaceModal(placeName) {
    const places = window._currentTouristPlaces || [];
    const place = places.find(p => p.name === placeName);
    if (!place) return;

    // Create or get modal
    let modal = document.getElementById('placeImageModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'placeImageModal';
        modal.className = 'place-image-modal';
        modal.innerHTML = `
            <div class="modal-backdrop" onclick="closePlaceModal()"></div>
            <div class="modal-content">
                <button class="modal-close" onclick="closePlaceModal()"><i class="fas fa-times"></i></button>
                <div class="image-loading">
                    <div class="spinner"></div>
                    <p>Loading image...</p>
                </div>
                <img class="modal-img" src="" alt="" style="display: none;"
                     onload="handleModalImageLoad(this)"
                     onerror="handleModalImageError(this, '${place.category}')">
                <div class="modal-info">
                    <h3 class="modal-title"></h3>
                    <p class="modal-desc"></p>
                    <div class="modal-meta"></div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const modalImg = modal.querySelector('.modal-img');
    const modalTitle = modal.querySelector('.modal-title');
    const modalDesc = modal.querySelector('.modal-desc');
    const modalMeta = modal.querySelector('.modal-meta');
    const loadingDiv = modal.querySelector('.image-loading');

    // Reset modal state
    modalImg.style.display = 'none';
    loadingDiv.style.display = 'block';
    modalImg.src = '';

    // Set image with fallback
    const imageUrl = place.image || getFallbackImageByCategory(place.category);
    modalImg.src = imageUrl;
    modalImg.alt = place.name;
    modalTitle.textContent = place.name;
    modalDesc.textContent = place.description || 'Tourist attraction';

    // Add metadata
    let metaHtml = '';
    if (place.category) {
        metaHtml += `<span class="meta-item"><i class="fas fa-tag"></i> ${place.category}</span>`;
    }
    if (place.rating) {
        metaHtml += `<span class="meta-item"><i class="fas fa-star"></i> ${place.rating}/5 (${place.user_ratings_total || 0} reviews)</span>`;
    }
    if (place.entry_fee !== undefined) {
        metaHtml += `<span class="meta-item"><i class="fas fa-ticket-alt"></i> Entry: ${place.entry_fee === 0 ? 'Free' : '₹' + place.entry_fee}</span>`;
    }
    modalMeta.innerHTML = metaHtml;

    modal.style.display = 'flex';
    setTimeout(() => { modal.classList.add('open'); }, 10);
}

// Handle modal image load success
function handleModalImageLoad(img) {
    const loadingDiv = img.parentElement.querySelector('.image-loading');
    if (loadingDiv) {
        loadingDiv.style.display = 'none';
    }
    img.style.display = 'block';
}

// Handle modal image load error
function handleModalImageError(img, category) {
    const fallbackImage = getFallbackImageByCategory(category);
    if (img.src !== fallbackImage) {
        img.src = fallbackImage;
    } else {
        const loadingDiv = img.parentElement.querySelector('.image-loading');
        if (loadingDiv) {
            loadingDiv.innerHTML = `
                <i class="fas fa-image"></i>
                <p>Image not available</p>
            `;
        }
    }
}

function closePlaceModal() {
    const modal = document.getElementById('placeImageModal');
    if (modal) {
        modal.classList.remove('open');
        setTimeout(() => { modal.style.display = 'none'; }, 200);
    }
}

// Handle image load success
function handleImageLoad(img) {
    img.classList.remove('loading');
    img.classList.remove('error');
}

// Handle image load error
function handleImageError(img) {
    img.onerror = null;
    img.src = 'https://via.placeholder.com/300x200?text=Image+Not+Available';
    img.alt = 'Placeholder image';
}

// Show route to the selected place
function showRouteToPlace(placeName) {
    // Show loading state
    const button = document.querySelector(`.show-route-btn[data-place="${placeName}"]`);
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Getting location...';
    button.disabled = true;

    // Get user's current location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const userLat = position.coords.latitude;
                const userLng = position.coords.longitude;
                
                // Encode the place name for URL
                const encodedPlace = encodeURIComponent(placeName);
                
                // Create Google Maps URL with directions
                const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${encodedPlace}&travelmode=driving`;
                
                // Open Google Maps in a new tab
                window.open(mapsUrl, '_blank');
                
                // Reset button
                button.innerHTML = originalText;
                button.disabled = false;
            },
            (error) => {
                // Handle location error
                console.error('Error getting location:', error);
                alert('Unable to get your current location. Please ensure location services are enabled.');
                button.innerHTML = originalText;
                button.disabled = false;
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    } else {
        // Geolocation not supported
        alert('Geolocation is not supported by your browser');
        button.innerHTML = originalText;
        button.disabled = false;
    }
}

// Toggle place selection
function togglePlaceSelection(placeName) {
    const placeCard = document.querySelector(`[data-place="${placeName}"]`);
    const index = selectedPlaces.indexOf(placeName);
    
    if (index > -1) {
        // Remove from selection
        selectedPlaces.splice(index, 1);
        placeCard.classList.remove('selected');
    } else {
        // Add to selection
        selectedPlaces.push(placeName);
        placeCard.classList.add('selected');
    }
    
    // Update selection count display
    updateSelectionCount();
}

// Update selection count display
function updateSelectionCount() {
    const placesSection = document.getElementById('touristPlaces');
    const header = placesSection.querySelector('.section-header h2');

    if (selectedPlaces.length > 0) {
        header.textContent = `Tourist Places (${selectedPlaces.length} selected)`;
    } else {
        header.textContent = 'Popular Tourist Places';
    }
}

// Check for selected place from explore page
function checkForSelectedPlace() {
    const selectedPlaceData = localStorage.getItem('selectedPlace');
    if (selectedPlaceData) {
        try {
            const place = JSON.parse(selectedPlaceData);
            showSelectedPlace(place.name, place.city);
            // Clear the stored data
            localStorage.removeItem('selectedPlace');
        } catch (error) {
            console.error('Error parsing selected place data:', error);
            localStorage.removeItem('selectedPlace');
        }
    }
}

// Show selected place in the form
function showSelectedPlace(placeName, cityName) {
    const destinationInput = document.getElementById('destinationInput');
    const selectedPlaceInfo = document.getElementById('selectedPlaceInfo');
    const selectedPlaceName = document.getElementById('selectedPlaceName');
    
    if (destinationInput && selectedPlaceInfo && selectedPlaceName) {
        // Set the destination input to the city
        destinationInput.value = cityName;
        
        // Show the selected place info
        selectedPlaceName.textContent = `${placeName} in ${cityName}`;
        selectedPlaceInfo.style.display = 'block';
        
        // Trigger city search to load tourist places
        if (window.CityData) {
            window.CityData.initCitySearch(destinationInput, (selectedCity) => {
                loadTouristPlaces();
            });
        }
    }
}

// Clear selected place
function clearSelectedPlace() {
    const destinationInput = document.getElementById('destinationInput');
    const selectedPlaceInfo = document.getElementById('selectedPlaceInfo');

    if (destinationInput && selectedPlaceInfo) {
        destinationInput.value = '';
        selectedPlaceInfo.style.display = 'none';

        // Hide tourist places section
        const touristPlacesSection = document.getElementById('touristPlaces');
        if (touristPlacesSection) {
            touristPlacesSection.style.display = 'none';
        }
    }
}

// Display optimized itinerary
function displayItinerary(result) {
    const resultsContainer = document.getElementById('resultsContainer');

    // Create itinerary section
    const itinerarySection = document.createElement('div');
    itinerarySection.className = 'itinerary-section';
    itinerarySection.innerHTML = `
        <div class="result-card">
            <h3 class="result-title">
                <i class="fas fa-route"></i>
                Optimized Itinerary (${result.totalDays} Days)
            </h3>
            <div class="itinerary-summary">
                <div class="summary-item">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${result.optimizedRoute.length} Places</span>
                </div>
                <div class="summary-item">
                    <i class="fas fa-calendar-alt"></i>
                    <span>${result.totalDays} Days</span>
                </div>
                <div class="summary-item">
                    <i class="fas fa-cloud-sun"></i>
                    <span>Weather Included</span>
                </div>
            </div>
            <div class="itinerary-days" id="itineraryDays">
                ${result.itinerary.map(day => createDayCard(day)).join('')}
            </div>
            <div class="itinerary-actions">
                <button class="btn btn-primary" onclick="showMapView()">
                    <i class="fas fa-map"></i>
                    View on Map
                </button>
                <button class="btn btn-secondary" onclick="exportItinerary()">
                    <i class="fas fa-download"></i>
                    Export Itinerary
                </button>
            </div>
        </div>
    `;

    // Insert itinerary section after results
    const existingItinerary = document.querySelector('.itinerary-section');
    if (existingItinerary) {
        existingItinerary.remove();
    }

    resultsContainer.appendChild(itinerarySection);

    // Animate the appearance
    setTimeout(() => {
        itinerarySection.style.opacity = '1';
        itinerarySection.style.transform = 'translateY(0)';
    }, 100);
}

// Create day card for itinerary
function createDayCard(day) {
    const weatherIcon = getWeatherIcon(day.weather?.condition);
    const weatherTemp = day.weather ? `${day.weather.temp_min}°-${day.weather.temp_max}°C` : 'N/A';

    return `
        <div class="day-card" data-day="${day.day}">
            <div class="day-header">
                <div class="day-info">
                    <h4>Day ${day.day} - ${day.dayName}</h4>
                    <p class="day-date">${formatDate(day.date)}</p>
                </div>
                <div class="day-weather">
                    <i class="fas ${weatherIcon}"></i>
                    <span>${weatherTemp}</span>
                </div>
            </div>
            <div class="day-places">
                <div class="places-count">
                    <i class="fas fa-map-marker-alt"></i>
                    ${day.totalPlaces} places to visit
                </div>
                <div class="time-slots">
                    ${day.timeSlots.map(slot => createTimeSlot(slot)).join('')}
                </div>
            </div>
            ${day.weather?.description ? `
                <div class="weather-advice">
                    <i class="fas fa-info-circle"></i>
                    <span>${day.weather.description}</span>
                </div>
            ` : ''}
        </div>
    `;
}

// Create time slot element
function createTimeSlot(slot) {
    const isLunchBreak = slot.place === 'Lunch Break';
    const icon = isLunchBreak ? 'fas fa-utensils' : 'fas fa-map-marker-alt';

    return `
        <div class="time-slot ${isLunchBreak ? 'lunch-break' : ''}">
            <div class="time-info">
                <span class="time-range">${slot.startTime} - ${slot.endTime}</span>
                <span class="duration">(${slot.duration} min)</span>
            </div>
            <div class="place-info">
                <i class="${icon}"></i>
                <span class="place-name">${slot.place}</span>
            </div>
            ${slot.travelTimeToNext > 0 ? `
                <div class="travel-time">
                    <i class="fas fa-route"></i>
                    <span>${slot.travelTimeToNext} min travel</span>
                </div>
            ` : ''}
            ${slot.weatherAdvice ? `
                <div class="weather-advice-slot">
                    <i class="fas fa-cloud"></i>
                    <span>${slot.weatherAdvice}</span>
                </div>
            ` : ''}
        </div>
    `;
}

// State Selection Functions
async function loadStates() {
    try {
        const response = await fetch('/api/get-states');
        const data = await response.json();

        const stateSelect = document.getElementById('stateSelect');
        if (data.states && stateSelect) {
            data.states.forEach(state => {
                const option = document.createElement('option');
                option.value = state;
                option.textContent = state;
                stateSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading states:', error);
        showError('Failed to load states');
    }
}

async function handleStateChange() {
    const stateSelect = document.getElementById('stateSelect');
    const selectedState = stateSelect.value;

    if (!selectedState) {
        hideStateAttractions();
        hideGenerateButton();
        return;
    }

    currentState = selectedState;
    selectedAttractions = [];

    // Show loading
    showStateAttractionsLoading();

    try {
        const response = await fetch(`/api/get-places-by-state?state=${encodeURIComponent(selectedState)}`);
        const data = await response.json();

        if (data.places) {
            stateAttractions = data.places;
            displayStateAttractions(data.places);
            updateAttractionsStats();
            checkShowGenerateButton();
        } else {
            showError('No attractions found for this state');
        }
    } catch (error) {
        console.error('Error loading state attractions:', error);
        showError('Failed to load attractions for this state');
    }
}

function handleDurationChange() {
    const durationInput = document.getElementById('duration');
    currentDuration = parseInt(durationInput.value) || 3;
    checkShowGenerateButton();
}

function checkShowGenerateButton() {
    const generateButton = document.getElementById('generateTripPlan');
    const stateSelect = document.getElementById('stateSelect');
    const durationInput = document.getElementById('duration');

    if (generateButton && stateSelect && durationInput) {
        const hasState = stateSelect.value !== '';
        const hasDuration = durationInput.value !== '' && parseInt(durationInput.value) > 0;
        const hasAttractions = selectedAttractions.length > 0;

        if (hasState && hasDuration && hasAttractions) {
            generateButton.style.display = 'block';
            generateButton.textContent = `Generate ${currentDuration}-Day Travel Plan for ${selectedAttractions.length} Places`;
        } else {
            generateButton.style.display = 'none';
        }
    }
}

function hideGenerateButton() {
    const generateButton = document.getElementById('generateTripPlan');
    if (generateButton) {
        generateButton.style.display = 'none';
    }
}

function handleGenerateTripPlan() {
    if (!currentState || selectedAttractions.length === 0 || !currentDuration) {
        showError('Please select state, travel days, and at least one tourist place');
        return;
    }

    // Create simplified trip data
    const tripData = {
        state: currentState,
        selectedPlaces: selectedAttractions,
        duration: currentDuration,
        startDate: new Date().toISOString().split('T')[0] // Today's date
    };

    // Generate optimal travel plan
    generateOptimalTravelPlan(tripData);
}

// Generate Optimal Travel Plan
function generateOptimalTravelPlan(tripData) {
    showLoading('Creating your optimal travel plan...');

    // First optimize the route
    fetch('/api/optimize-route', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            places: tripData.selectedPlaces,
            city: tripData.state
        })
    })
    .then(response => response.json())
    .then(routeResult => {
        if (routeResult.success) {
            // Generate intelligent day-by-day plan
            const optimizedPlan = createIntelligentDayPlan(
                routeResult.optimizedRoute,
                tripData.duration,
                tripData.state
            );

            // Display the optimal travel plan
            displayOptimalTravelPlan(optimizedPlan, tripData);
            showSuccess(`Optimal ${tripData.duration}-day travel plan created!`);
        } else {
            showError('Failed to optimize route');
        }
    })
    .catch(error => {
        console.error('Error generating travel plan:', error);
        showError('Failed to generate travel plan');
    })
    .finally(() => {
        hideLoading();
    });
}

function createIntelligentDayPlan(optimizedPlaces, totalDays, state) {
    const plan = {
        state: state,
        totalDays: totalDays,
        totalPlaces: optimizedPlaces.length,
        dailyPlans: []
    };

    // Calculate optimal distribution of places across days
    const placesPerDay = Math.ceil(optimizedPlaces.length / totalDays);
    const maxPlacesPerDay = Math.min(4, placesPerDay); // Maximum 4 places per day for comfort

    let currentPlaceIndex = 0;

    for (let day = 1; day <= totalDays; day++) {
        const dayPlan = {
            day: day,
            date: getDateForDay(day),
            places: [],
            estimatedTravelTime: 0,
            recommendedStartTime: '09:00',
            recommendedEndTime: '18:00'
        };

        // Determine how many places for this day
        let placesForToday = maxPlacesPerDay;

        // Adjust for last day to include remaining places
        if (day === totalDays) {
            placesForToday = optimizedPlaces.length - currentPlaceIndex;
        }
        // Adjust if we have fewer places remaining
        else if (currentPlaceIndex + placesForToday > optimizedPlaces.length) {
            placesForToday = optimizedPlaces.length - currentPlaceIndex;
        }

        // Add places to this day
        for (let i = 0; i < placesForToday && currentPlaceIndex < optimizedPlaces.length; i++) {
            const place = optimizedPlaces[currentPlaceIndex];
            const timeSlot = calculateTimeSlot(i, placesForToday);

            dayPlan.places.push({
                name: place,
                order: i + 1,
                startTime: timeSlot.start,
                endTime: timeSlot.end,
                duration: timeSlot.duration,
                type: getPlaceType(place)
            });

            currentPlaceIndex++;
        }

        // Calculate travel time and adjust end time
        dayPlan.estimatedTravelTime = calculateDayTravelTime(dayPlan.places.length);
        dayPlan.recommendedEndTime = calculateEndTime(dayPlan.places, dayPlan.estimatedTravelTime);

        plan.dailyPlans.push(dayPlan);
    }

    return plan;
}

function getDateForDay(dayNumber) {
    const today = new Date();
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + dayNumber - 1);
    return targetDate.toISOString().split('T')[0];
}

function calculateTimeSlot(placeIndex, totalPlaces) {
    const startHour = 9; // Start at 9 AM
    const endHour = 18; // End by 6 PM
    const availableHours = endHour - startHour;
    const timePerPlace = availableHours / totalPlaces;

    const startTime = startHour + (placeIndex * timePerPlace);
    const endTime = startTime + timePerPlace - 0.5; // 30 min buffer for travel

    return {
        start: formatTime(startTime),
        end: formatTime(endTime),
        duration: Math.round((endTime - startTime) * 60) // in minutes
    };
}

function formatTime(hour) {
    const h = Math.floor(hour);
    const m = Math.round((hour - h) * 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

function getPlaceType(placeName) {
    const name = placeName.toLowerCase();
    if (name.includes('temple') || name.includes('church') || name.includes('mosque')) {
        return 'religious';
    } else if (name.includes('fort') || name.includes('palace') || name.includes('museum')) {
        return 'historical';
    } else if (name.includes('beach') || name.includes('lake') || name.includes('hill')) {
        return 'natural';
    } else if (name.includes('market') || name.includes('bazaar')) {
        return 'shopping';
    }
    return 'attraction';
}

function calculateDayTravelTime(placesCount) {
    // Estimate 30 minutes travel time between places
    return Math.max(0, (placesCount - 1) * 30);
}

function calculateEndTime(places, travelTime) {
    if (places.length === 0) return '18:00';

    const lastPlace = places[places.length - 1];
    const lastEndTime = lastPlace.endTime;
    const [hours, minutes] = lastEndTime.split(':').map(Number);

    // Add travel time buffer
    const totalMinutes = hours * 60 + minutes + 30; // 30 min buffer
    const endHours = Math.floor(totalMinutes / 60);
    const endMins = totalMinutes % 60;

    return `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;
}

// Display Optimal Travel Plan
function displayOptimalTravelPlan(plan, tripData) {
    // Hide attractions section
    const attractionsSection = document.getElementById('stateAttractionsSection');
    if (attractionsSection) {
        attractionsSection.style.display = 'none';
    }

    // Create or get results section
    let resultsSection = document.getElementById('optimalTravelResults');
    if (!resultsSection) {
        resultsSection = document.createElement('div');
        resultsSection.id = 'optimalTravelResults';
        resultsSection.className = 'optimal-travel-results';

        // Insert after attractions section
        attractionsSection.parentNode.insertBefore(resultsSection, attractionsSection.nextSibling);
    }

    resultsSection.innerHTML = `
        <div class="travel-plan-header">
            <h2><i class="fas fa-route"></i> Your Optimal ${plan.totalDays}-Day Travel Plan</h2>
            <p>Best way to visit ${plan.totalPlaces} places in ${plan.state}</p>
            <div class="plan-stats">
                <div class="stat">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${plan.totalPlaces} Places</span>
                </div>
                <div class="stat">
                    <i class="fas fa-calendar-alt"></i>
                    <span>${plan.totalDays} Days</span>
                </div>
                <div class="stat">
                    <i class="fas fa-route"></i>
                    <span>Optimized Route</span>
                </div>
                <div class="stat">
                    <i class="fas fa-clock"></i>
                    <span>Time Efficient</span>
                </div>
            </div>
        </div>

        <div class="daily-plans-container">
            ${plan.dailyPlans.map(dayPlan => createDayPlanCard(dayPlan)).join('')}
        </div>

        <div class="travel-plan-actions">
            <button class="btn btn-primary" onclick="showTravelPlanMap()">
                <i class="fas fa-map"></i>
                View Route on Map
            </button>
            <button class="btn btn-secondary" onclick="exportTravelPlan()">
                <i class="fas fa-download"></i>
                Export Travel Plan
            </button>
            <button class="btn btn-info" onclick="shareTravelPlan()">
                <i class="fas fa-share-alt"></i>
                Share Plan
            </button>
        </div>
    `;

    resultsSection.style.display = 'block';

    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth' });

    // Animate day cards
    setTimeout(() => {
        const dayCards = resultsSection.querySelectorAll('.day-plan-card');
        dayCards.forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 200);
        });
    }, 100);
}

function createDayPlanCard(dayPlan) {
    const dayName = new Date(dayPlan.date).toLocaleDateString('en-US', { weekday: 'long' });
    const formattedDate = new Date(dayPlan.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
    });

    return `
        <div class="day-plan-card" style="opacity: 0; transform: translateY(20px); transition: all 0.6s ease;">
            <div class="day-plan-header">
                <div class="day-info">
                    <h3>Day ${dayPlan.day}</h3>
                    <p>${dayName}, ${formattedDate}</p>
                </div>
                <div class="day-summary">
                    <span class="places-count">${dayPlan.places.length} places</span>
                    <span class="time-range">${dayPlan.recommendedStartTime} - ${dayPlan.recommendedEndTime}</span>
                </div>
            </div>

            <div class="day-places-timeline">
                ${dayPlan.places.map((place, index) => createPlaceTimelineItem(place, index, dayPlan.places.length)).join('')}
            </div>

            <div class="day-plan-footer">
                <div class="travel-info">
                    <i class="fas fa-route"></i>
                    <span>Estimated travel time: ${dayPlan.estimatedTravelTime} minutes</span>
                </div>
                <div class="day-tips">
                    <i class="fas fa-lightbulb"></i>
                    <span>${getDayTips(dayPlan)}</span>
                </div>
            </div>
        </div>
    `;
}

function createPlaceTimelineItem(place, index, totalPlaces) {
    const typeIcon = getPlaceTypeIcon(place.type);
    const isLast = index === totalPlaces - 1;

    return `
        <div class="timeline-item">
            <div class="timeline-marker">
                <span class="place-number">${place.order}</span>
            </div>
            <div class="timeline-content">
                <div class="place-header">
                    <h4 class="place-name">
                        <i class="fas ${typeIcon}"></i>
                        ${place.name}
                    </h4>
                    <span class="place-time">${place.startTime} - ${place.endTime}</span>
                </div>
                <div class="place-details">
                    <span class="duration">
                        <i class="fas fa-clock"></i>
                        ${Math.round(place.duration / 60)}h ${place.duration % 60}m
                    </span>
                    <span class="place-type">${place.type}</span>
                </div>
            </div>
            ${!isLast ? '<div class="timeline-connector"></div>' : ''}
        </div>
    `;
}

function getPlaceTypeIcon(type) {
    const icons = {
        'religious': 'fa-pray',
        'historical': 'fa-landmark',
        'natural': 'fa-tree',
        'shopping': 'fa-shopping-bag',
        'attraction': 'fa-star'
    };
    return icons[type] || 'fa-map-marker-alt';
}

function getDayTips(dayPlan) {
    const tips = [
        'Start early to avoid crowds',
        'Carry water and snacks',
        'Check opening hours before visiting',
        'Book tickets online if possible',
        'Keep some buffer time for unexpected delays'
    ];

    if (dayPlan.places.length > 3) {
        return 'Busy day ahead! ' + tips[0];
    } else if (dayPlan.places.length === 1) {
        return 'Relaxed day - ' + tips[2];
    } else {
        return tips[Math.floor(Math.random() * tips.length)];
    }
}

// Travel Plan Actions
function showTravelPlanMap() {
    if (selectedAttractions.length === 0) {
        showError('No places to show on map');
        return;
    }

    // Use existing map functionality
    showCompleteMap();
}

function exportTravelPlan() {
    const planHeader = document.querySelector('.travel-plan-header h2');
    const dayCards = document.querySelectorAll('.day-plan-card');

    if (!planHeader || dayCards.length === 0) {
        showError('No travel plan to export');
        return;
    }

    let exportText = `${planHeader.textContent.toUpperCase()}\n`;
    exportText += '='.repeat(50) + '\n\n';

    exportText += `State: ${currentState}\n`;
    exportText += `Total Days: ${currentDuration}\n`;
    exportText += `Places to Visit: ${selectedAttractions.length}\n\n`;

    dayCards.forEach(card => {
        const dayHeader = card.querySelector('.day-info h3').textContent;
        const dayDate = card.querySelector('.day-info p').textContent;
        const timelineItems = card.querySelectorAll('.timeline-item');

        exportText += `${dayHeader} - ${dayDate}\n`;
        exportText += '-'.repeat(30) + '\n';

        timelineItems.forEach(item => {
            const placeName = item.querySelector('.place-name').textContent.trim();
            const placeTime = item.querySelector('.place-time').textContent;
            const duration = item.querySelector('.duration').textContent.trim();

            exportText += `${placeTime} - ${placeName} (${duration})\n`;
        });

        exportText += '\n';
    });

    exportText += `Generated on: ${new Date().toLocaleDateString()}\n`;
    exportText += `Smart Yatra Planner - Optimal Travel Planning`;

    // Download as text file
    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentState.replace(/\s+/g, '_')}_${currentDuration}day_travel_plan.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    showSuccess('Travel plan exported successfully!');
}

function shareTravelPlan() {
    const shareData = {
        title: `My ${currentDuration}-Day ${currentState} Travel Plan`,
        text: `Check out my optimized travel plan for ${currentState}! Visiting ${selectedAttractions.length} amazing places in ${currentDuration} days.`,
        url: window.location.href
    };

    if (navigator.share) {
        navigator.share(shareData)
            .then(() => showSuccess('Travel plan shared successfully!'))
            .catch(err => console.log('Error sharing:', err));
    } else {
        // Fallback: copy to clipboard
        const shareText = `${shareData.title}\n${shareData.text}\n${shareData.url}`;
        navigator.clipboard.writeText(shareText)
            .then(() => showSuccess('Travel plan details copied to clipboard!'))
            .catch(() => showError('Unable to share travel plan'));
    }
}

function showStateAttractionsLoading() {
    const section = document.getElementById('stateAttractionsSection');
    const grid = document.getElementById('attractionsGrid');
    const title = document.getElementById('stateAttractionsTitle');
    const subtitle = document.getElementById('stateAttractionsSubtitle');

    title.textContent = `Loading ${currentState} Attractions...`;
    subtitle.textContent = 'Please wait while we fetch tourist places';

    grid.innerHTML = `
        <div class="loading-attractions">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Loading attractions...</p>
        </div>
    `;

    section.style.display = 'block';
}

function displayStateAttractions(attractions) {
    const section = document.getElementById('stateAttractionsSection');
    const grid = document.getElementById('attractionsGrid');
    const title = document.getElementById('stateAttractionsTitle');
    const subtitle = document.getElementById('stateAttractionsSubtitle');
    const stats = document.getElementById('attractionsStats');
    const actions = document.getElementById('attractionsActions');

    title.textContent = `${currentState} Tourist Attractions`;
    subtitle.textContent = `${attractions.length} amazing places to visit`;

    grid.innerHTML = attractions.map((attraction, index) => createAttractionCard(attraction, index)).join('');

    section.style.display = 'block';
    stats.style.display = 'flex';
    actions.style.display = 'flex';

    // Animate cards
    setTimeout(() => {
        const cards = grid.querySelectorAll('.attraction-card');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }, 100);
}

function createAttractionCard(attraction, index) {
    const hasImage = attraction.image && attraction.image.trim() !== '';
    const imageUrl = hasImage ? attraction.image : 'https://via.placeholder.com/300x200?text=No+Image';

    return `
        <div class="attraction-card" data-attraction="${attraction.name}" style="opacity: 0; transform: translateY(20px); transition: all 0.6s ease;">
            <div class="attraction-image">
                <img src="${imageUrl}" alt="${attraction.name}" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
                <div class="attraction-overlay">
                    <button class="view-image-btn" onclick="viewAttractionImage('${attraction.name.replace(/'/g, "\\'")}', '${imageUrl}')">
                        <i class="fas fa-eye"></i>
                        View Image
                    </button>
                </div>
            </div>
            <div class="attraction-content">
                <h4 class="attraction-name">${attraction.name}</h4>
                <p class="attraction-city">
                    <i class="fas fa-map-marker-alt"></i>
                    ${attraction.city}
                </p>
                <p class="attraction-description">${attraction.description || 'Beautiful tourist destination'}</p>
                <div class="attraction-actions">
                    <button class="select-attraction-btn ${selectedAttractions.includes(attraction.name) ? 'selected' : ''}"
                            onclick="toggleAttractionSelection('${attraction.name.replace(/'/g, "\\'")}')">
                        <i class="fas ${selectedAttractions.includes(attraction.name) ? 'fa-check-circle' : 'fa-plus-circle'}"></i>
                        ${selectedAttractions.includes(attraction.name) ? 'Selected' : 'Select'}
                    </button>
                </div>
            </div>
        </div>
    `;
}

function toggleAttractionSelection(attractionName) {
    const index = selectedAttractions.indexOf(attractionName);
    const card = document.querySelector(`[data-attraction="${attractionName}"]`);
    const button = card.querySelector('.select-attraction-btn');
    const icon = button.querySelector('i');

    if (index > -1) {
        // Remove from selection
        selectedAttractions.splice(index, 1);
        card.classList.remove('selected');
        button.classList.remove('selected');
        icon.className = 'fas fa-plus-circle';
        button.innerHTML = '<i class="fas fa-plus-circle"></i> Select';
    } else {
        // Add to selection
        selectedAttractions.push(attractionName);
        card.classList.add('selected');
        button.classList.add('selected');
        icon.className = 'fas fa-check-circle';
        button.innerHTML = '<i class="fas fa-check-circle"></i> Selected';
    }

    updateAttractionsStats();
    checkShowGenerateButton();

    // Show/hide actions based on selection
    const actions = document.getElementById('attractionsActions');
    if (selectedAttractions.length > 0) {
        actions.style.display = 'flex';
    } else {
        actions.style.display = 'none';
    }
}

function updateAttractionsStats() {
    document.getElementById('totalAttractions').textContent = stateAttractions.length;
    document.getElementById('selectedAttractions').textContent = selectedAttractions.length;

    // Calculate approximate route distance (simplified)
    if (selectedAttractions.length > 1) {
        const estimatedDistance = selectedAttractions.length * 25; // Rough estimate
        document.getElementById('routeDistance').textContent = `~${estimatedDistance} km`;
    } else {
        document.getElementById('routeDistance').textContent = '0 km';
    }
}

function hideStateAttractions() {
    const section = document.getElementById('stateAttractionsSection');
    section.style.display = 'none';
    selectedAttractions = [];
    stateAttractions = [];
}

function viewAttractionImage(attractionName, imageUrl) {
    // Create or get image modal
    let modal = document.getElementById('attractionImageModal');
    if (!modal) {
        modal = createAttractionImageModal();
    }

    const modalImage = modal.querySelector('.modal-image');
    const modalTitle = modal.querySelector('.modal-title');

    modalImage.src = imageUrl;
    modalTitle.textContent = attractionName;

    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function createAttractionImageModal() {
    const modal = document.createElement('div');
    modal.id = 'attractionImageModal';
    modal.className = 'image-modal';
    modal.innerHTML = `
        <div class="image-modal-content">
            <div class="image-modal-header">
                <h3 class="modal-title">Attraction Image</h3>
                <button class="close-modal-btn" onclick="closeAttractionImageModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="image-modal-body">
                <img class="modal-image" src="" alt="Attraction Image">
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Close modal when clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeAttractionImageModal();
        }
    });

    return modal;
}

function closeAttractionImageModal() {
    const modal = document.getElementById('attractionImageModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

function proceedToCalculation() {
    if (selectedAttractions.length === 0) {
        showError('Please select at least one attraction');
        return;
    }

    // Set selected places for the trip calculation
    selectedPlaces = [...selectedAttractions];

    // Hide attractions section and show form completion message
    const attractionsSection = document.getElementById('stateAttractionsSection');
    const resultsSection = document.getElementById('resultsSection');

    // Create a summary before calculation
    showSelectionSummary();

    // Scroll to form for final details
    document.querySelector('.plan-form').scrollIntoView({ behavior: 'smooth' });

    showSuccess(`${selectedAttractions.length} attractions selected! Please complete the form and calculate your trip.`);
}

function showSelectionSummary() {
    // Add a summary section before results
    let summarySection = document.getElementById('selectionSummary');
    if (!summarySection) {
        summarySection = document.createElement('div');
        summarySection.id = 'selectionSummary';
        summarySection.className = 'selection-summary';

        const attractionsSection = document.getElementById('stateAttractionsSection');
        attractionsSection.parentNode.insertBefore(summarySection, attractionsSection.nextSibling);
    }

    summarySection.innerHTML = `
        <div class="summary-card">
            <h3><i class="fas fa-check-circle"></i> Your Selection</h3>
            <div class="summary-content">
                <div class="summary-item">
                    <strong>State:</strong> ${currentState}
                </div>
                <div class="summary-item">
                    <strong>Selected Attractions:</strong> ${selectedAttractions.length}
                </div>
                <div class="summary-places">
                    ${selectedAttractions.map((place, index) => `
                        <span class="summary-place">${index + 1}. ${place}</span>
                    `).join('')}
                </div>
            </div>
        </div>
    `;

    summarySection.style.display = 'block';
}

// State-based route preview - Redirect to Google Maps
function showRoutePreview() {
    if (selectedAttractions.length < 1) {
        showError('Please select at least 1 attraction to view on map');
        return;
    }

    // Show loading message
    showLoading('Opening Google Maps...');

    // Create Google Maps URL with all selected tourist places
    const googleMapsUrl = createGoogleMapsUrl(selectedAttractions, currentState);

    // Open Google Maps in a new tab
    window.open(googleMapsUrl, '_blank');

    // Hide loading after a short delay
    setTimeout(() => {
        hideLoading();
        showSuccess(`Opened Google Maps with ${selectedAttractions.length} tourist places in ${currentState}`);
    }, 1000);
}

// Function to create Google Maps URL with multiple destinations
function createGoogleMapsUrl(attractions, state) {
    if (attractions.length === 1) {
        // For single attraction, show search results for tourist places in that area
        const searchQuery = encodeURIComponent(`tourist places near ${attractions[0]}, ${state}, India`);
        return `https://www.google.com/maps/search/${searchQuery}`;
    } else if (attractions.length <= 10) {
        // For multiple attractions (up to 10), create a route
        const baseUrl = 'https://www.google.com/maps/dir/';

        // Create waypoints for all attractions
        const waypoints = attractions.map(attraction => {
            // Encode the attraction name with state for better search results
            return encodeURIComponent(`${attraction}, ${state}, India`);
        });

        // Join all waypoints with '/' for Google Maps directions
        const waypointsString = waypoints.join('/');

        // Create the complete URL
        const completeUrl = `${baseUrl}${waypointsString}`;

        console.log('Generated Google Maps URL:', completeUrl);
        return completeUrl;
    } else {
        // For more than 10 attractions, show a search for tourist places in the state
        const searchQuery = encodeURIComponent(`tourist places in ${state}, India`);
        return `https://www.google.com/maps/search/${searchQuery}`;
    }
}

// Function to show all tourist places in the selected state/city
function showAllTouristPlaces() {
    if (!currentState) {
        showError('Please select a state first');
        return;
    }

    // Show loading message
    showLoading('Opening Google Maps to discover more places...');

    // Create search URL for all tourist places in the state
    const searchQuery = encodeURIComponent(`tourist attractions in ${currentState}, India`);
    const googleMapsUrl = `https://www.google.com/maps/search/${searchQuery}`;

    // Open Google Maps in a new tab
    window.open(googleMapsUrl, '_blank');

    // Hide loading after a short delay
    setTimeout(() => {
        hideLoading();
        showSuccess(`Opened Google Maps to discover tourist places in ${currentState}`);
    }, 1000);
}



function displayStateRoutePreview(routeData) {
    // Create or update route preview section
    let previewSection = document.getElementById('stateRoutePreview');
    if (!previewSection) {
        previewSection = document.createElement('div');
        previewSection.id = 'stateRoutePreview';
        previewSection.className = 'state-route-preview';

        const attractionsSection = document.getElementById('stateAttractionsSection');
        attractionsSection.appendChild(previewSection);
    }

    previewSection.innerHTML = `
        <div class="route-preview-card">
            <h4><i class="fas fa-route"></i> Optimized Route Preview</h4>
            <p>Best order to visit ${routeData.totalPlaces} attractions</p>
            <div class="route-steps">
                ${routeData.optimizedRoute.map((place, index) => `
                    <div class="route-step">
                        <div class="step-number">${index + 1}</div>
                        <div class="step-content">
                            <h5>${place}</h5>
                            ${index < routeData.optimizedRoute.length - 1 ?
                                '<div class="step-arrow"><i class="fas fa-arrow-down"></i></div>' :
                                '<div class="step-finish"><i class="fas fa-flag-checkered"></i></div>'
                            }
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="route-actions">
                <button class="btn btn-secondary" onclick="hideStateRoutePreview()">
                    <i class="fas fa-eye-slash"></i>
                    Hide Preview
                </button>
                <button class="btn btn-primary" onclick="showStateRouteMap()">
                    <i class="fas fa-map"></i>
                    View on Map
                </button>
            </div>
        </div>
    `;

    previewSection.style.display = 'block';

    // Scroll to preview
    previewSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function hideStateRoutePreview() {
    const previewSection = document.getElementById('stateRoutePreview');
    if (previewSection) {
        previewSection.style.display = 'none';
    }
}

function showStateRouteMap() {
    if (selectedAttractions.length < 2) {
        showError('Please select at least 2 attractions to show on map');
        return;
    }

    // Create or show map modal
    let mapModal = document.getElementById('mapModal');
    if (!mapModal) {
        mapModal = createMapModal();
    }

    // Show the modal
    mapModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    // Initialize map after modal is shown
    setTimeout(() => {
        if (window.showOptimizedRoute) {
            window.showOptimizedRoute(selectedAttractions, currentState);
        } else {
            console.error('Map functionality not loaded');
            showError('Map functionality is not available');
        }
    }, 500);
}

// Complete Results Display
function displayCompleteResults(itineraryResult, tripData) {
    // Hide attractions section
    const attractionsSection = document.getElementById('stateAttractionsSection');
    if (attractionsSection) {
        attractionsSection.style.display = 'none';
    }

    // Show results section
    const resultsSection = document.getElementById('resultsSection');
    resultsSection.style.display = 'block';

    // Create comprehensive results layout
    createCompleteResultsLayout(itineraryResult, tripData);

    // Load weather forecast
    loadWeatherForecast(tripData.state || tripData.destination, tripData.duration);

    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

function createCompleteResultsLayout(itineraryResult, tripData) {
    const resultsSection = document.getElementById('resultsSection');

    // Clear existing content and create new layout
    resultsSection.innerHTML = `
        <div class="complete-results-container">
            <!-- Trip Overview -->
            <div class="trip-overview-card">
                <h2><i class="fas fa-map-marked-alt"></i> Your ${tripData.state} Trip Plan</h2>
                <div class="trip-overview-stats">
                    <div class="overview-stat">
                        <i class="fas fa-map-marker-alt"></i>
                        <span class="stat-number">${itineraryResult.optimizedRoute.length}</span>
                        <span class="stat-label">Attractions</span>
                    </div>
                    <div class="overview-stat">
                        <i class="fas fa-calendar-alt"></i>
                        <span class="stat-number">${itineraryResult.totalDays}</span>
                        <span class="stat-label">Days</span>
                    </div>
                    <div class="overview-stat">
                        <i class="fas fa-users"></i>
                        <span class="stat-number">${tripData.members}</span>
                        <span class="stat-label">Travelers</span>
                    </div>
                    <div class="overview-stat">
                        <i class="fas fa-route"></i>
                        <span class="stat-number">Optimized</span>
                        <span class="stat-label">Route</span>
                    </div>
                </div>
            </div>

            <!-- Main Results Grid -->
            <div class="main-results-grid">
                <!-- Cost Breakdown -->
                <div class="result-card cost-card">
                    <h3 class="result-title">
                        <i class="fas fa-rupee-sign"></i>
                        Trip Cost Breakdown
                    </h3>
                    <div class="result-grid" id="costBreakdown">
                        <!-- Cost breakdown will be populated here -->
                    </div>
                </div>

                <!-- Itinerary -->
                <div class="result-card itinerary-card">
                    <h3 class="result-title">
                        <i class="fas fa-route"></i>
                        Day-by-Day Itinerary
                    </h3>
                    <div class="itinerary-container" id="itineraryContainer">
                        ${itineraryResult.itinerary.map(day => createDayCard(day)).join('')}
                    </div>
                </div>
            </div>

            <!-- Action Buttons -->
            <div class="results-actions">
                <button class="btn btn-primary action-btn" onclick="showCompleteMap()">
                    <i class="fas fa-map"></i>
                    View Complete Route on Map
                </button>
                <button class="btn btn-secondary action-btn" onclick="exportCompleteItinerary()">
                    <i class="fas fa-download"></i>
                    Export Complete Plan
                </button>
                <button class="btn btn-info action-btn" onclick="shareTrip()">
                    <i class="fas fa-share-alt"></i>
                    Share Trip Plan
                </button>
            </div>

            <!-- Weather Section (will be populated) -->
            <div class="weather-results-section" id="weatherResultsSection">
                <!-- Weather will be loaded here -->
            </div>
        </div>
    `;
}

function showCompleteMap() {
    if (selectedAttractions.length === 0) {
        showError('No attractions selected to show on map');
        return;
    }

    // Create or show map modal
    let mapModal = document.getElementById('mapModal');
    if (!mapModal) {
        mapModal = createMapModal();
    }

    // Show the modal
    mapModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    // Initialize map after modal is shown
    setTimeout(() => {
        try {
            if (window.initMap) {
                window.initMap();
            }
            if (window.showOptimizedRoute) {
                window.showOptimizedRoute(selectedAttractions, currentState);
            } else {
                console.error('Map functionality not loaded');
                showError('Map functionality is not available');
            }
        } catch (e) {
            console.error('Error initializing map:', e);
            showError('Unable to initialize map');
        }
    }, 500);

    // Show current weather for the first selected attraction in header (if available)
    try {
        const firstAttraction = selectedAttractions && selectedAttractions[0];
        if (firstAttraction && currentState) {
            // Attempt to geocode and fetch weather
            fetch(`/api/geocode?place=${encodeURIComponent(firstAttraction)}&city=${encodeURIComponent(currentState)}`)
                .then(r => r.ok ? r.json() : null)
                .then(coords => {
                    if (coords && coords.lat && coords.lng) {
                        return fetchWeather(coords.lat, coords.lng).then(w => ({ w }));
                    }
                })
                .then(res => {
                    if (!res || !res.w) return;
                    const header = document.querySelector('.map-modal-header h3');
                    if (header) {
                        const t = Math.round(res.w.main.temp);
                        const cond = res.w.weather && res.w.weather[0] ? res.w.weather[0].main : '';
                        header.innerHTML = `<i class="fas fa-map"></i> Route Map — ${firstAttraction} <span style="font-weight:400; font-size:0.9rem; margin-left:8px; color:#fff; opacity:.9">(${t}°C ${cond})</span>`;
                    }
                })
                .catch(() => {});
        }
    } catch (_) {}
}

function exportCompleteItinerary() {
    const tripData = {
        state: currentState,
        attractions: selectedAttractions,
        duration: currentDuration,
        members: currentMembers
    };

    // Create comprehensive export
    let exportText = `COMPLETE TRIP PLAN - ${currentState.toUpperCase()}\n`;
    exportText += '='.repeat(50) + '\n\n';

    exportText += `Trip Overview:\n`;
    exportText += `- State: ${currentState}\n`;
    exportText += `- Duration: ${currentDuration} days\n`;
    exportText += `- Travelers: ${currentMembers}\n`;
    exportText += `- Attractions: ${selectedAttractions.length}\n\n`;

    exportText += `Selected Attractions:\n`;
    selectedAttractions.forEach((attraction, index) => {
        exportText += `${index + 1}. ${attraction}\n`;
    });
    exportText += '\n';

    // Add itinerary if available
    const dayCards = document.querySelectorAll('.day-card');
    if (dayCards.length > 0) {
        exportText += `DETAILED ITINERARY:\n`;
        exportText += '='.repeat(30) + '\n\n';

        dayCards.forEach(card => {
            const dayHeader = card.querySelector('.day-info h4')?.textContent || '';
            const dayDate = card.querySelector('.day-date')?.textContent || '';
            const timeSlots = card.querySelectorAll('.time-slot');

            exportText += `${dayHeader} - ${dayDate}\n`;
            exportText += '-'.repeat(25) + '\n';

            timeSlots.forEach(slot => {
                const timeRange = slot.querySelector('.time-range')?.textContent || '';
                const placeName = slot.querySelector('.place-name')?.textContent || '';
                exportText += `${timeRange} - ${placeName}\n`;
            });

            exportText += '\n';
        });
    }

    // Add weather information if available
    const weatherCards = document.querySelectorAll('.weather-day');
    if (weatherCards.length > 0) {
        exportText += `WEATHER FORECAST:\n`;
        exportText += '='.repeat(30) + '\n\n';

        weatherCards.forEach(card => {
            const day = card.querySelector('h4')?.textContent || '';
            const date = card.querySelector('.weather-date')?.textContent || '';
            const tempMax = card.querySelector('.temp-max')?.textContent || '';
            const tempMin = card.querySelector('.temp-min')?.textContent || '';
            const condition = card.querySelector('.weather-condition p')?.textContent || '';

            exportText += `${day} (${date}): ${tempMin}-${tempMax}, ${condition}\n`;
        });
        exportText += '\n';
    }

    exportText += `Generated on: ${new Date().toLocaleDateString()}\n`;
    exportText += `Smart Yatra Planner - Your Ultimate Travel Companion`;

    // Download as text file
    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentState.replace(/\s+/g, '_')}_trip_plan.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    showSuccess('Complete trip plan exported successfully!');
}

function shareTrip() {
    const shareData = {
        title: `My ${currentState} Trip Plan`,
        text: `Check out my ${currentDuration}-day trip to ${currentState} visiting ${selectedAttractions.length} amazing attractions!`,
        url: window.location.href
    };

    if (navigator.share) {
        navigator.share(shareData)
            .then(() => showSuccess('Trip plan shared successfully!'))
            .catch(err => console.log('Error sharing:', err));
    } else {
        // Fallback: copy to clipboard
        const shareText = `${shareData.title}\n${shareData.text}\n${shareData.url}`;
        navigator.clipboard.writeText(shareText)
            .then(() => showSuccess('Trip details copied to clipboard!'))
            .catch(() => showError('Unable to share trip plan'));
    }
}

// Enhanced weather display for results
function loadWeatherForecast(city, days = 5) {
    const weatherSection = document.getElementById('weatherResultsSection');

    if (!city) {
        weatherSection.style.display = 'none';
        return;
    }

    // Show loading state
    weatherSection.innerHTML = `
        <div class="weather-results-card">
            <h3><i class="fas fa-cloud-sun"></i> Weather Forecast</h3>
            <div class="weather-loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading weather forecast for your trip...</p>
            </div>
        </div>
    `;
    weatherSection.style.display = 'block';

    fetch(`/api/get-weather-forecast?city=${encodeURIComponent(city)}&days=${days}`)
        .then(response => response.json())
        .then(data => {
            if (data.forecasts) {
                displayWeatherResults(data, weatherSection);
            } else {
                weatherSection.innerHTML = `
                    <div class="weather-results-card">
                        <h3><i class="fas fa-cloud-sun"></i> Weather Forecast</h3>
                        <div class="weather-error">
                            <i class="fas fa-exclamation-triangle"></i>
                            <p>Weather forecast not available for this location</p>
                        </div>
                    </div>
                `;
            }
        })
        .catch(error => {
            console.error('Error loading weather forecast:', error);
            weatherSection.innerHTML = `
                <div class="weather-results-card">
                    <h3><i class="fas fa-cloud-sun"></i> Weather Forecast</h3>
                    <div class="weather-error">
                        <i class="fas fa-exclamation-triangle"></i>
                        <p>Failed to load weather forecast</p>
                    </div>
                </div>
            `;
        });
}

function displayWeatherResults(weatherData, container) {
    container.innerHTML = `
        <div class="weather-results-card">
            <h3><i class="fas fa-cloud-sun"></i> Weather Forecast for ${weatherData.city}</h3>
            <p class="weather-subtitle">Plan your activities based on weather conditions</p>
            <div class="weather-forecast-grid">
                ${weatherData.forecasts.map(forecast => createWeatherCard(forecast)).join('')}
            </div>
        </div>
    `;
}

// Helper functions
function getWeatherIcon(condition) {
    const icons = {
        'Clear': 'fa-sun',
        'Clouds': 'fa-cloud',
        'Rain': 'fa-cloud-rain',
        'Thunderstorm': 'fa-bolt',
        'Snow': 'fa-snowflake',
        'Mist': 'fa-smog',
        'Fog': 'fa-smog'
    };
    return icons[condition] || 'fa-cloud';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

// Loading states
function showLoading(message = 'Loading...') {
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loadingOverlay';
    loadingDiv.className = 'loading-overlay';
    loadingDiv.innerHTML = `
        <div class="loading-content">
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
            </div>
            <p>${message}</p>
        </div>
    `;
    document.body.appendChild(loadingDiv);
}

function hideLoading() {
    const loadingDiv = document.getElementById('loadingOverlay');
    if (loadingDiv) {
        loadingDiv.remove();
    }
}

// Map view functionality
function showMapView() {
    const destinationInput = document.getElementById('destinationInput');
    const destination = destinationInput ? destinationInput.value : '';

    if (!selectedPlaces || selectedPlaces.length === 0) {
        showError('No places selected to show on map');
        return;
    }

    // Create or show map modal
    let mapModal = document.getElementById('mapModal');
    if (!mapModal) {
        mapModal = createMapModal();
    }

    // Show the modal
    mapModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    // Initialize Google Map (in case API has loaded)
    setTimeout(() => {
        try {
            if (window.initMap) {
                window.initMap();
            }
            if (window.showOptimizedRoute) {
                window.showOptimizedRoute(selectedPlaces, destination);
            } else {
                console.error('Map functionality not loaded');
                showError('Map functionality is not available');
            }
        } catch (e) {
            console.error('Error initializing map:', e);
            showError('Unable to initialize map');
        }
    }, 500);

    // Show current weather for the first selected place in header (if available)
    try {
        const firstPlace = selectedPlaces && selectedPlaces[0];
        if (firstPlace && destination) {
            // Attempt to geocode and fetch weather (server fallback exists too)
            fetch(`/api/geocode?place=${encodeURIComponent(firstPlace)}&city=${encodeURIComponent(destination)}`)
                .then(r => r.ok ? r.json() : null)
                .then(coords => {
                    if (coords && coords.lat && coords.lng) {
                        return fetchWeather(coords.lat, coords.lng).then(w => ({ w }));
                    }
                })
                .then(res => {
                    if (!res || !res.w) return;
                    const header = document.querySelector('.map-modal-header h3');
                    if (header) {
                        const t = Math.round(res.w.main.temp);
                        const cond = res.w.weather && res.w.weather[0] ? res.w.weather[0].main : '';
                        header.innerHTML = `<i class="fas fa-map"></i> Route Map — ${firstPlace} <span style="font-weight:400; font-size:0.9rem; margin-left:8px; color:#fff; opacity:.9">(${t}°C ${cond})</span>`;
                    }
                })
                .catch(() => {});
        }
    } catch (_) {}

}

// Create map modal
function createMapModal() {
    const modal = document.createElement('div');
    modal.id = 'mapModal';
    modal.className = 'map-modal';
    modal.innerHTML = `
        <div class="map-modal-content">
            <div class="map-modal-header">
                <h3><i class="fas fa-map"></i> Route Map</h3>
                <button class="close-map-btn" onclick="closeMapModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="map-container">
                <div id="map" style="width: 100%; height: 500px;"></div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Close modal when clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeMapModal();
        }
    });

    return modal;
}

// Close map modal
function closeMapModal() {
    const mapModal = document.getElementById('mapModal');
    if (mapModal) {
        mapModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// Export functionality
function exportItinerary() {
    const itinerary = document.querySelector('.itinerary-section');
    if (!itinerary) {
        showError('No itinerary to export');
        return;
    }

    // Create a simplified text version
    const dayCards = document.querySelectorAll('.day-card');
    let exportText = 'TRAVEL ITINERARY\n\n';

    dayCards.forEach(card => {
        const dayHeader = card.querySelector('.day-info h4').textContent;
        const dayDate = card.querySelector('.day-date').textContent;
        const timeSlots = card.querySelectorAll('.time-slot');

        exportText += `${dayHeader} - ${dayDate}\n`;
        exportText += '='.repeat(30) + '\n';

        timeSlots.forEach(slot => {
            const timeRange = slot.querySelector('.time-range').textContent;
            const placeName = slot.querySelector('.place-name').textContent;
            exportText += `${timeRange} - ${placeName}\n`;
        });

        exportText += '\n';
    });

    // Download as text file
    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'travel-itinerary.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    showSuccess('Itinerary exported successfully!');
}

// Enhanced place selection with route preview
function togglePlaceSelection(placeName) {
    const placeCard = document.querySelector(`[data-place="${placeName}"]`);
    const index = selectedPlaces.indexOf(placeName);

    if (index > -1) {
        // Remove from selection
        selectedPlaces.splice(index, 1);
        placeCard.classList.remove('selected');
    } else {
        // Add to selection
        selectedPlaces.push(placeName);
        placeCard.classList.add('selected');
    }

    // Update selection count display
    updateSelectionCount();

    // Show route preview if multiple places selected
    if (selectedPlaces.length > 1) {
        showDestinationRoutePreview();
    } else {
        hideRoutePreview();
    }
}

// Show route preview for destination input
function showDestinationRoutePreview() {
    const destinationInput = document.getElementById('destinationInput');
    const destination = destinationInput ? destinationInput.value : '';
    if (!destination) return;

    const previewContainer = document.getElementById('routePreview') || createRoutePreviewContainer();

    fetch('/api/optimize-route', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            places: selectedPlaces,
            city: destination
        })
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            displayRoutePreview(result, previewContainer);
        }
    })
    .catch(error => {
        console.error('Error getting route preview:', error);
    });
}

function createRoutePreviewContainer() {
    const container = document.createElement('div');
    container.id = 'routePreview';
    container.className = 'route-preview';

    const placesSection = document.getElementById('touristPlaces');
    placesSection.appendChild(container);

    return container;
}

function displayRoutePreview(result, container) {
    container.innerHTML = `
        <div class="route-preview-header">
            <h4><i class="fas fa-route"></i> Optimized Route Preview</h4>
            <p>${result.totalPlaces} places in optimal order</p>
        </div>
        <div class="route-list">
            ${result.optimizedRoute.map((place, index) => `
                <div class="route-item">
                    <span class="route-number">${index + 1}</span>
                    <span class="route-place">${place}</span>
                    ${index < result.optimizedRoute.length - 1 ? '<i class="fas fa-arrow-down"></i>' : ''}
                </div>
            `).join('')}
        </div>
    `;

    container.style.display = 'block';
}

function hideRoutePreview() {
    const previewContainer = document.getElementById('routePreview');
    if (previewContainer) {
        previewContainer.style.display = 'none';
    }
}

// Load weather forecast for multiple days
function loadWeatherForecast(city, days = 5) {
    const weatherSection = document.getElementById('weatherSection');
    const weatherCard = document.getElementById('weatherCard');

    if (!city) {
        weatherSection.style.display = 'none';
        return;
    }

    // Show loading state
    weatherCard.innerHTML = `
        <div class="weather-loading">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Loading weather forecast...</p>
        </div>
    `;
    weatherSection.style.display = 'block';

    fetch(`/api/get-weather-forecast?city=${encodeURIComponent(city)}&days=${days}`)
        .then(response => response.json())
        .then(data => {
            if (data.forecasts) {
                displayWeatherForecast(data);
            } else {
                weatherCard.innerHTML = `
                    <div class="weather-error">
                        <i class="fas fa-exclamation-triangle"></i>
                        <p>Weather forecast not available</p>
                    </div>
                `;
            }
        })
        .catch(error => {
            console.error('Error loading weather forecast:', error);
            weatherCard.innerHTML = `
                <div class="weather-error">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Failed to load weather forecast</p>
                </div>
            `;
        });
}

// Display weather forecast
function displayWeatherForecast(weatherData) {
    const weatherCard = document.getElementById('weatherCard');

    weatherCard.innerHTML = `
        <div class="weather-header">
            <h3>
                <i class="fas fa-cloud-sun"></i>
                ${weatherData.city}, ${weatherData.country}
            </h3>
            <p>Weather forecast for your trip</p>
        </div>
        <div class="weather-forecast">
            ${weatherData.forecasts.map(forecast => createWeatherCard(forecast)).join('')}
        </div>
    `;
}

// Create individual weather card
function createWeatherCard(forecast) {
    const weatherIcon = getWeatherIcon(forecast.condition);
    const date = new Date(forecast.date);
    const isToday = date.toDateString() === new Date().toDateString();

    return `
        <div class="weather-day ${isToday ? 'today' : ''}">
            <div class="weather-day-header">
                <h4>${isToday ? 'Today' : forecast.day}</h4>
                <p class="weather-date">${formatDate(forecast.date)}</p>
            </div>
            <div class="weather-icon">
                <i class="fas ${weatherIcon}"></i>
            </div>
            <div class="weather-temps">
                <span class="temp-max">${forecast.temp_max}°</span>
                <span class="temp-min">${forecast.temp_min}°</span>
            </div>
            <div class="weather-condition">
                <p>${forecast.description}</p>
            </div>
            <div class="weather-details">
                <div class="weather-detail">
                    <i class="fas fa-tint"></i>
                    <span>${forecast.humidity}%</span>
                </div>
                <div class="weather-detail">
                    <i class="fas fa-wind"></i>
                    <span>${forecast.wind_speed} m/s</span>
                </div>
            </div>
        </div>
    `;
}