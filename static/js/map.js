// Map initialization
let map;
let markers = [];
let infoWindow;
let directionsService;
let directionsRenderer;
let placesService;
let userMarker;
let userLocation = null;
let currentRoute = null;

// Get user's current location
function getUserLocation() {
    return new Promise((resolve, reject) => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    userLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    resolve(userLocation);
                },
                (error) => {
                    console.error('Error getting user location:', error);
                    reject(error);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 5000,
                    maximumAge: 0
                }
            );
        } else {
            reject(new Error('Geolocation is not supported by this browser.'));
        }
    });
}

// Add user location marker
function addUserMarker(position) {
    if (userMarker) {
        userMarker.setMap(null);
    }
    
    userMarker = new google.maps.Marker({
        position: position,
        map: map,
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#4285F4',
            fillOpacity: 1,
            strokeWeight: 2,
            strokeColor: '#ffffff'
        },
        title: 'Your Location',
        zIndex: 1000
    });
    
    // Add pulsing effect
    const circle = new google.maps.Circle({
        strokeColor: '#4285F4',
        strokeOpacity: 0.3,
        strokeWeight: 1,
        fillColor: '#4285F4',
        fillOpacity: 0.2,
        map: map,
        center: position,
        radius: 20
    });
    
    // Animate the circle
    let count = 0;
    const interval = setInterval(() => {
        count = (count + 1) % 2;
        const radius = count === 0 ? 20 : 40;
        circle.setRadius(radius);
    }, 1000);
    
    // Store interval ID to clear it later
    userMarker.circleInterval = interval;
    
    return userMarker;
}

// Calculate and display route from user's location to destination
function showRouteToDestination(destination) {
    if (!userLocation) {
        console.error('User location not available');
        return;
    }
    
    // Clear previous route if any
    if (directionsRenderer) {
        directionsRenderer.setMap(null);
    }
    
    directionsRenderer = new google.maps.DirectionsRenderer({
        suppressMarkers: true,
        polylineOptions: {
            strokeColor: '#4285F4',
            strokeOpacity: 0.8,
            strokeWeight: 5
        }
    });
    
    directionsService = new google.maps.DirectionsService();
    
    const destinationPos = new google.maps.LatLng(destination.lat, destination.lng);
    
    directionsService.route(
        {
            origin: userLocation,
            destination: destinationPos,
            travelMode: google.maps.TravelMode.DRIVING,
            provideRouteAlternatives: false
        },
        (response, status) => {
            if (status === 'OK') {
                directionsRenderer.setDirections(response);
                directionsRenderer.setMap(map);
                
                // Store current route
                currentRoute = {
                    origin: userLocation,
                    destination: destination,
                    renderer: directionsRenderer
                };
                
                // Add distance and duration info
                const route = response.routes[0];
                const leg = route.legs[0];
                
                // Create info window for route details
                const routeInfo = `
                    <div class="route-info">
                        <h4>Route to ${destination.name || 'Destination'}</h4>
                        <p><i class="fas fa-road"></i> Distance: ${leg.distance.text}</p>
                        <p><i class="fas fa-clock"></i> Duration: ${leg.duration.text}</p>
                    </div>
                `;
                
                const infoWindow = new google.maps.InfoWindow({
                    content: routeInfo,
                    position: destinationPos
                });
                
                // Show info window
                infoWindow.open(map);
                
                // Close after 5 seconds
                setTimeout(() => {
                    infoWindow.close();
                }, 5000);
                
            } else {
                console.error('Directions request failed due to ' + status);
            }
        }
    );
}

