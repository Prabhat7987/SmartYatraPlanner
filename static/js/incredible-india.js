// Incredible India - Modern Vibrant Homepage
(function() {
    // Top 20 Destinations in India - Complete List with High-Quality Images
    const top20Destinations = [
        {
            name: "Taj Mahal, Agra",
            image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Symbol of eternal love and UNESCO World Heritage Site",
            state: "Uttar Pradesh",
            category: "Heritage"
        },
        {
            name: "Jaipur",
            image: "https://images.unsplash.com/photo-1599661046827-dacde6976549?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "The Pink City with magnificent palaces and forts",
            state: "Rajasthan",
            category: "Heritage"
        },
        {
            name: "Kerala Backwaters",
            image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Serene waterways through lush landscapes",
            state: "Kerala",
            category: "Nature"
        },
        {
            name: "Ladakh",
            image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Land of high passes and Buddhist monasteries",
            state: "Jammu & Kashmir",
            category: "Adventure"
        },
        {
            name: "Varanasi",
            image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Spiritual capital and oldest living city",
            state: "Uttar Pradesh",
            category: "Spiritual"
        },
        {
            name: "Goa Beaches",
            image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Golden beaches and Portuguese heritage",
            state: "Goa",
            category: "Beach"
        },
        {
            name: "Rishikesh",
            image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Yoga capital and adventure sports hub",
            state: "Uttarakhand",
            category: "Spiritual"
        },
        {
            name: "Mumbai",
            image: "https://images.unsplash.com/photo-1595658658481-d53d3f999875?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "City of dreams and Bollywood",
            state: "Maharashtra",
            category: "Urban"
        },
        {
            name: "Delhi",
            image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Capital city with rich history",
            state: "Delhi",
            category: "Heritage"
        },
        {
            name: "Udaipur",
            image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "City of Lakes and royal palaces",
            state: "Rajasthan",
            category: "Heritage"
        },
        {
            name: "Hampi",
            image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Ancient ruins and boulder landscapes",
            state: "Karnataka",
            category: "Heritage"
        },
        {
            name: "Darjeeling",
            image: "https://images.unsplash.com/photo-1605640840605-14ac1855827b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Tea gardens and Himalayan views",
            state: "West Bengal",
            category: "Nature"
        },
        {
            name: "Jaisalmer",
            image: "https://images.unsplash.com/photo-1477587458883-47145ed94245?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Golden city in the Thar Desert",
            state: "Rajasthan",
            category: "Heritage"
        },
        {
            name: "Mysore",
            image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Palace city with royal heritage",
            state: "Karnataka",
            category: "Heritage"
        },
        {
            name: "Amritsar",
            image: "https://images.unsplash.com/photo-1605640840605-14ac1855827b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Golden Temple and Sikh heritage",
            state: "Punjab",
            category: "Spiritual"
        },
        {
            name: "Kaziranga",
            image: "https://images.unsplash.com/photo-1564419320461-6870880221ad?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "One-horned rhino sanctuary",
            state: "Assam",
            category: "Wildlife"
        },
        {
            name: "Shimla",
            image: "https://images.unsplash.com/photo-1605640840605-14ac1855827b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Queen of hill stations",
            state: "Himachal Pradesh",
            category: "Nature"
        },
        {
            name: "Andaman Islands",
            image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Pristine beaches and coral reefs",
            state: "Andaman & Nicobar",
            category: "Beach"
        },
        {
            name: "Khajuraho",
            image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "Exquisite temple sculptures",
            state: "Madhya Pradesh",
            category: "Heritage"
        },
        {
            name: "Rann of Kutch",
            image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90",
            description: "White salt desert and cultural festival",
            state: "Gujarat",
            category: "Nature"
        }
    ];

    let currentDestination = null;

    // Initialize when DOM is ready
    document.addEventListener('DOMContentLoaded', function() {
        console.log('Incredible India JS loaded successfully');
        initHeroSlideshow();
        loadDestinationsCarousel();
        loadCulturalExperiences();
        initCarouselNavigation();
        initScrollAnimations();
    });

    // Cinematic Hero slideshow functionality
    function initHeroSlideshow() {
        const heroSlides = document.querySelectorAll('.hero-slide');
        if (!heroSlides.length) return;

        // High-quality iconic Indian images
        const heroImages = [
            'https://images.unsplash.com/photo-1564507592333-c60657eea523?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80', // Taj Mahal
            'https://images.unsplash.com/photo-1587474260584-136574528ed5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80', // Rajasthan Palace
            'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80', // Kerala Backwaters
            'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80', // Goa Beach
            'https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80'  // Himalayas
        ];

        // Set background images for slides
        heroSlides.forEach((slide, index) => {
            if (heroImages[index]) {
                slide.style.backgroundImage = `url(${heroImages[index]})`;
            }
        });

        let currentIndex = 0;

        function changeSlide() {
            // Remove active class from current slide
            heroSlides[currentIndex].classList.remove('active');

            // Move to next slide
            currentIndex = (currentIndex + 1) % heroSlides.length;

            // Add active class to new slide
            heroSlides[currentIndex].classList.add('active');
        }

        // Change slide every 6 seconds for cinematic effect
        setInterval(changeSlide, 6000);
    }

    // Load destinations carousel with 3D effects
    function loadDestinationsCarousel() {
        const carousel = document.getElementById('destinationsCarouselTrack');
        if (!carousel) {
            console.error('Destinations carousel element not found');
            return;
        }

        carousel.innerHTML = top20Destinations.map((destination, index) => `
            <div class="destination-card-3d" onclick="openDestinationModal(${index})" data-index="${index}">
                <div class="destination-image-3d" data-bg="${destination.image}">
                    <img src="${destination.image}"
                         alt="${destination.name}"
                         style="width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 0.3s ease;"
                         onload="this.style.opacity = 1; this.parentElement.classList.add('loaded')"
                         onerror="this.src='https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=90'; this.style.opacity = 1;">
                    <div class="destination-overlay-3d">
                        <div class="destination-category-3d">
                            <i class="fas fa-star"></i>
                            ${destination.category || 'Popular'}
                        </div>
                        <div class="destination-hover-text">
                            <i class="fas fa-eye"></i>
                            Explore ${destination.name}
                        </div>
                    </div>
                    <div class="destination-gradient-overlay"></div>
                </div>
                <div class="destination-content-3d">
                    <h3 class="destination-name-3d">${destination.name}</h3>
                    <p class="destination-description-3d">${destination.description}</p>
                    <div class="destination-state-3d">
                        <i class="fas fa-map-marker-alt"></i>
                        ${destination.state}
                    </div>
                    <div class="destination-actions-3d">
                        <button class="explore-btn-3d" onclick="event.stopPropagation(); exploreDestination('${destination.state}')">
                            <i class="fas fa-compass"></i>
                            Explore
                        </button>
                        <button class="favorite-btn-3d" onclick="event.stopPropagation(); toggleFavorite(${index})">
                            <i class="far fa-heart"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        // Initialize carousel navigation
        initCarouselNavigation();

        // Add loading animation
        setTimeout(() => {
            const cards = carousel.querySelectorAll('.destination-card-3d');
            cards.forEach((card, index) => {
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, index * 100);
            });
        }, 100);
    }

    // Load cultural experiences
    function loadCulturalExperiences() {
        const experiences = [
            {
                title: "Royal Rajasthan",
                description: "Experience the grandeur of maharajas",
                image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                highlights: ["Palace Tours", "Desert Safari", "Cultural Shows"]
            },
            {
                title: "Spiritual India",
                description: "Journey through sacred temples and ashrams",
                image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                highlights: ["Temple Visits", "Yoga Retreats", "Meditation"]
            },
            {
                title: "Adventure Himalayas",
                description: "Conquer the mighty mountain ranges",
                image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                highlights: ["Trekking", "River Rafting", "Mountaineering"]
            }
        ];

        const container = document.getElementById('culturalExperiences');
        if (!container) return;

        container.innerHTML = experiences.map(exp => `
            <div class="experience-card-modern">
                <div class="experience-image-modern" style="background-image: url(${exp.image})">
                    <div class="experience-overlay-modern">
                        <h3>${exp.title}</h3>
                        <p>${exp.description}</p>
                    </div>
                </div>
                <div class="experience-content-modern">
                    <div class="experience-highlights-modern">
                        ${exp.highlights.map(highlight => `
                            <span class="highlight-tag-modern">${highlight}</span>
                        `).join('')}
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Initialize carousel navigation with smooth controls
    function initCarouselNavigation() {
        const carousel = document.getElementById('destinationsCarouselTrack');
        const prevBtn = document.getElementById('prevDestination');
        const nextBtn = document.getElementById('nextDestination');

        if (!carousel || !prevBtn || !nextBtn) return;

        let isScrolling = false;
        const cardWidth = 350; // Width of each card + gap

        // Navigation button handlers
        prevBtn.addEventListener('click', () => {
            carousel.scrollBy({ left: -cardWidth * 2, behavior: 'smooth' });
        });

        nextBtn.addEventListener('click', () => {
            carousel.scrollBy({ left: cardWidth * 2, behavior: 'smooth' });
        });

        // Auto-scroll functionality
        function autoScroll() {
            if (isScrolling) return;

            const scrollAmount = cardWidth * 2;
            carousel.scrollBy({ left: scrollAmount, behavior: 'smooth' });

            // Reset to beginning if at end
            setTimeout(() => {
                if (carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 50) {
                    carousel.scrollTo({ left: 0, behavior: 'smooth' });
                }
            }, 500);
        }

        // Auto-scroll every 5 seconds
        const autoScrollInterval = setInterval(autoScroll, 5000);

        // Pause auto-scroll on hover
        carousel.addEventListener('mouseenter', () => isScrolling = true);
        carousel.addEventListener('mouseleave', () => isScrolling = false);

        // Add parallax effect to cards
        carousel.addEventListener('scroll', () => {
            const cards = carousel.querySelectorAll('.destination-card-3d');
            const scrollLeft = carousel.scrollLeft;

            cards.forEach((card, index) => {
                const cardLeft = card.offsetLeft;
                const cardCenter = cardLeft + card.offsetWidth / 2;
                const viewportCenter = scrollLeft + carousel.offsetWidth / 2;
                const distance = Math.abs(cardCenter - viewportCenter);
                const maxDistance = carousel.offsetWidth / 2;
                const scale = Math.max(0.85, 1 - (distance / maxDistance) * 0.15);

                card.style.transform = `scale(${scale})`;
                card.style.opacity = Math.max(0.6, 1 - (distance / maxDistance) * 0.4);
            });
        });
    }

    // Explore destination function
    window.exploreDestination = function(state) {
        window.location.href = `/explore-places?state=${encodeURIComponent(state)}`;
    };

    // Initialize scroll animations
    function initScrollAnimations() {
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
        const sections = document.querySelectorAll('.section-header-modern, .destination-card-3d, .experience-card-modern');
        sections.forEach(section => observer.observe(section));
    }

    // Global functions
    window.performMainSearch = function() {
        const searchInput = document.getElementById('heroSearchMain');
        const query = searchInput.value.trim();

        if (query) {
            // Show loading state
            const searchBtn = document.querySelector('.search-btn-modern');
            const originalText = searchBtn.innerHTML;
            searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Searching...';
            searchBtn.disabled = true;

            // Add visual feedback to search input
            searchInput.style.borderColor = '#667eea';
            searchInput.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.2)';

            // Map common search terms to state names (including cities and places)
            const stateMapping = {
                // States
                'rajasthan': 'Rajasthan',
                'kerala': 'Kerala',
                'goa': 'Goa',
                'himachal': 'Himachal Pradesh',
                'himachal pradesh': 'Himachal Pradesh',
                'ladakh': 'Jammu & Kashmir',
                'kashmir': 'Jammu & Kashmir',
                'jammu': 'Jammu & Kashmir',
                'punjab': 'Punjab',
                'haryana': 'Haryana',
                'uttarakhand': 'Uttarakhand',
                'uttar pradesh': 'Uttar Pradesh',
                'up': 'Uttar Pradesh',
                'bihar': 'Bihar',
                'jharkhand': 'Jharkhand',
                'west bengal': 'West Bengal',
                'bengal': 'West Bengal',
                'odisha': 'Odisha',
                'chhattisgarh': 'Chhattisgarh',
                'madhya pradesh': 'Madhya Pradesh',
                'mp': 'Madhya Pradesh',
                'gujarat': 'Gujarat',
                'maharashtra': 'Maharashtra',
                'karnataka': 'Karnataka',
                'andhra pradesh': 'Andhra Pradesh',
                'telangana': 'Telangana',
                'tamil nadu': 'Tamil Nadu',
                'assam': 'Assam',
                // Popular cities and places
                'jaipur': 'Rajasthan',
                'udaipur': 'Rajasthan',
                'jodhpur': 'Rajasthan',
                'jaisalmer': 'Rajasthan',
                'pushkar': 'Rajasthan',
                'kochi': 'Kerala',
                'munnar': 'Kerala',
                'alleppey': 'Kerala',
                'thekkady': 'Kerala',
                'wayanad': 'Kerala',
                'panaji': 'Goa',
                'calangute': 'Goa',
                'baga': 'Goa',
                'anjuna': 'Goa',
                'shimla': 'Himachal Pradesh',
                'manali': 'Himachal Pradesh',
                'dharamshala': 'Himachal Pradesh',
                'kasol': 'Himachal Pradesh',
                'spiti': 'Himachal Pradesh',
                'leh': 'Jammu & Kashmir',
                'srinagar': 'Jammu & Kashmir',
                'gulmarg': 'Jammu & Kashmir',
                'pahalgam': 'Jammu & Kashmir',
                'mumbai': 'Maharashtra',
                'pune': 'Maharashtra',
                'aurangabad': 'Maharashtra',
                'nashik': 'Maharashtra',
                'bangalore': 'Karnataka',
                'mysore': 'Karnataka',
                'hampi': 'Karnataka',
                'coorg': 'Karnataka',
                'chennai': 'Tamil Nadu',
                'madurai': 'Tamil Nadu',
                'ooty': 'Tamil Nadu',
                'kodaikanal': 'Tamil Nadu',
                'delhi': 'Delhi',
                'agra': 'Uttar Pradesh',
                'varanasi': 'Uttar Pradesh',
                'lucknow': 'Uttar Pradesh',
                'kolkata': 'West Bengal',
                'darjeeling': 'West Bengal',
                'rishikesh': 'Uttarakhand',
                'haridwar': 'Uttarakhand',
                'nainital': 'Uttarakhand',
                'mussoorie': 'Uttarakhand',
                'dehradun': 'Uttarakhand'
            };

            // Find matching state
            const queryLower = query.toLowerCase();
            const matchedState = stateMapping[queryLower] || query;

            // Redirect to explore places page with state filter
            setTimeout(() => {
                window.location.href = `/explore-places?state=${encodeURIComponent(matchedState)}`;
            }, 800);
        } else {
            // Show error if no input
            const searchInput = document.getElementById('heroSearchMain');
            searchInput.style.borderColor = '#ff4444';
            searchInput.style.boxShadow = '0 0 0 3px rgba(255, 68, 68, 0.2)';
            searchInput.placeholder = 'Please enter a destination';

            setTimeout(() => {
                searchInput.style.borderColor = '';
                searchInput.style.boxShadow = '';
                searchInput.placeholder = 'Where do you want to explore in India?';
            }, 2000);
        }
    };

    window.setMainDestination = function(destination) {
        const searchInput = document.getElementById('heroSearchMain');
        if (searchInput) {
            searchInput.value = destination;

            // Add visual feedback to tag
            const tag = event.target;
            if (tag) {
                const originalStyle = tag.style.cssText;
                tag.style.transform = 'scale(0.95)';
                tag.style.background = 'linear-gradient(135deg, rgba(255, 215, 0, 0.8), rgba(255, 153, 51, 0.6))';
                tag.style.boxShadow = '0 8px 25px rgba(255, 215, 0, 0.4)';
                tag.style.color = '#800000';
                tag.style.fontWeight = '600';

                setTimeout(() => {
                    tag.style.cssText = originalStyle;
                }, 300);
            }

            // Add visual feedback to search input
            searchInput.style.borderColor = '#667eea';
            searchInput.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.2)';

            setTimeout(() => {
                performMainSearch();
            }, 400);
        }
    };

    // Toggle favorite functionality
    window.toggleFavorite = function(index) {
        const btn = event.target.closest('.favorite-btn-3d');
        const icon = btn.querySelector('i');

        if (icon.classList.contains('far')) {
            icon.classList.remove('far');
            icon.classList.add('fas');
            btn.style.color = '#e74c3c';
            btn.style.transform = 'scale(1.2)';
            setTimeout(() => btn.style.transform = 'scale(1)', 200);
        } else {
            icon.classList.remove('fas');
            icon.classList.add('far');
            btn.style.color = '';
        }
    };

    window.openDestinationModal = function(index) {
        currentDestination = top20Destinations[index];
        const modal = document.getElementById('imageModal');
        const title = document.getElementById('modalTitle');
        const image = document.getElementById('modalImage');
        const description = document.getElementById('modalDescription');

        if (modal && title && image && description) {
            title.textContent = currentDestination.name;
            image.src = currentDestination.image;
            image.alt = currentDestination.name;
            description.textContent = currentDestination.description;

            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    };

    window.closeImageModal = function() {
        const modal = document.getElementById('imageModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
    };

    window.planTripFromModal = function() {
        if (currentDestination) {
            window.location.href = `/plan-trip?destination=${encodeURIComponent(currentDestination.state)}`;
        }
    };

    // Event listeners
    document.addEventListener('click', function(e) {
        const modal = document.getElementById('imageModal');
        if (e.target === modal) {
            closeImageModal();
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.target.id === 'heroSearchMain') {
            performMainSearch();
        }
        if (e.key === 'Escape') {
            closeImageModal();
        }
    });

    // Add visual feedback for form interactions
    document.addEventListener('DOMContentLoaded', function() {
        // Add focus effects to form inputs
        const inputs = document.querySelectorAll('.search-input-modern');
        inputs.forEach(input => {
            input.addEventListener('focus', function() {
                this.parentElement.classList.add('focused');
            });

            input.addEventListener('blur', function() {
                this.parentElement.classList.remove('focused');
            });
        });

        // Add loading states to buttons
        const buttons = document.querySelectorAll('.search-btn-modern');
        buttons.forEach(button => {
            button.addEventListener('click', function() {
                if (!this.disabled) {
                    this.classList.add('loading');
                    setTimeout(() => {
                        this.classList.remove('loading');
                    }, 2000);
                }
            });
        });
    });

})();