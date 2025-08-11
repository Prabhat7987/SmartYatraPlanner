// Explore State Page JavaScript
(function() {
    // State data with tourist places
    const stateData = {
        'rajasthan': {
            name: 'Rajasthan',
            subtitle: 'Land of Kings with magnificent palaces and desert landscapes',
            heroImage: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
            capital: 'Jaipur',
            places: [
                {
                    name: 'Jaipur',
                    category: 'heritage',
                    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'The Pink City with magnificent palaces and forts',
                    coordinates: '26.9124,75.7873'
                },
                {
                    name: 'Udaipur',
                    category: 'heritage',
                    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'City of Lakes with stunning palaces',
                    coordinates: '24.5854,73.7125'
                },
                {
                    name: 'Jaisalmer',
                    category: 'heritage',
                    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Golden city in the Thar Desert',
                    coordinates: '26.9157,70.9083'
                },
                {
                    name: 'Jodhpur',
                    category: 'heritage',
                    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'The Blue City with Mehrangarh Fort',
                    coordinates: '26.2389,73.0243'
                },
                {
                    name: 'Pushkar',
                    category: 'spiritual',
                    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Holy city with sacred lake and temples',
                    coordinates: '26.4899,74.5511'
                },
                {
                    name: 'Mount Abu',
                    category: 'nature',
                    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Hill station with Dilwara Temples',
                    coordinates: '24.5925,72.7156'
                }
            ]
        },
        'kerala': {
            name: 'Kerala',
            subtitle: 'God\'s Own Country with backwaters and spice plantations',
            heroImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
            capital: 'Thiruvananthapuram',
            places: [
                {
                    name: 'Alleppey',
                    category: 'nature',
                    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Venice of the East with beautiful backwaters',
                    coordinates: '9.4981,76.3388'
                },
                {
                    name: 'Munnar',
                    category: 'nature',
                    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Hill station with tea plantations',
                    coordinates: '10.0889,77.0595'
                },
                {
                    name: 'Kochi',
                    category: 'heritage',
                    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Historic port city with colonial architecture',
                    coordinates: '9.9312,76.2673'
                },
                {
                    name: 'Thekkady',
                    category: 'adventure',
                    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Wildlife sanctuary with spice plantations',
                    coordinates: '9.5916,77.1700'
                },
                {
                    name: 'Varkala',
                    category: 'nature',
                    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Cliff beach with natural springs',
                    coordinates: '8.7379,76.7160'
                },
                {
                    name: 'Wayanad',
                    category: 'adventure',
                    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Hill district with wildlife and waterfalls',
                    coordinates: '11.6854,76.1320'
                }
            ]
        },
        'goa': {
            name: 'Goa',
            subtitle: 'Coastal paradise with beaches and Portuguese heritage',
            heroImage: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
            capital: 'Panaji',
            places: [
                {
                    name: 'Baga Beach',
                    category: 'nature',
                    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Popular beach with water sports and nightlife',
                    coordinates: '15.5557,73.7515'
                },
                {
                    name: 'Old Goa',
                    category: 'heritage',
                    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Historic area with Portuguese churches',
                    coordinates: '15.5007,73.9114'
                },
                {
                    name: 'Dudhsagar Falls',
                    category: 'nature',
                    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Spectacular waterfall in the Western Ghats',
                    coordinates: '15.3144,74.3144'
                },
                {
                    name: 'Anjuna Beach',
                    category: 'nature',
                    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Hippie beach with flea markets',
                    coordinates: '15.5735,73.7404'
                },
                {
                    name: 'Palolem Beach',
                    category: 'nature',
                    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Crescent-shaped beach with palm trees',
                    coordinates: '15.0100,74.0233'
                },
                {
                    name: 'Spice Plantations',
                    category: 'adventure',
                    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
                    description: 'Aromatic spice gardens and tours',
                    coordinates: '15.3004,74.1240'
                }
            ]
        }
        // Add more states as needed
    };

    let currentStateData = null;
    let map = null;
    let markers = [];

    // Initialize when DOM is ready
    document.addEventListener('DOMContentLoaded', function() {
        initializeStatePage();
        loadWeatherData();
        setupEventListeners();
    });

    function initializeStatePage() {
        const stateName = window.currentState;
        currentStateData = stateData[stateName];
        
        if (currentStateData) {
            // Update page content
            document.getElementById('stateTitle').textContent = `Explore ${currentStateData.name}`;
            document.getElementById('stateSubtitle').textContent = currentStateData.subtitle;
            document.getElementById('stateNameCTA').textContent = currentStateData.name;
            document.getElementById('placesCount').textContent = currentStateData.places.length;
            
            // Set hero background
            const heroBg = document.getElementById('stateHeroBg');
            heroBg.style.backgroundImage = `url(${currentStateData.heroImage})`;
            
            // Load tourist places
            loadTouristPlaces();
        }
    }

    // Carousel variables
    let currentSlide = 0;
    let cardsPerView = 3;
    let totalSlides = 0;
    let filteredPlaces = [];

    function loadTouristPlaces() {
        const carouselTrack = document.getElementById('placesCarouselTrack');
        if (!carouselTrack || !currentStateData) return;

        filteredPlaces = currentStateData.places;
        updateCarousel();

        // Update places count
        document.getElementById('placesCount').textContent = currentStateData.places.length;

        // Initialize carousel controls
        initializeCarousel();
    }

    function updateCarousel() {
        const carouselTrack = document.getElementById('placesCarouselTrack');
        if (!carouselTrack) return;

        carouselTrack.innerHTML = filteredPlaces.map((place, index) => `
            <div class="place-card-state" data-category="${place.category}" onclick="openPlaceModal(${index})">
                <div class="place-image-state" style="background-image: url(${place.image})">
                    <div class="place-overlay-state">
                        <i class="fas fa-eye"></i> Explore ${place.name}
                    </div>
                </div>
                <div class="place-content-state">
                    <h3 class="place-name-state">${place.name}</h3>
                    <p class="place-category-state">${place.category.charAt(0).toUpperCase() + place.category.slice(1)}</p>
                    <p class="place-description-state">${place.description}</p>
                    <div class="place-actions-state">
                        <button class="place-btn-state" onclick="event.stopPropagation(); openGoogleMapsRoute('${place.coordinates}', '${place.name}')">
                            <i class="fas fa-route"></i> Get Directions
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        updateCarouselLayout();
        updateIndicators();
    }

    function initializeCarousel() {
        const prevBtn = document.getElementById('carouselPrev');
        const nextBtn = document.getElementById('carouselNext');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentSlide > 0) {
                    currentSlide--;
                    updateCarouselPosition();
                }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (currentSlide < totalSlides - 1) {
                    currentSlide++;
                    updateCarouselPosition();
                }
            });
        }

        // Update cards per view based on screen size
        updateCardsPerView();
        window.addEventListener('resize', updateCardsPerView);

        // Touch/swipe support
        addTouchSupport();
    }

    function updateCardsPerView() {
        const width = window.innerWidth;
        if (width < 480) {
            cardsPerView = 1;
        } else if (width < 768) {
            cardsPerView = 2;
        } else if (width < 1200) {
            cardsPerView = 3;
        } else {
            cardsPerView = 4;
        }
        updateCarouselLayout();
    }

    function updateCarouselLayout() {
        totalSlides = Math.max(0, Math.ceil(filteredPlaces.length / cardsPerView) - 1);
        currentSlide = Math.min(currentSlide, totalSlides);
        updateCarouselPosition();
        updateNavigationButtons();
    }

    function updateCarouselPosition() {
        const carouselTrack = document.getElementById('placesCarouselTrack');
        if (!carouselTrack) return;

        const cardWidth = 350 + 32; // card width + gap
        const offset = currentSlide * cardWidth * cardsPerView;
        carouselTrack.style.transform = `translateX(-${offset}px)`;

        updateIndicators();
    }

    function updateNavigationButtons() {
        const prevBtn = document.getElementById('carouselPrev');
        const nextBtn = document.getElementById('carouselNext');

        if (prevBtn) {
            prevBtn.style.opacity = currentSlide === 0 ? '0.5' : '1';
            prevBtn.style.pointerEvents = currentSlide === 0 ? 'none' : 'auto';
        }

        if (nextBtn) {
            nextBtn.style.opacity = currentSlide >= totalSlides ? '0.5' : '1';
            nextBtn.style.pointerEvents = currentSlide >= totalSlides ? 'none' : 'auto';
        }
    }

    function updateIndicators() {
        const indicatorsContainer = document.getElementById('carouselIndicators');
        if (!indicatorsContainer) return;

        const totalIndicators = totalSlides + 1;
        indicatorsContainer.innerHTML = Array.from({length: totalIndicators}, (_, i) =>
            `<div class="carousel-indicator ${i === currentSlide ? 'active' : ''}" onclick="goToSlide(${i})"></div>`
        ).join('');
    }

    function addTouchSupport() {
        const carouselWrapper = document.querySelector('.places-carousel-wrapper');
        if (!carouselWrapper) return;

        let startX = 0;
        let isDragging = false;

        carouselWrapper.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isDragging = true;
        });

        carouselWrapper.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            e.preventDefault();
        });

        carouselWrapper.addEventListener('touchend', (e) => {
            if (!isDragging) return;
            isDragging = false;

            const endX = e.changedTouches[0].clientX;
            const diff = startX - endX;

            if (Math.abs(diff) > 50) {
                if (diff > 0 && currentSlide < totalSlides) {
                    currentSlide++;
                } else if (diff < 0 && currentSlide > 0) {
                    currentSlide--;
                }
                updateCarouselPosition();
            }
        });
    }

    // Global function for indicator clicks
    window.goToSlide = function(slideIndex) {
        currentSlide = slideIndex;
        updateCarouselPosition();
    };

    function loadWeatherData() {
        const currentWeather = document.getElementById('currentWeather');
        const forecastGrid = document.getElementById('forecastGrid');
        
        if (!currentStateData) return;

        // Simulate weather API call
        setTimeout(() => {
            const weatherData = generateMockWeather();
            
            // Update current temperature
            document.getElementById('currentTemp').textContent = `${weatherData.current.temp}°C`;
            
            // Update current weather display
            currentWeather.innerHTML = `
                <div class="current-weather-content">
                    <div class="weather-icon">
                        <i class="fas fa-${weatherData.current.icon}"></i>
                    </div>
                    <div class="weather-temp">${weatherData.current.temp}°C</div>
                    <div class="weather-desc">${weatherData.current.description}</div>
                    <div class="weather-details">
                        <div class="weather-detail">
                            <i class="fas fa-eye"></i>
                            <span>Visibility: ${weatherData.current.visibility} km</span>
                        </div>
                        <div class="weather-detail">
                            <i class="fas fa-tint"></i>
                            <span>Humidity: ${weatherData.current.humidity}%</span>
                        </div>
                        <div class="weather-detail">
                            <i class="fas fa-wind"></i>
                            <span>Wind: ${weatherData.current.windSpeed} km/h</span>
                        </div>
                    </div>
                </div>
            `;
            
            // Update forecast
            forecastGrid.innerHTML = weatherData.forecast.map(day => `
                <div class="forecast-day">
                    <div class="forecast-date">${day.date}</div>
                    <div class="forecast-icon">
                        <i class="fas fa-${day.icon}"></i>
                    </div>
                    <div class="forecast-temp">${day.temp}°C</div>
                    <div class="forecast-desc">${day.description}</div>
                </div>
            `).join('');
        }, 1000);
    }

    function generateMockWeather() {
        const icons = ['sun', 'cloud-sun', 'cloud', 'cloud-rain'];
        const descriptions = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Light Rain'];
        
        return {
            current: {
                temp: Math.floor(Math.random() * 15) + 20,
                icon: icons[Math.floor(Math.random() * icons.length)],
                description: descriptions[Math.floor(Math.random() * descriptions.length)],
                visibility: Math.floor(Math.random() * 5) + 5,
                humidity: Math.floor(Math.random() * 30) + 40,
                windSpeed: Math.floor(Math.random() * 10) + 5
            },
            forecast: Array.from({length: 5}, (_, i) => ({
                date: new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {weekday: 'short'}),
                temp: Math.floor(Math.random() * 15) + 18,
                icon: icons[Math.floor(Math.random() * icons.length)],
                description: descriptions[Math.floor(Math.random() * descriptions.length)]
            }))
        };
    }

    function setupEventListeners() {
        // Filter buttons
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                filterPlaces(this.dataset.category);
            });
        });
    }

    function filterPlaces(category) {
        if (!currentStateData) return;

        if (category === 'all') {
            filteredPlaces = currentStateData.places;
        } else {
            filteredPlaces = currentStateData.places.filter(place => place.category === category);
        }

        // Reset carousel position
        currentSlide = 0;

        // Update carousel with filtered places
        updateCarousel();
    }

    // Global functions
    window.openPlaceModal = function(index) {
        if (!currentStateData) return;
        
        const place = currentStateData.places[index];
        const modal = document.getElementById('placeModal');
        const modalBody = document.getElementById('placeModalBody');
        
        modalBody.innerHTML = `
            <div class="place-modal-header" style="background-image: url(${place.image})">
                <div class="place-modal-overlay">
                    <h2>${place.name}</h2>
                    <p>${place.description}</p>
                </div>
            </div>
            <div class="place-modal-content-body">
                <div class="place-modal-info">
                    <h3>About ${place.name}</h3>
                    <p>${place.description}</p>
                    <div class="place-modal-actions">
                        <button class="modal-btn" onclick="openGoogleMapsRoute('${place.coordinates}', '${place.name}')">
                            <i class="fas fa-route"></i> Get Directions
                        </button>
                        <button class="modal-btn" onclick="addToItinerary('${place.name}')">
                            <i class="fas fa-plus"></i> Add to Trip
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    };

    window.closePlaceModal = function() {
        const modal = document.getElementById('placeModal');
        modal.style.display = 'none';
        document.body.style.overflow = '';
    };

    window.openGoogleMapsRoute = function(coordinates, placeName) {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${coordinates}&destination_place_id=${encodeURIComponent(placeName)}`;
        window.open(url, '_blank');
    };

    window.loadGoogleMap = function() {
        // Placeholder for Google Maps integration
        const mapContainer = document.getElementById('googleMap');
        mapContainer.innerHTML = `
            <div style="width: 100%; height: 100%; background: #e9ecef; display: flex; align-items: center; justify-content: center; flex-direction: column;">
                <i class="fas fa-map-marked-alt" style="font-size: 3rem; color: #FF9933; margin-bottom: 1rem;"></i>
                <p style="color: #666; font-size: 1.1rem;">Google Maps integration would be loaded here</p>
                <p style="color: #999; font-size: 0.9rem;">Showing all ${currentStateData ? currentStateData.places.length : 0} places in ${window.stateDisplayName}</p>
            </div>
        `;
    };

    window.showAllPlaces = function() {
        alert(`Showing all ${currentStateData ? currentStateData.places.length : 0} places on the map`);
    };

    window.planRoute = function() {
        alert('Route planning feature - would optimize route through selected places');
    };

    window.findNearby = function() {
        alert('Find nearby attractions, restaurants, and hotels');
    };

    window.shareState = function() {
        if (navigator.share) {
            navigator.share({
                title: `Explore ${window.stateDisplayName} - Smart Yatra Planner`,
                text: `Discover the incredible beauty of ${window.stateDisplayName}`,
                url: window.location.href
            });
        } else {
            // Fallback for browsers that don't support Web Share API
            navigator.clipboard.writeText(window.location.href).then(() => {
                alert('Link copied to clipboard!');
            });
        }
    };

    window.addToItinerary = function(placeName) {
        alert(`${placeName} added to your trip itinerary!`);
    };

    // Close modal on outside click
    document.addEventListener('click', function(e) {
        const modal = document.getElementById('placeModal');
        if (e.target === modal) {
            closePlaceModal();
        }
    });

    // Close modal on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closePlaceModal();
        }
    });

})();