// Initialize the map
function initMap() {
    const container = document.getElementById('map');
    if (!container) {
        console.warn('Map container not found. Skipping init.');
        return;
    }
    // Default to India view
    const india = { lat: 20.5937, lng: 78.9629 };

    // Create the map
    map = new google.maps.Map(container, {
        zoom: 5,
        center: india,
        styles: [
            {
                "featureType": "all",
                "elementType": "labels.text.fill",
                "stylers": [{"saturation": 36}, {"color": "#000000"}, {"lightness": 40}]
            },
            {
                "featureType": "all",
                "elementType": "labels.text.stroke",
                "stylers": [{"visibility": "on"}, {"color": "#000000"}, {"lightness": 16}]
            },
            {
                "featureType": "all",
                "elementType": "labels.icon",
                "stylers": [{"visibility": "off"}]
            },
            {
                "featureType": "administrative",
                "elementType": "geometry.fill",
                "stylers": [{"color": "#000000"}, {"lightness": 20}]
            },
            {
                "featureType": "administrative",
                "elementType": "geometry.stroke",
                "stylers": [{"color": "#000000"}, {"lightness": 17}, {"weight": 1.2}]
            },
            {
                "featureType": "landscape",
                "elementType": "geometry",
                "stylers": [{"color": "#000000"}, {"lightness": 20}]
            },
            {
                "featureType": "poi",
                "elementType": "geometry",
                "stylers": [{"color": "#000000"}, {"lightness": 21}]
            },
            {
                "featureType": "road.highway",
                "elementType": "geometry.fill",
                "stylers": [{"color": "#000000"}, {"lightness": 17}]
            },
            {
                "featureType": "road.highway",
                "elementType": "geometry.stroke",
                "stylers": [{"color": "#000000"}, {"lightness": 29}, {"weight": 0.2}]
            },
            {
                "featureType": "road.arterial",
                "elementType": "geometry",
                "stylers": [{"color": "#000000"}, {"lightness": 18}]
            },
            {
                "featureType": "road.local",
                "elementType": "geometry",
                "stylers": [{"color": "#000000"}, {"lightness": 16}]
            },
            {
                "featureType": "transit",
                "elementType": "geometry",
                "stylers": [{"color": "#000000"}, {"lightness": 19}]
            },
            {
                "featureType": "water",
                "elementType": "geometry",
                "stylers": [{"color": "#0f3460"}, {"lightness": 17}]
            }
        ]
    });

    // Initialize services
    directionsService = new google.maps.DirectionsService();
    directionsRenderer = new google.maps.DirectionsRenderer({ 
        map: map,
        suppressMarkers: true
    });
    placesService = new google.maps.places.PlacesService(map);
    infoWindow = new google.maps.InfoWindow();
    
    // Get and show user's location
    getUserLocation()
        .then(position => {
            // Add user location marker
            addUserMarker(position);
            
            // Center map on user's location
            map.setCenter(position);
            map.setZoom(14);
            
            // Show nearby places
            findNearbyPlaces(position, 'tourist_attraction', 2000, 10)
                .then(places => {
                    places.forEach(place => {
                        if (place.geometry && place.geometry.location) {
                            addMarker(place.geometry.location, place.name, 'attraction');
                        }
                    });
                })
                .catch(console.error);
        })
        .catch(error => {
            console.error('Error getting user location:', error);
            // Default to India view if location access is denied
            map.setCenter(india);
            map.setZoom(5);
        });

    // Add search box
    initSearchBox();
    
    // Add click listener to the map
    map.addListener('click', (e) => {
        clearMarkers();
        addMarker(e.latLng, 'Selected Location');
    });
}

// Initialize the search box
function initSearchBox() {
    const input = document.getElementById('pac-input');
    const searchBox = new google.maps.places.SearchBox(input);

    map.controls[google.maps.ControlPosition.TOP_LEFT].push(input);

    // Bias the SearchBox results towards current map's viewport
    map.addListener('bounds_changed', () => {
        searchBox.setBounds(map.getBounds());
    });

    // Listen for the event fired when the user selects a prediction
    searchBox.addListener('places_changed', () => {
        const places = searchBox.getPlaces();

        if (places.length === 0) {
            return;
        }

        // Clear out the old markers
        clearMarkers();

        // For each place, get the icon, name and location
        const bounds = new google.maps.LatLngBounds();
        places.forEach(place => {
            if (!place.geometry || !place.geometry.location) {
                console.log("Returned place contains no geometry");
                return;
            }

            // Create a marker for each place
            addMarker(place.geometry.location, place.name);

            if (place.geometry.viewport) {
                bounds.union(place.geometry.viewport);
            } else {
                bounds.extend(place.geometry.location);
            }
        });
        map.fitBounds(bounds);
    });
}

// Add a marker to the map
function addMarker(location, title, type = 'default') {
    let icon = null;
    
    // Set different icons based on marker type
    if (type === 'user') {
        icon = {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#4285F4',
            fillOpacity: 1,
            strokeWeight: 2,
            strokeColor: '#ffffff'
        };
    } else if (type === 'attraction') {
        icon = {
            url: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
            scaledSize: new google.maps.Size(32, 32)
        };
    }
    
    const marker = new google.maps.Marker({
        position: location,
        map: map,
        title: title || 'Selected Location',
        icon: icon
    });
    
    // Add click event to show route when clicking on a marker
    if (type === 'attraction' && userLocation) {
        marker.addListener('click', () => {
            showRouteToDestination({
                lat: location.lat(),
                lng: location.lng(),
                name: title
            });
        });
    }

    markers.push(marker);
    return marker;
}

