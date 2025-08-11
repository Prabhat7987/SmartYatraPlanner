// Homepage functionality - Enhanced Carousel and 3D Sidebar
(function() {
    // Top 20 destinations data
    const topDestinations = [
        {
            name: "Taj Mahal",
            location: "Agra, Uttar Pradesh",
            image: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "The eternal symbol of love and one of the Seven Wonders of the World",
            coordinates: "27.1751,78.0421"
        },
        {
            name: "Kerala Backwaters",
            location: "Alleppey, Kerala",
            image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Serene network of waterways, lagoons and lakes in God's Own Country",
            coordinates: "9.4981,76.3388"
        },
        {
            name: "Jaipur City Palace",
            location: "Jaipur, Rajasthan",
            image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Royal heritage and stunning architecture in the Pink City",
            coordinates: "26.9260,75.8235"
        },
        {
            name: "Goa Beaches",
            location: "Goa",
            image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Golden sandy beaches and vibrant nightlife",
            coordinates: "15.2993,74.1240"
        },
        {
            name: "Ladakh",
            location: "Jammu & Kashmir",
            image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "High-altitude desert with stunning landscapes and monasteries",
            coordinates: "34.1526,77.5771"
        },
        {
            name: "Varanasi Ghats",
            location: "Varanasi, Uttar Pradesh",
            image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Spiritual capital of India with ancient temples and rituals",
            coordinates: "25.3176,82.9739"
        },
        {
            name: "Hampi",
            location: "Karnataka",
            image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "UNESCO World Heritage site with ancient ruins and temples",
            coordinates: "15.3350,76.4600"
        },
        {
            name: "Rishikesh",
            location: "Uttarakhand",
            image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Yoga capital of the world nestled in the Himalayas",
            coordinates: "30.0869,78.2676"
        },
        {
            name: "Mysore Palace",
            location: "Mysore, Karnataka",
            image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Magnificent royal palace with Indo-Saracenic architecture",
            coordinates: "12.3051,76.6551"
        },
        {
            name: "Darjeeling",
            location: "West Bengal",
            image: "https://images.unsplash.com/photo-1605640840605-14ac1855827b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Hill station famous for tea gardens and Himalayan views",
            coordinates: "27.0360,88.2627"
        },
        {
            name: "Andaman Islands",
            location: "Andaman & Nicobar",
            image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Pristine beaches and crystal clear waters",
            coordinates: "11.7401,92.6586"
        },
        {
            name: "Khajuraho",
            location: "Madhya Pradesh",
            image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "UNESCO site famous for intricate temple sculptures",
            coordinates: "24.8318,79.9199"
        },
        {
            name: "Udaipur",
            location: "Rajasthan",
            image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "City of Lakes with stunning palaces and romantic ambiance",
            coordinates: "24.5854,73.7125"
        },
        {
            name: "Shimla",
            location: "Himachal Pradesh",
            image: "https://images.unsplash.com/photo-1605640840605-14ac1855827b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Colonial hill station with scenic mountain views",
            coordinates: "31.1048,77.1734"
        },
        {
            name: "Ajanta Caves",
            location: "Maharashtra",
            image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Ancient Buddhist cave paintings and sculptures",
            coordinates: "20.5520,75.7033"
        },
        {
            name: "Munnar",
            location: "Kerala",
            image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Tea plantations and misty mountains",
            coordinates: "10.0889,77.0595"
        },
        {
            name: "Pushkar",
            location: "Rajasthan",
            image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Sacred lake town with colorful markets and camel fair",
            coordinates: "26.4899,74.5511"
        },
        {
            name: "Coorg",
            location: "Karnataka",
            image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Coffee plantations and lush green hills",
            coordinates: "12.3375,75.8069"
        },
        {
            name: "Amritsar",
            location: "Punjab",
            image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "Golden Temple and rich Sikh heritage",
            coordinates: "31.6340,74.8723"
        },
        {
            name: "Rann of Kutch",
            location: "Gujarat",
            image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            description: "White salt desert and vibrant cultural festivals",
            coordinates: "23.7337,69.8597"
        }
    ];

    let currentSlide = 0;
    let currentDestination = null;
    let sidebarOpen = false;

    // Initialize when DOM is ready
    document.addEventListener('DOMContentLoaded', function() {
        initCarousel();
        loadSidebar();
        initScrollHeader();
    });

    function initCarousel() {
        const track = document.getElementById('carouselTrack');
        const indicators = document.getElementById('carouselIndicators');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');

        if (!track) return;

        const slides = track.querySelectorAll('.carousel-slide');

        // Create indicators (only for top 5)
        slides.forEach((_, index) => {
            const indicator = document.createElement('button');
            indicator.className = index === 0 ? 'indicator active' : 'indicator';
            indicator.addEventListener('click', () => goToSlide(index));
            indicators.appendChild(indicator);
        });

        // Set background images
        slides.forEach(slide => {
            const bg = slide.dataset.bg;
            if (bg) {
                slide.style.backgroundImage = `url(${bg})`;
            }
        });

        // Navigation
        if (prevBtn) prevBtn.addEventListener('click', prevSlide);
        if (nextBtn) nextBtn.addEventListener('click', nextSlide);

        // Auto-play
        setInterval(nextSlide, 6000);
    }

    function initScrollHeader() {
        const header = document.querySelector('.header-transparent');
        if (!header) return;

        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }

    function goToSlide(index) {
        const track = document.getElementById('carouselTrack');
        const indicators = document.querySelectorAll('.indicator');
        const slides = track.querySelectorAll('.carousel-slide');

        slides[currentSlide].classList.remove('active');
        indicators[currentSlide].classList.remove('active');

        currentSlide = index;

        slides[currentSlide].classList.add('active');
        indicators[currentSlide].classList.add('active');

        track.style.transform = `translateX(-${currentSlide * 100}%)`;
    }

    function nextSlide() {
        const slides = document.querySelectorAll('.carousel-slide');
        const nextIndex = (currentSlide + 1) % slides.length;
        goToSlide(nextIndex);
    }

    function prevSlide() {
        const slides = document.querySelectorAll('.carousel-slide');
        const prevIndex = currentSlide === 0 ? slides.length - 1 : currentSlide - 1;
        goToSlide(prevIndex);
    }

    function loadSidebar() {
        const sidebarContent = document.getElementById('sidebarContent');
        if (!sidebarContent) return;

        sidebarContent.innerHTML = topDestinations.map((dest, index) => `
            <div class="sidebar-destination" data-index="${index}" onclick="openDestinationModal(${index})" style="animation-delay: ${index * 0.05}s">
                <div class="sidebar-destination-image">
                    <img src="${dest.image}" alt="${dest.name}" loading="lazy">
                </div>
                <div class="sidebar-destination-info">
                    <h4>${dest.name}</h4>
                    <p>${dest.location}</p>
                </div>
            </div>
        `).join('');

        // Setup sidebar toggle
        const sidebarToggle = document.getElementById('sidebarToggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', toggleSidebar);
        }
    }

    // Global functions for sidebar and modal
    window.toggleSidebar = function() {
        const sidebar = document.getElementById('destinationsSidebar');
        const toggle = document.getElementById('sidebarToggle');
        const icon = toggle.querySelector('i');

        sidebarOpen = !sidebarOpen;

        if (sidebarOpen) {
            sidebar.classList.add('open');
            icon.className = 'fas fa-chevron-right';
        } else {
            sidebar.classList.remove('open');
            icon.className = 'fas fa-chevron-left';
        }
    };

    window.openDestinationModal = function(index) {
        currentDestination = topDestinations[index];
        const modal = document.getElementById('imageModal');
        const title = document.getElementById('modalTitle');
        const image = document.getElementById('modalImage');
        const description = document.getElementById('modalDescription');

        title.textContent = currentDestination.name;
        image.src = currentDestination.image;
        image.alt = currentDestination.name;
        description.textContent = currentDestination.description;

        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        // Close sidebar if open
        if (sidebarOpen) {
            toggleSidebar();
        }
    };

    window.closeImageModal = function() {
        const modal = document.getElementById('imageModal');
        modal.style.display = 'none';
        document.body.style.overflow = '';
    };

    window.openGoogleMaps = function() {
        if (currentDestination) {
            const url = `https://www.google.com/maps/search/?api=1&query=${currentDestination.coordinates}`;
            window.open(url, '_blank');
        }
    };

    // Close modal on outside click
    document.addEventListener('click', function(e) {
        const modal = document.getElementById('imageModal');
        if (e.target === modal) {
            closeImageModal();
        }
    });

    // Close modal on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeImageModal();
        }
    });
})();