// Clear all markers from the map
function clearMarkers() {
    markers.forEach(marker => marker.setMap(null));
    markers = [];
}

// Find places near a location
function findNearbyPlaces(location, type, radius = 2000, limit = 5) {
    return new Promise((resolve, reject) => {
        const request = {
            location: location,
            radius: radius,
            type: [type],
            rankBy: google.maps.places.RankBy.PROMINENCE
        };

        placesService.nearbySearch(request, (results, status, pagination) => {
            if (status === google.maps.places.PlacesServiceStatus.OK) {
                // Get more results if needed
                if (results.length < limit && pagination && pagination.hasNextPage) {
                    pagination.nextPage();
                } else {
                    resolve(results.slice(0, limit));
                }
            } else {
                reject(status);
            }
        });
    });
}

// Search for places using Google Places API
function searchPlaces(query, location = null) {
    return new Promise((resolve, reject) => {
        const service = new google.maps.places.PlacesService(map);
        
        const request = {
            query: query,
            fields: ['name', 'geometry', 'formatted_address', 'place_id', 'rating', 'user_ratings_total', 'photos']
        };
        
        if (location) {
            request.location = location;
            request.radius = 50000; // 50km radius
        }
        
        service.textSearch(request, (results, status) => {
            if (status === google.maps.places.PlacesServiceStatus.OK) {
                resolve(results);
            } else {
                reject(status);
            }
        });
    });
}

// Clear all markers and routes
function clearMap() {
    // Clear markers
    markers.forEach(marker => marker.setMap(null));
    markers = [];
    
    // Clear directions
    if (directionsRenderer) {
        directionsRenderer.setMap(null);
    }
    
    // Clear info windows
    if (infoWindow) {
        infoWindow.close();
    }
    
    // Keep user marker if exists
    if (userMarker) {
        markers.push(userMarker);
        userMarker.setMap(map);
    }
}

// Calculate and display route between points
function calculateAndDisplayRoute(origin, destination, waypoints = []) {
    directionsService.route(
        {
            origin: origin,
            destination: destination,
            waypoints: waypoints,
            travelMode: google.maps.TravelMode.DRIVING,
            optimizeWaypoints: true
        },
        (response, status) => {
            if (status === "OK") {
                directionsRenderer.setDirections(response);
            } else {
                console.error("Directions request failed due to " + status);
            }
        }
    );
}

// Show optimized route on map
function showOptimizedRoute(places, city) {
    if (!map || !places || places.length === 0) {
        console.error('Map not initialized or no places provided');
        return;
    }

    // Clear existing markers and routes
    clearMarkers();
    if (directionsRenderer) {
        directionsRenderer.setMap(null);
    }

    // Get coordinates for all places
    const placePromises = places.map(placeName =>
        getPlaceCoordinates(placeName, city)
    );

    Promise.all(placePromises)
        .then(coordinates => {
            if (coordinates.length === 0) return;

            // Add markers for all places
            coordinates.forEach((coord, index) => {
                const marker = addMarker(
                    new google.maps.LatLng(coord.lat, coord.lng),
                    `${index + 1}. ${places[index]}`,
                    'attraction'
                );

                // Add info window with place details
                const infoWindow = new google.maps.InfoWindow({
                    content: `
                        <div style="padding: 10px;">
                            <h4>${places[index]}</h4>
                            <p>Stop ${index + 1} of ${places.length}</p>
                            <p>Coordinates: ${coord.lat.toFixed(4)}, ${coord.lng.toFixed(4)}</p>
                        </div>
                    `
                });

                marker.addListener('click', () => {
                    if (window.currentInfoWindow) {
                        window.currentInfoWindow.close();
                    }
                    infoWindow.open(map, marker);
                    window.currentInfoWindow = infoWindow;
                });
            });

            // Create route if more than one place
            if (coordinates.length > 1) {
                createOptimizedRoute(coordinates, places);
            }

            // Fit map to show all markers
            const bounds = new google.maps.LatLngBounds();
            coordinates.forEach(coord => {
                bounds.extend(new google.maps.LatLng(coord.lat, coord.lng));
            });
            map.fitBounds(bounds);

            // Ensure minimum zoom level
            google.maps.event.addListenerOnce(map, 'bounds_changed', () => {
                if (map.getZoom() > 15) {
                    map.setZoom(15);
                }
            });
        })
        .catch(error => {
            console.error('Error showing optimized route:', error);
        });
}

// Get coordinates for a place (using geocoding)
async function getPlaceCoordinates(placeName, city) {
    return new Promise((resolve, reject) => {
        const geocoder = new google.maps.Geocoder();
        const address = `${placeName}, ${city}`;

        geocoder.geocode({ address: address }, (results, status) => {
            if (status === 'OK' && results[0]) {
                const location = results[0].geometry.location;
                resolve({
                    lat: location.lat(),
                    lng: location.lng()
                });
            } else {
                // Fallback to city center if place not found
                geocoder.geocode({ address: city }, (cityResults, cityStatus) => {
                    if (cityStatus === 'OK' && cityResults[0]) {
                        const location = cityResults[0].geometry.location;
                        resolve({
                            lat: location.lat(),
                            lng: location.lng()
                        });
                    } else {
                        reject(new Error(`Geocoding failed for ${placeName}`));
                    }
                });
            }
        });
    });
}

// Create optimized route between places
function createOptimizedRoute(coordinates, places) {
    if (!directionsService) {
        directionsService = new google.maps.DirectionsService();
    }

    if (!directionsRenderer) {
        directionsRenderer = new google.maps.DirectionsRenderer({
            suppressMarkers: true, // We'll use our custom markers
            polylineOptions: {
                strokeColor: '#667eea',
                strokeOpacity: 0.8,
                strokeWeight: 4
            }
        });
    }

    directionsRenderer.setMap(map);

    // Create waypoints (all places except first and last)
    const waypoints = coordinates.slice(1, -1).map(coord => ({
        location: new google.maps.LatLng(coord.lat, coord.lng),
        stopover: true
    }));

    const request = {
        origin: new google.maps.LatLng(coordinates[0].lat, coordinates[0].lng),
        destination: new google.maps.LatLng(coordinates[coordinates.length - 1].lat, coordinates[coordinates.length - 1].lng),
        waypoints: waypoints,
        travelMode: google.maps.TravelMode.DRIVING,
        optimizeWaypoints: false // We already have the optimized order
    };

    directionsService.route(request, (result, status) => {
        if (status === 'OK') {
            directionsRenderer.setDirections(result);

            // Calculate and display route information
            const route = result.routes[0];
            let totalDistance = 0;
            let totalDuration = 0;

            route.legs.forEach(leg => {
                totalDistance += leg.distance.value;
                totalDuration += leg.duration.value;
            });

            // Show route summary
            showRouteSummary(totalDistance, totalDuration, places.length);
        } else {
            console.error('Directions request failed:', status);
        }
    });
}

// Show route summary information
function showRouteSummary(distance, duration, placeCount) {
    const summaryDiv = document.getElementById('routeSummary') || createRouteSummaryDiv();

    const distanceKm = (distance / 1000).toFixed(1);
    const durationHours = Math.floor(duration / 3600);
    const durationMinutes = Math.floor((duration % 3600) / 60);

    summaryDiv.innerHTML = `
        <div class="route-summary-content">
            <h4><i class="fas fa-route"></i> Route Summary</h4>
            <div class="summary-stats">
                <div class="stat">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${placeCount} Places</span>
                </div>
                <div class="stat">
                    <i class="fas fa-road"></i>
                    <span>${distanceKm} km</span>
                </div>
                <div class="stat">
                    <i class="fas fa-clock"></i>
                    <span>${durationHours}h ${durationMinutes}m</span>
                </div>
            </div>
        </div>
    `;

    summaryDiv.style.display = 'block';
}

// Create route summary div
function createRouteSummaryDiv() {
    const summaryDiv = document.createElement('div');
    summaryDiv.id = 'routeSummary';
    summaryDiv.className = 'route-summary';

    // Insert after the map container
    const mapContainer = document.getElementById('map');
    if (mapContainer && mapContainer.parentNode) {
        mapContainer.parentNode.insertBefore(summaryDiv, mapContainer.nextSibling);
    }

    return summaryDiv;
}

// Initialize the map when the window loads
window.initMap = initMap;
window.showOptimizedRoute = showOptimizedRoute;
