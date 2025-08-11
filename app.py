from flask import Flask, render_template, request, jsonify, send_from_directory
import json
import os
import requests
from datetime import datetime, timedelta
import math
from itertools import permutations

try:
    from config import config
except ImportError:
    # Fallback configuration if config.py is not available
    class Config:
        GOOGLE_MAPS_API_KEY = os.environ.get('GOOGLE_MAPS_API_KEY', 'YOUR_GOOGLE_MAPS_API_KEY')

app = Flask(__name__)

# Load configuration
config_name = os.environ.get('FLASK_ENV', 'development')
try:
    app.config.from_object(config[config_name])
except (NameError, KeyError):
    app.config['GOOGLE_MAPS_API_KEY'] = Config.GOOGLE_MAPS_API_KEY

# Google Places API Configuration (keeping existing for backward compatibility)
GOOGLE_PLACES_API_KEY = 'AIzaSyC62wo52XfJDOBnJc6VAQDDbse3a-KKy-k'
GOOGLE_PLACES_BASE_URL = 'https://maps.googleapis.com/maps/api/place'

# Cache for API responses to reduce API calls
places_cache = {}
cities_cache = {}
route_cache = {}
weather_cache = {}

# Popular Indian cities for initial suggestions
POPULAR_CITIES = [
    {'name': 'Mumbai', 'state': 'Maharashtra', 'lat': 19.0760, 'lng': 72.8777},
    {'name': 'Delhi', 'state': 'Delhi', 'lat': 28.7041, 'lng': 77.1025},
    {'name': 'Bangalore', 'state': 'Karnataka', 'lat': 12.9716, 'lng': 77.5946},
    {'name': 'Hyderabad', 'state': 'Telangana', 'lat': 17.3850, 'lng': 78.4867},
    {'name': 'Chennai', 'state': 'Tamil Nadu', 'lat': 13.0827, 'lng': 80.2707},
    {'name': 'Kolkata', 'state': 'West Bengal', 'lat': 22.5726, 'lng': 88.3639},
    {'name': 'Pune', 'state': 'Maharashtra', 'lat': 18.5204, 'lng': 73.8567},
    {'name': 'Ahmedabad', 'state': 'Gujarat', 'lat': 23.0225, 'lng': 72.5714},
    {'name': 'Jaipur', 'state': 'Rajasthan', 'lat': 26.9124, 'lng': 75.7873},
    {'name': 'Goa', 'state': 'Goa', 'lat': 15.2993, 'lng': 74.1240},
    {'name': 'Kerala', 'state': 'Kerala', 'lat': 10.8505, 'lng': 76.2711},
    {'name': 'Varanasi', 'state': 'Uttar Pradesh', 'lat': 25.3176, 'lng': 82.9739}
]

# Default cost estimates for different city tiers
CITY_COST_TIERS = {
    'tier1': {
        'hotels': {'budget': 2500, 'mid': 6000, 'luxury': 18000},
        'food_per_day': 900,
        'transport_per_day': 600
    },
    'tier2': {
        'hotels': {'budget': 2000, 'mid': 5000, 'luxury': 15000},
        'food_per_day': 800,
        'transport_per_day': 500
    },
    'tier3': {
        'hotels': {'budget': 1500, 'mid': 4000, 'luxury': 12000},
        'food_per_day': 700,
        'transport_per_day': 400
    }
}

def get_city_tier(city_name):
    """Determine city tier based on city name"""
    tier1_cities = ['mumbai', 'delhi', 'bangalore', 'hyderabad', 'chennai', 'kolkata']
    tier2_cities = ['pune', 'ahmedabad', 'jaipur', 'goa', 'kerala']
    
    city_lower = city_name.lower()
    if city_lower in tier1_cities:
        return 'tier1'
    elif city_lower in tier2_cities:
        return 'tier2'
    else:
        return 'tier3'

def search_cities(query):
    """Search for cities using Google Places API"""
    cache_key = f"city_search_{query.lower()}"
    if cache_key in cities_cache:
        return cities_cache[cache_key]
    
    try:
        # Use Google Places API to search for cities
        url = f"{GOOGLE_PLACES_BASE_URL}/textsearch/json"
        params = {
            'query': f"{query}, India",
            'type': 'locality',
            'key': GOOGLE_PLACES_API_KEY,
            'language': 'en'
        }
        
        response = requests.get(url, params=params)
        data = response.json()
        
        if data['status'] == 'OK':
            cities = []
            for place in data['results'][:10]:  # Limit to 10 results
                city_info = {
                    'name': place['name'],
                    'formatted_address': place['formatted_address'],
                    'lat': place['geometry']['location']['lat'],
                    'lng': place['geometry']['location']['lng'],
                    'place_id': place['place_id']
                }
                cities.append(city_info)
            
            cities_cache[cache_key] = cities
            return cities
        else:
            # Fallback to popular cities if API fails
            return [city for city in POPULAR_CITIES if query.lower() in city['name'].lower()]
            
    except Exception as e:
        print(f"Error searching cities: {e}")
        # Fallback to popular cities
        return [city for city in POPULAR_CITIES if query.lower() in city['name'].lower()]

def get_tourist_places(city_name, lat=None, lng=None):
    """Get tourist places for a city using multiple data sources"""
    cache_key = f"places_{city_name.lower()}"
    if cache_key in places_cache:
        return places_cache[cache_key]
    
    try:
        # First, try to get places from our state-wise dataset
        dataset_places = get_places_by_city(city_name)
        enhanced_places = []
        
        for place in dataset_places:
            enhanced_place = enhance_place_data(place)
            enhanced_places.append(enhanced_place)
        
        # If we found places in our dataset, return them
        if enhanced_places:
            places_cache[cache_key] = enhanced_places
            return enhanced_places
        
        # If coordinates are not provided, search for the city first
        if lat is None or lng is None:
            cities = search_cities(city_name)
            if cities:
                lat = cities[0]['lat']
                lng = cities[0]['lng']
            else:
                return []
        
        # Try Google Places API first (if billing is enabled)
        places = try_google_places_api(city_name, lat, lng)
        
        # If Google Places API fails, try alternative sources
        if len(places) == 0:
            places = try_alternative_sources(city_name, lat, lng)
        
        # If still no places found, use fallback data
        if len(places) == 0:
            places = get_fallback_tourist_places(city_name)
        
        places_cache[cache_key] = places
        return places
        
    except Exception as e:
        print(f"Error getting tourist places: {e}")
        # Return fallback data on error
        return get_fallback_tourist_places(city_name)

def try_google_places_api(city_name, lat, lng):
    """Try to get places from Google Places API"""
    try:
        # Search for tourist attractions
        url = f"{GOOGLE_PLACES_BASE_URL}/nearbysearch/json"
        params = {
            'location': f"{lat},{lng}",
            'radius': 50000,  # 50km radius
            'type': 'tourist_attraction',
            'key': GOOGLE_PLACES_API_KEY,
            'language': 'en'
        }
        
        response = requests.get(url, params=params)
        data = response.json()
        
        places = []
        if data['status'] == 'OK':
            for place in data['results'][:15]:  # Limit to 15 places
                place_details = get_place_details(place['place_id'])
                
                category = 'Tourist Attraction'
                place_info = {
                    'name': place['name'],
                    'description': place.get('vicinity', 'Tourist attraction'),
                    'category': category,
                    'image': place_details.get('photo_url', get_category_image(category)),
                    'entry_fee': 0,
                    'best_time': 'Day time',
                    'rating': place.get('rating', 0),
                    'user_ratings_total': place.get('user_ratings_total', 0),
                    'lat': place['geometry']['location']['lat'],
                    'lng': place['geometry']['location']['lng'],
                    'place_id': place['place_id']
                }
                places.append(place_info)
        
        # Also search for landmarks and museums
        for place_type in ['landmark', 'museum']:
            params['type'] = place_type
            response = requests.get(url, params=params)
            data = response.json()
            
            if data['status'] == 'OK':
                for place in data['results'][:5]:  # Limit to 5 places per type
                    place_details = get_place_details(place['place_id'])
                    
                    category = place_type.title()
                    place_info = {
                        'name': place['name'],
                        'description': place.get('vicinity', f'{place_type.title()}'),
                        'category': category,
                        'image': place_details.get('photo_url', get_category_image(category)),
                        'entry_fee': 0,
                        'best_time': 'Day time',
                        'rating': place.get('rating', 0),
                        'user_ratings_total': place.get('user_ratings_total', 0),
                        'lat': place['geometry']['location']['lat'],
                        'lng': place['geometry']['location']['lng'],
                        'place_id': place['place_id']
                    }
                    places.append(place_info)
        
        return places
        
    except Exception as e:
        print(f"Google Places API error: {e}")
        return []

def try_alternative_sources(city_name, lat, lng):
    """Try alternative sources for tourist places data"""
    places = []
    
    # Try using OpenTripMap API (free tier available)
    try:
        places.extend(try_opentripmap_api(city_name, lat, lng))
    except Exception as e:
        print(f"OpenTripMap API error: {e}")
    
    # Try using Foursquare API (free tier available)
    try:
        places.extend(try_foursquare_api(city_name, lat, lng))
    except Exception as e:
        print(f"Foursquare API error: {e}")
    
    return places

def try_opentripmap_api(city_name, lat, lng):
    """Try to get places from OpenTripMap API"""
    try:
        # OpenTripMap API (free, no key required for basic usage)
        url = "https://opentripmap-places-v1.p.rapidapi.com/en/places/radius"
        params = {
            'radius': '50000',
            'lon': str(lng),
            'lat': str(lat),
            'kinds': 'cultural,historic,architecture,interesting_places'
        }
        
        response = requests.get(url, params=params)
        data = response.json()
        
        places = []
        if 'features' in data:
            for feature in data['features'][:15]:  # Limit to 15 places
                properties = feature.get('properties', {})
                geometry = feature.get('geometry', {})
                
                category = get_category_from_kinds(properties.get('kinds', ''))
                place_info = {
                    'name': properties.get('name', 'Tourist Attraction'),
                    'description': properties.get('kinds', 'Tourist attraction').replace('_', ' ').title(),
                    'category': category,
                    'image': get_category_image(category),
                    'entry_fee': 0,
                    'best_time': 'Day time',
                    'rating': 4.0,
                    'user_ratings_total': 1000,
                    'lat': geometry.get('coordinates', [0, 0])[1],
                    'lng': geometry.get('coordinates', [0, 0])[0],
                    'place_id': properties.get('xid', '')
                }
                places.append(place_info)
        
        return places
        
    except Exception as e:
        print(f"OpenTripMap API error: {e}")
        return []

def try_foursquare_api(city_name, lat, lng):
    """Try to get places from Foursquare API"""
    try:
        # Foursquare API (requires API key but has free tier)
        # For now, return empty list as it requires API key setup
        return []
        
    except Exception as e:
        print(f"Foursquare API error: {e}")
        return []

def get_category_from_kinds(kinds):
    """Convert OpenTripMap kinds to readable categories"""
    if 'historic' in kinds:
        return 'Heritage'
    elif 'cultural' in kinds:
        return 'Cultural'
    elif 'architecture' in kinds:
        return 'Architecture'
    elif 'museum' in kinds:
        return 'Museum'
    elif 'castle' in kinds:
        return 'Castle'
    elif 'temple' in kinds:
        return 'Religious'
    elif 'park' in kinds:
        return 'Nature'
    else:
        return 'Attraction'

def get_category_image(category):
    """Get appropriate fallback image based on place category"""
    category_images = {
        'Heritage': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop&auto=format',
        'Monument': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format',
        'Beach': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop&auto=format',
        'Nature': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop&auto=format',
        'Religious': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop&auto=format',
        'Shopping': 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop&auto=format',
        'Modern': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format',
        'Scenic': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop&auto=format',
        'Tourist Attraction': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format',
        'Landmark': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format',
        'Museum': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop&auto=format'
    }

    return category_images.get(category, 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&auto=format')

def get_fallback_tourist_places(city_name):
    """Provide fallback tourist places data for major Indian cities"""
    city_lower = city_name.lower()

    fallback_places = {
        'mumbai': [
            {
                'name': 'Gateway of India',
                'description': 'Historic monument and popular tourist attraction',
                'category': 'Monument',
                'image': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Evening for sunset views',
                'rating': 4.5,
                'user_ratings_total': 15000,
                'lat': 18.9217,
                'lng': 72.8347
            },
            {
                'name': 'Marine Drive',
                'description': 'Famous curved boulevard along the coast',
                'category': 'Scenic',
                'image': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Evening for the Queen\'s Necklace view',
                'rating': 4.3,
                'user_ratings_total': 12000,
                'lat': 18.9433,
                'lng': 72.8233
            },
            {
                'name': 'Juhu Beach',
                'description': 'One of the most famous beaches in Mumbai',
                'category': 'Beach',
                'image': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Morning or evening',
                'rating': 4.1,
                'user_ratings_total': 8000,
                'lat': 19.0996,
                'lng': 72.8347
            },
            {
                'name': 'Elephanta Caves',
                'description': 'Ancient cave temples dedicated to Shiva',
                'category': 'Heritage',
                'image': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
                'entry_fee': 40,
                'best_time': 'Morning to avoid crowds',
                'rating': 4.2,
                'user_ratings_total': 6000,
                'lat': 18.9633,
                'lng': 72.9315
            },
            {
                'name': 'Colaba Causeway',
                'description': 'Famous shopping street and tourist hub',
                'category': 'Shopping',
                'image': 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Afternoon for shopping',
                'rating': 4.0,
                'user_ratings_total': 5000,
                'lat': 18.9147,
                'lng': 72.8317
            }
        ],
        'delhi': [
            {
                'name': 'Red Fort',
                'description': 'Historic fort and UNESCO World Heritage Site',
                'category': 'Heritage',
                'image': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
                'entry_fee': 35,
                'best_time': 'Morning to avoid heat',
                'rating': 4.4,
                'user_ratings_total': 18000,
                'lat': 28.6562,
                'lng': 77.2410
            },
            {
                'name': 'Qutub Minar',
                'description': 'Tallest brick minaret in the world',
                'category': 'Monument',
                'image': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
                'entry_fee': 30,
                'best_time': 'Early morning or evening',
                'rating': 4.2,
                'user_ratings_total': 14000,
                'lat': 28.5245,
                'lng': 77.1855
            },
            {
                'name': 'India Gate',
                'description': 'War memorial and national monument',
                'category': 'Monument',
                'image': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Evening for lighting',
                'rating': 4.3,
                'user_ratings_total': 16000,
                'lat': 28.6129,
                'lng': 77.2295
            },
            {
                'name': 'Humayun\'s Tomb',
                'description': 'Mughal emperor\'s tomb and garden',
                'category': 'Heritage',
                'image': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
                'entry_fee': 30,
                'best_time': 'Morning for photography',
                'rating': 4.1,
                'user_ratings_total': 8000,
                'lat': 28.5931,
                'lng': 77.2506
            },
            {
                'name': 'Lotus Temple',
                'description': 'Bahá\'í House of Worship',
                'category': 'Religious',
                'image': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Morning for peace',
                'rating': 4.3,
                'user_ratings_total': 12000,
                'lat': 28.5535,
                'lng': 77.2588
            }
        ],
        'bangalore': [
            {
                'name': 'Lalbagh Botanical Garden',
                'description': 'Famous botanical garden with glass house',
                'category': 'Nature',
                'image': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
                'entry_fee': 20,
                'best_time': 'Morning for flowers',
                'rating': 4.2,
                'user_ratings_total': 9000,
                'lat': 12.9507,
                'lng': 77.5848
            },
            {
                'name': 'Cubbon Park',
                'description': 'Historic park in the heart of the city',
                'category': 'Nature',
                'image': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Morning or evening',
                'rating': 4.1,
                'user_ratings_total': 7000,
                'lat': 12.9716,
                'lng': 77.5946
            },
            {
                'name': 'Bangalore Palace',
                'description': 'Royal palace with Tudor architecture',
                'category': 'Heritage',
                'image': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
                'entry_fee': 230,
                'best_time': 'Morning for tours',
                'rating': 4.0,
                'user_ratings_total': 5000,
                'lat': 12.9981,
                'lng': 77.5913
            },
            {
                'name': 'Vidhana Soudha',
                'description': 'State legislature building',
                'category': 'Modern',
                'image': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Evening for lighting',
                'rating': 4.0,
                'user_ratings_total': 4000,
                'lat': 12.9791,
                'lng': 77.5913
            },
            {
                'name': 'Commercial Street',
                'description': 'Famous shopping district',
                'category': 'Shopping',
                'image': 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Afternoon for shopping',
                'rating': 3.9,
                'user_ratings_total': 3000,
                'lat': 12.9789,
                'lng': 77.5917
            }
        ],
        'goa': [
            {
                'name': 'Calangute Beach',
                'description': 'Queen of Beaches, popular tourist spot',
                'category': 'Beach',
                'image': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Morning or evening',
                'rating': 4.3,
                'user_ratings_total': 12000,
                'lat': 15.5439,
                'lng': 73.7553
            },
            {
                'name': 'Basilica of Bom Jesus',
                'description': 'UNESCO World Heritage Site church',
                'category': 'Religious',
                'image': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Morning for mass',
                'rating': 4.4,
                'user_ratings_total': 8000,
                'lat': 15.5007,
                'lng': 73.9112
            },
            {
                'name': 'Fort Aguada',
                'description': '17th-century Portuguese fort',
                'category': 'Heritage',
                'image': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
                'entry_fee': 25,
                'best_time': 'Evening for sunset',
                'rating': 4.2,
                'user_ratings_total': 6000,
                'lat': 15.4927,
                'lng': 73.7737
            },
            {
                'name': 'Dudhsagar Falls',
                'description': 'Four-tiered waterfall',
                'category': 'Nature',
                'image': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
                'entry_fee': 20,
                'best_time': 'Monsoon season',
                'rating': 4.5,
                'user_ratings_total': 7000,
                'lat': 15.3147,
                'lng': 74.3147
            },
            {
                'name': 'Anjuna Flea Market',
                'description': 'Famous Wednesday flea market',
                'category': 'Shopping',
                'image': 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Wednesday afternoon',
                'rating': 4.0,
                'user_ratings_total': 4000,
                'lat': 15.5633,
                'lng': 73.7397
            }
        ],
        'chennai': [
            {
                'name': 'Marina Beach',
                'description': 'Second longest urban beach in the world',
                'category': 'Beach',
                'image': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Evening for sunset',
                'rating': 4.2,
                'user_ratings_total': 10000,
                'lat': 13.0827,
                'lng': 80.2707
            },
            {
                'name': 'Kapaleeshwarar Temple',
                'description': 'Ancient Shiva temple with Dravidian architecture',
                'category': 'Religious',
                'image': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Morning for prayers',
                'rating': 4.3,
                'user_ratings_total': 8000,
                'lat': 13.0327,
                'lng': 80.2707
            },
            {
                'name': 'Fort St. George',
                'description': 'First English fortress in India',
                'category': 'Heritage',
                'image': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
                'entry_fee': 15,
                'best_time': 'Morning for tours',
                'rating': 4.1,
                'user_ratings_total': 5000,
                'lat': 13.0827,
                'lng': 80.2707
            }
        ],
        'kolkata': [
            {
                'name': 'Victoria Memorial',
                'description': 'Marble palace and museum',
                'category': 'Heritage',
                'image': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
                'entry_fee': 30,
                'best_time': 'Evening for lighting',
                'rating': 4.4,
                'user_ratings_total': 12000,
                'lat': 22.5448,
                'lng': 88.3426
            },
            {
                'name': 'Howrah Bridge',
                'description': 'Iconic cantilever bridge over Hooghly River',
                'category': 'Modern',
                'image': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Evening for views',
                'rating': 4.2,
                'user_ratings_total': 9000,
                'lat': 22.5958,
                'lng': 88.2636
            },
            {
                'name': 'Dakshineswar Kali Temple',
                'description': 'Famous temple on the banks of Hooghly',
                'category': 'Religious',
                'image': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Morning for darshan',
                'rating': 4.3,
                'user_ratings_total': 7000,
                'lat': 22.6558,
                'lng': 88.3576
            }
        ],
        'hyderabad': [
            {
                'name': 'Charminar',
                'description': 'Iconic monument and mosque',
                'category': 'Monument',
                'image': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop',
                'entry_fee': 5,
                'best_time': 'Evening for lighting',
                'rating': 4.3,
                'user_ratings_total': 15000,
                'lat': 17.3616,
                'lng': 78.4747
            },
            {
                'name': 'Golconda Fort',
                'description': 'Ancient fort and citadel',
                'category': 'Heritage',
                'image': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=300&fit=crop',
                'entry_fee': 25,
                'best_time': 'Evening for sound and light show',
                'rating': 4.2,
                'user_ratings_total': 8000,
                'lat': 17.3833,
                'lng': 78.4011
            },
            {
                'name': 'Hussain Sagar',
                'description': 'Heart-shaped lake with Buddha statue',
                'category': 'Nature',
                'image': 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
                'entry_fee': 0,
                'best_time': 'Evening for boat ride',
                'rating': 4.1,
                'user_ratings_total': 6000,
                'lat': 17.4239,
                'lng': 78.4738
            }
        ]
    }
    
    city_lower = city_name.lower()
    return fallback_places.get(city_lower, [
        {
            'name': f'Popular Attractions in {city_name}',
            'description': 'Discover the best tourist spots in this city',
            'category': 'Attraction',
            'image': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop',
            'entry_fee': 0,
            'best_time': 'Day time',
            'rating': 4.0,
            'user_ratings_total': 1000,
            'lat': 0,
            'lng': 0
        }
    ])

def get_place_details(place_id):
    """Get detailed information about a specific place"""
    try:
        url = f"{GOOGLE_PLACES_BASE_URL}/details/json"
        params = {
            'place_id': place_id,
            'fields': 'photos,formatted_phone_number,website,opening_hours,price_level',
            'key': GOOGLE_PLACES_API_KEY
        }

        response = requests.get(url, params=params)
        data = response.json()

        if data['status'] == 'OK' and 'result' in data:
            result = data['result']

            # Get photo URL if available
            photo_url = None
            if 'photos' in result and result['photos']:
                try:
                    photo_reference = result['photos'][0]['photo_reference']
                    photo_url = f"https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference={photo_reference}&key={GOOGLE_PLACES_API_KEY}"
                except Exception as e:
                    print(f"Error constructing photo URL: {e}")
                    photo_url = None

            return {
                'photo_url': photo_url,
                'phone': result.get('formatted_phone_number'),
                'website': result.get('website'),
                'opening_hours': result.get('opening_hours'),
                'price_level': result.get('price_level')
            }
        else:
            print(f"Google Places API error: {data.get('status', 'Unknown error')}")

        return {}

    except Exception as e:
        print(f"Error getting place details: {e}")
        return {}

# Load state-wise places data
def load_state_places_data():
    """Load the state-wise places data from JSON file"""
    try:
        with open('state_wise_places.json', 'r', encoding='utf-8') as file:
            return json.load(file)
    except Exception as e:
        print(f"Error loading state places data: {e}")
        return {}

# Load the data once at startup
STATE_PLACES_DATA = load_state_places_data()

def get_states_list():
    """Get list of all available states"""
    return list(STATE_PLACES_DATA.keys())

def get_places_by_state(state_name):
    """Get all places for a specific state"""
    return STATE_PLACES_DATA.get(state_name, [])

def search_places_by_state(state_name, query=""):
    """Search places within a specific state"""
    places = get_places_by_state(state_name)
    if not query:
        return places
    
    query_lower = query.lower()
    filtered_places = []
    
    for place in places:
        if (query_lower in place.get('name', '').lower() or 
            query_lower in place.get('description', '').lower() or
            query_lower in place.get('city', '').lower()):
            filtered_places.append(place)
    
    return filtered_places

def get_places_by_city(city_name):
    """Get all places for a specific city across all states"""
    matching_places = []
    
    for state, places in STATE_PLACES_DATA.items():
        for place in places:
            if place.get('city', '').lower() == city_name.lower():
                place['state'] = state  # Add state information
                matching_places.append(place)
    
    return matching_places

def enhance_place_data(place_data):
    """Enhance place data with additional information"""
    enhanced_place = {
        'name': place_data.get('name', ''),
        'city': place_data.get('city', ''),
        'description': place_data.get('description', ''),
        'image': place_data.get('image', 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop'),
        'nearby_hotels': place_data.get('nearby_hotels', ''),
        'category': determine_place_category(place_data.get('name', ''), place_data.get('description', '')),
        'entry_fee': 0,  # Default, can be enhanced later
        'best_time': 'Day time',  # Default, can be enhanced later
        'rating': 4.0,  # Default rating
        'user_ratings_total': 1000,  # Default
        'lat': 0,  # Will be populated if coordinates are available
        'lng': 0
    }
    return enhanced_place

def determine_place_category(name, description):
    """Determine the category of a place based on its name and description"""
    name_lower = name.lower()
    desc_lower = description.lower()
    
    # Religious places
    if any(word in name_lower or word in desc_lower for word in ['temple', 'mosque', 'church', 'gurudwara', 'monastery', 'shrine']):
        return 'Religious'
    
    # Heritage and historical
    elif any(word in name_lower or word in desc_lower for word in ['fort', 'palace', 'monument', 'heritage', 'historical', 'ancient', 'ruins']):
        return 'Heritage'
    
    # Nature and parks
    elif any(word in name_lower or word in desc_lower for word in ['park', 'garden', 'forest', 'wildlife', 'sanctuary', 'falls', 'lake', 'river']):
        return 'Nature'
    
    # Beaches
    elif any(word in name_lower or word in desc_lower for word in ['beach', 'coast', 'shore']):
        return 'Beach'
    
    # Museums and cultural
    elif any(word in name_lower or word in desc_lower for word in ['museum', 'gallery', 'art', 'cultural', 'theatre']):
        return 'Cultural'
    
    # Shopping and markets
    elif any(word in name_lower or word in desc_lower for word in ['market', 'mall', 'shopping', 'bazaar']):
        return 'Shopping'
    
    # Modern attractions
    elif any(word in name_lower or word in desc_lower for word in ['tower', 'bridge', 'skyscraper', 'modern']):
        return 'Modern'
    
    else:
        return 'Attraction'

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/plan-trip')
def plan_trip():
    # Get destination from query parameter if provided
    destination = request.args.get('destination', '')
    return render_template('plan_trip.html', destination=destination)

@app.route('/explore-places')
def explore_places():
    # Get state filter from query parameter if provided
    state = request.args.get('state', '')
    return render_template('explore_places.html', state=state)

@app.route('/explore-state/<state_name>')
def explore_state(state_name):
    # State exploration page with tourist places, weather, and maps
    return render_template('explore_state.html', state_name=state_name)

@app.route('/trip-planner')
def trip_planner():
    # Advanced trip planning interface with Google Maps and Weather integration
    google_maps_api_key = app.config.get('GOOGLE_MAPS_API_KEY', 'YOUR_GOOGLE_MAPS_API_KEY')
    openweather_api_key = app.config.get('OPENWEATHER_API_KEY', 'YOUR_OPENWEATHER_API_KEY')
    return render_template('trip_planner.html',
                         google_maps_api_key=google_maps_api_key,
                         openweather_api_key=openweather_api_key)

@app.route('/test-apis')
def test_apis():
    return send_from_directory('.', 'test_map.html')

# Route Optimization Functions
def calculate_distance(lat1, lon1, lat2, lon2):
    """Calculate distance between two points using Haversine formula"""
    R = 6371  # Earth's radius in kilometers

    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lon = math.radians(lon2 - lon1)

    a = math.sin(delta_lat/2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon/2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))

    return R * c

def get_place_coordinates(place_name, city_name):
    """Get coordinates for a place using multiple geocoding sources"""
    try:
        # Try cache first
        cache_key = f"{place_name}_{city_name}"
        if cache_key in route_cache:
            return route_cache[cache_key]

        # Try free geocoding services first
        coords = try_free_geocoding(place_name, city_name)
        if coords:
            route_cache[cache_key] = coords
            return coords

        # Try Google Geocoding API as fallback
        coords = try_google_geocoding(place_name, city_name)
        if coords:
            route_cache[cache_key] = coords
            return coords

        # Use predefined coordinates for popular places
        coords = get_predefined_coordinates(place_name, city_name)
        if coords:
            route_cache[cache_key] = coords
            return coords

        # Final fallback: return approximate city center coordinates
        city_coords = get_city_coordinates(city_name)
        return city_coords

    except Exception as e:
        print(f"Error getting coordinates for {place_name}: {e}")
        return get_city_coordinates(city_name)

def try_free_geocoding(place_name, city_name):
    """Try free geocoding services"""
    try:
        # Use Nominatim (OpenStreetMap) - free geocoding service
        nominatim_url = "https://nominatim.openstreetmap.org/search"
        params = {
            'q': f"{place_name}, {city_name}, India",
            'format': 'json',
            'limit': 1
        }
        headers = {
            'User-Agent': 'Smart-Yatra-Planner/1.0'
        }

        response = requests.get(nominatim_url, params=params, headers=headers)
        data = response.json()

        if data and len(data) > 0:
            result = data[0]
            coords = {
                'lat': float(result['lat']),
                'lng': float(result['lon'])
            }
            return coords

        return None

    except Exception as e:
        print(f"Free geocoding failed for {place_name}: {e}")
        return None

def try_google_geocoding(place_name, city_name):
    """Try Google Geocoding API"""
    try:
        geocoding_url = "https://maps.googleapis.com/maps/api/geocode/json"
        params = {
            'address': f"{place_name}, {city_name}",
            'key': GOOGLE_PLACES_API_KEY
        }

        response = requests.get(geocoding_url, params=params)
        data = response.json()

        if data['status'] == 'OK' and data['results']:
            location = data['results'][0]['geometry']['location']
            coords = {'lat': location['lat'], 'lng': location['lng']}
            return coords

        return None

    except Exception as e:
        print(f"Google geocoding failed for {place_name}: {e}")
        return None

def get_predefined_coordinates(place_name, city_name):
    """Get coordinates for popular tourist places"""
    # Predefined coordinates for popular tourist places
    popular_places = {
        # Mumbai
        'Gateway of India': {'lat': 18.9220, 'lng': 72.8347},
        'Marine Drive': {'lat': 18.9439, 'lng': 72.8234},
        'Chhatrapati Shivaji Terminus': {'lat': 18.9401, 'lng': 72.8352},
        'Elephanta Caves': {'lat': 18.9633, 'lng': 72.9315},
        'Juhu Beach': {'lat': 19.0990, 'lng': 72.8265},

        # Delhi
        'Red Fort': {'lat': 28.6562, 'lng': 77.2410},
        'India Gate': {'lat': 28.6129, 'lng': 77.2295},
        'Qutub Minar': {'lat': 28.5245, 'lng': 77.1855},
        'Lotus Temple': {'lat': 28.5535, 'lng': 77.2588},
        'Humayun Tomb': {'lat': 28.5933, 'lng': 77.2507},

        # Jaipur
        'Hawa Mahal': {'lat': 26.9239, 'lng': 75.8267},
        'City Palace': {'lat': 26.9255, 'lng': 75.8235},
        'Amber Fort': {'lat': 26.9855, 'lng': 75.8513},
        'Jantar Mantar': {'lat': 26.9246, 'lng': 75.8249},

        # Agra
        'Taj Mahal': {'lat': 27.1751, 'lng': 78.0421},
        'Agra Fort': {'lat': 27.1795, 'lng': 78.0211},
        'Fatehpur Sikri': {'lat': 27.0945, 'lng': 77.6619},

        # Goa
        'Baga Beach': {'lat': 15.5557, 'lng': 73.7516},
        'Calangute Beach': {'lat': 15.5438, 'lng': 73.7553},
        'Basilica of Bom Jesus': {'lat': 15.5007, 'lng': 73.9115},

        # Kerala
        'Backwaters': {'lat': 9.4981, 'lng': 76.3388},
        'Munnar': {'lat': 10.0889, 'lng': 77.0595},
        'Fort Kochi': {'lat': 9.9654, 'lng': 76.2424},

        # Rajasthan
        'Udaipur City Palace': {'lat': 24.5764, 'lng': 73.6838},
        'Jaisalmer Fort': {'lat': 26.9157, 'lng': 70.9083},
        'Mehrangarh Fort': {'lat': 26.2970, 'lng': 73.0187},

        # Karnataka
        'Mysore Palace': {'lat': 12.3051, 'lng': 76.6551},
        'Hampi': {'lat': 15.3350, 'lng': 76.4600},
        'Coorg': {'lat': 12.3375, 'lng': 75.8069}
    }

    # Try exact match first
    if place_name in popular_places:
        return popular_places[place_name]

    # Try partial match
    for place, coords in popular_places.items():
        if place_name.lower() in place.lower() or place.lower() in place_name.lower():
            return coords

    return None

def get_city_coordinates(city_name):
    """Get coordinates for a city"""
    # This is a simplified version - in production, you'd use a proper geocoding service
    city_coords = {
        'Mumbai': {'lat': 19.0760, 'lng': 72.8777},
        'Delhi': {'lat': 28.7041, 'lng': 77.1025},
        'Bangalore': {'lat': 12.9716, 'lng': 77.5946},
        'Chennai': {'lat': 13.0827, 'lng': 80.2707},
        'Kolkata': {'lat': 22.5726, 'lng': 88.3639},
        'Hyderabad': {'lat': 17.3850, 'lng': 78.4867},
        'Pune': {'lat': 18.5204, 'lng': 73.8567},
        'Ahmedabad': {'lat': 23.0225, 'lng': 72.5714},
        'Jaipur': {'lat': 26.9124, 'lng': 75.7873},
        'Goa': {'lat': 15.2993, 'lng': 74.1240},
        'Agra': {'lat': 27.1767, 'lng': 78.0081},
        'Varanasi': {'lat': 25.3176, 'lng': 82.9739}
    }

    return city_coords.get(city_name, {'lat': 20.5937, 'lng': 78.9629})  # Default to India center

def optimize_route(places, city_name, start_location=None):
    """Optimize the route for visiting multiple places"""
    if len(places) <= 1:
        return places

    try:
        # Get coordinates for all places
        place_coords = []
        for place in places:
            coords = get_place_coordinates(place, city_name)
            place_coords.append({
                'name': place,
                'lat': coords['lat'],
                'lng': coords['lng']
            })

        # If we have a start location, use it; otherwise use the first place
        if start_location:
            start_coords = start_location
        else:
            start_coords = place_coords[0]

        # For small number of places, use brute force optimization
        if len(place_coords) <= 8:
            return optimize_route_brute_force(place_coords, start_coords)
        else:
            # For larger sets, use nearest neighbor heuristic
            return optimize_route_nearest_neighbor(place_coords, start_coords)

    except Exception as e:
        print(f"Error optimizing route: {e}")
        return places

def optimize_route_brute_force(place_coords, start_coords):
    """Optimize route using brute force for small sets"""
    if len(place_coords) <= 1:
        return [p['name'] for p in place_coords]

    min_distance = float('inf')
    best_route = None

    # Try all permutations
    for perm in permutations(place_coords):
        total_distance = 0
        current_pos = start_coords

        for place in perm:
            distance = calculate_distance(
                current_pos['lat'], current_pos['lng'],
                place['lat'], place['lng']
            )
            total_distance += distance
            current_pos = place

        if total_distance < min_distance:
            min_distance = total_distance
            best_route = perm

    return [place['name'] for place in best_route] if best_route else [p['name'] for p in place_coords]

def optimize_route_nearest_neighbor(place_coords, start_coords):
    """Optimize route using nearest neighbor heuristic"""
    if len(place_coords) <= 1:
        return [p['name'] for p in place_coords]

    unvisited = place_coords.copy()
    route = []
    current_pos = start_coords

    while unvisited:
        # Find nearest unvisited place
        min_distance = float('inf')
        nearest_place = None
        nearest_index = -1

        for i, place in enumerate(unvisited):
            distance = calculate_distance(
                current_pos['lat'], current_pos['lng'],
                place['lat'], place['lng']
            )
            if distance < min_distance:
                min_distance = distance
                nearest_place = place
                nearest_index = i

        if nearest_place:
            route.append(nearest_place['name'])
            current_pos = nearest_place
            unvisited.pop(nearest_index)

    return route

@app.route('/api/search-cities')
def api_search_cities():
    """API endpoint to search for cities"""
    query = request.args.get('q', '')
    if not query or len(query) < 2:
        return jsonify({'cities': POPULAR_CITIES})
    
    cities = search_cities(query)
    return jsonify({'cities': cities})

@app.route('/api/get-tourist-places')
def api_get_tourist_places():
    """API endpoint to get tourist places for a city"""
    city = request.args.get('city', '')
    lat = request.args.get('lat')
    lng = request.args.get('lng')
    
    if not city:
        return jsonify({'error': 'City parameter is required'}), 400
    
    places = get_tourist_places(city, float(lat) if lat else None, float(lng) if lng else None)
    return jsonify({'places': places})

@app.route('/api/get-city-costs')
def api_get_city_costs():
    """API endpoint to get cost estimates for a city"""
    city = request.args.get('city', '')
    if not city:
        return jsonify({'error': 'City parameter is required'}), 400
    
    tier = get_city_tier(city)
    costs = CITY_COST_TIERS[tier]
    return jsonify({'costs': costs})

@app.route('/api/get-states')
def api_get_states():
    """API endpoint to get list of all available states"""
    return jsonify({'states': get_states_list()})

@app.route('/api/get-places-by-state')
def api_get_places_by_state():
    """API endpoint to get all places for a specific state"""
    state_name = request.args.get('state', '')
    if not state_name:
        return jsonify({'error': 'State parameter is required'}), 400

    places = get_places_by_state(state_name)
    return jsonify({'places': places})

@app.route('/api/optimize-route', methods=['POST'])
def api_optimize_route():
    """API endpoint to optimize route for multiple places"""
    try:
        data = request.get_json()
        places = data.get('places', [])
        city_name = data.get('city', '')
        start_location = data.get('startLocation')

        if not places or not city_name:
            return jsonify({'error': 'Places and city are required'}), 400

        optimized_route = optimize_route(places, city_name, start_location)

        # Get detailed information for each place in the optimized order
        route_details = []
        for place_name in optimized_route:
            coords = get_place_coordinates(place_name, city_name)
            route_details.append({
                'name': place_name,
                'coordinates': coords,
                'estimatedTime': 2  # Default 2 hours per place
            })

        return jsonify({
            'success': True,
            'optimizedRoute': optimized_route,
            'routeDetails': route_details,
            'totalPlaces': len(optimized_route)
        })

    except Exception as e:
        print(f"Error optimizing route: {e}")
        return jsonify({'error': 'Failed to optimize route'}), 500

@app.route('/api/search-places-by-state')
def api_search_places_by_state():
    """API endpoint to search places within a specific state"""
    state_name = request.args.get('state', '')
    query = request.args.get('q', '')
    
    if not state_name:
        return jsonify({'error': 'State parameter is required'}), 400
    
    places = search_places_by_state(state_name, query)
    return jsonify({'places': places})

@app.route('/api/get-places-by-city')
def api_get_places_by_city():
    """API endpoint to get all places for a specific city across all states"""
    city_name = request.args.get('city', '')
    if not city_name:
        return jsonify({'error': 'City parameter is required'}), 400
    
    places = get_places_by_city(city_name)
    return jsonify({'places': places})

@app.route('/calculate', methods=['POST'])
def calculate():
    try:
        data = request.get_json()
        travel_type = data.get('travelType', 'single')
        members = int(data.get('members', 1))
        destination = data.get('destination', '')
        hotel_type = data.get('hotelType', 'mid')
        duration = int(data.get('duration', 3))
        selected_places = data.get('selectedPlaces', [])
        
        if not destination:
            return jsonify({'error': 'Destination is required'}), 400
        
        # Get cost estimates for the destination
        tier = get_city_tier(destination)
        costs = CITY_COST_TIERS[tier]
        
        # Calculate costs
        hotel_cost_per_day = costs['hotels'][hotel_type]
        food_cost_per_day = costs['food_per_day']
        transport_cost_per_day = costs['transport_per_day']
        
        # Calculate total costs
        total_hotel = hotel_cost_per_day * duration * members
        total_food = food_cost_per_day * duration * members
        total_transport = transport_cost_per_day * duration * members
        
        # Calculate tourist places cost (estimated average of ₹200 per place per person)
        places_cost = len(selected_places) * 200 * members
        
        # Apply family discount
        if travel_type == 'family' and members >= 2:
            discount = 0.15  # 15% discount for families
            total_hotel *= (1 - discount)
            total_food *= (1 - discount)
            total_transport *= (1 - discount)
            places_cost *= (1 - discount)
        
        total_cost = total_hotel + total_food + total_transport + places_cost
        per_person_cost = total_cost / members
        
        return jsonify({
            'success': True,
            'costs': {
                'hotel': round(total_hotel),
                'food': round(total_food),
                'transport': round(total_transport),
                'places': round(places_cost),
                'total': round(total_cost),
                'perPerson': round(per_person_cost)
            },
            'tripDetails': {
                'destination': destination,
                'duration': duration,
                'members': members,
                'travelType': travel_type,
                'hotelType': hotel_type,
                'selectedPlaces': selected_places
            }
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/get_weather')
def get_weather():
    try:
        city = request.args.get('city')
        if not city:
            return jsonify({'error': 'City parameter is required'}), 400

        # Use the provided API key
        api_key = 'ede772b824b5618775e12853d1d37d53'

        # Make request to OpenWeatherMap API
        base_url = 'http://api.openweathermap.org/data/2.5/weather'
        params = {
            'q': city,
            'appid': api_key,
            'units': 'metric'  # Get temperature in Celsius
        }

        response = requests.get(base_url, params=params)
        data = response.json()

        # Check for API errors
        if response.status_code != 200:
            error_msg = data.get('message', 'Failed to fetch weather data')
            return jsonify({'error': error_msg}), response.status_code

        return jsonify(data)

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/get-weather-forecast')
def api_get_weather_forecast():
    """API endpoint to get weather forecast for multiple days"""
    try:
        city = request.args.get('city')
        days = int(request.args.get('days', 5))  # Default 5 days

        if not city:
            return jsonify({'error': 'City parameter is required'}), 400

        # Check cache first
        cache_key = f"{city}_{days}"
        if cache_key in weather_cache:
            cached_data = weather_cache[cache_key]
            # Check if cache is still valid (1 hour)
            if datetime.now() - cached_data['timestamp'] < timedelta(hours=1):
                return jsonify(cached_data['data'])

        # Use the provided API key
        api_key = 'ede772b824b5618775e12853d1d37d53'

        # Make request to OpenWeatherMap 5-day forecast API
        base_url = 'http://api.openweathermap.org/data/2.5/forecast'
        params = {
            'q': city,
            'appid': api_key,
            'units': 'metric',
            'cnt': days * 8  # 8 forecasts per day (every 3 hours)
        }

        response = requests.get(base_url, params=params)
        data = response.json()

        # Check for API errors
        if response.status_code != 200:
            error_msg = data.get('message', 'Failed to fetch weather forecast')
            return jsonify({'error': error_msg}), response.status_code

        # Process forecast data to get daily summaries
        daily_forecasts = process_weather_forecast(data)

        result = {
            'city': data['city']['name'],
            'country': data['city']['country'],
            'forecasts': daily_forecasts[:days]
        }

        # Cache the result
        weather_cache[cache_key] = {
            'data': result,
            'timestamp': datetime.now()
        }

        return jsonify(result)

    except Exception as e:
        print(f"Error getting weather forecast: {e}")
        return jsonify({'error': str(e)}), 500

def process_weather_forecast(forecast_data):
    """Process 5-day forecast data into daily summaries"""
    daily_data = {}

    for item in forecast_data['list']:
        date = datetime.fromtimestamp(item['dt']).strftime('%Y-%m-%d')

        if date not in daily_data:
            daily_data[date] = {
                'date': date,
                'temperatures': [],
                'conditions': [],
                'humidity': [],
                'wind_speed': [],
                'descriptions': []
            }

        daily_data[date]['temperatures'].append(item['main']['temp'])
        daily_data[date]['conditions'].append(item['weather'][0]['main'])
        daily_data[date]['humidity'].append(item['main']['humidity'])
        daily_data[date]['wind_speed'].append(item['wind']['speed'])
        daily_data[date]['descriptions'].append(item['weather'][0]['description'])

    # Create daily summaries
    daily_forecasts = []
    for date, data in daily_data.items():
        # Get most common condition
        most_common_condition = max(set(data['conditions']), key=data['conditions'].count)
        most_common_description = max(set(data['descriptions']), key=data['descriptions'].count)

        daily_forecast = {
            'date': date,
            'day': datetime.strptime(date, '%Y-%m-%d').strftime('%A'),
            'temp_min': round(min(data['temperatures'])),
            'temp_max': round(max(data['temperatures'])),
            'temp_avg': round(sum(data['temperatures']) / len(data['temperatures'])),
            'condition': most_common_condition,
            'description': most_common_description,
            'humidity': round(sum(data['humidity']) / len(data['humidity'])),
            'wind_speed': round(sum(data['wind_speed']) / len(data['wind_speed']), 1)
        }
        daily_forecasts.append(daily_forecast)

    return sorted(daily_forecasts, key=lambda x: x['date'])

@app.route('/api/generate-itinerary', methods=['POST'])
def api_generate_itinerary():
    """API endpoint to generate detailed itinerary with optimized route and weather"""
    try:
        data = request.get_json()
        places = data.get('places', [])
        city_name = data.get('city', '')
        duration = int(data.get('duration', 3))
        start_date = data.get('startDate')

        if not places or not city_name:
            return jsonify({'error': 'Places and city are required'}), 400

        # Optimize the route
        optimized_route = optimize_route(places, city_name)

        # Get weather forecast
        weather_forecast = []
        try:
            # Make internal request to get weather forecast
            with app.test_request_context(f'/api/get-weather-forecast?city={city_name}&days={duration}'):
                weather_response = api_get_weather_forecast()
                if hasattr(weather_response, 'get_json'):
                    weather_data = weather_response.get_json()
                    if weather_data and 'forecasts' in weather_data:
                        weather_forecast = weather_data['forecasts']
        except Exception as e:
            print(f"Error getting weather forecast: {e}")

        # Generate day-by-day itinerary
        itinerary = generate_daily_itinerary(optimized_route, city_name, duration, weather_forecast, start_date)

        return jsonify({
            'success': True,
            'itinerary': itinerary,
            'optimizedRoute': optimized_route,
            'totalDays': duration,
            'weatherForecast': weather_forecast[:duration]
        })

    except Exception as e:
        print(f"Error generating itinerary: {e}")
        return jsonify({'error': 'Failed to generate itinerary'}), 500

def generate_daily_itinerary(places, city_name, duration, weather_forecast, start_date=None):
    """Generate day-by-day itinerary with time slots"""
    itinerary = []
    places_per_day = max(1, len(places) // duration)

    if start_date:
        current_date = datetime.strptime(start_date, '%Y-%m-%d')
    else:
        current_date = datetime.now()

    place_index = 0

    for day in range(duration):
        day_date = current_date + timedelta(days=day)

        # Get weather for this day
        day_weather = None
        if day < len(weather_forecast):
            day_weather = weather_forecast[day]

        # Determine places for this day
        day_places = []
        places_today = places_per_day

        # Add extra places to earlier days if we have remainder
        if day < len(places) % duration:
            places_today += 1

        for _ in range(places_today):
            if place_index < len(places):
                day_places.append(places[place_index])
                place_index += 1

        # Generate time slots for the day
        time_slots = generate_time_slots(day_places, city_name, day_weather)

        day_itinerary = {
            'day': day + 1,
            'date': day_date.strftime('%Y-%m-%d'),
            'dayName': day_date.strftime('%A'),
            'places': day_places,
            'timeSlots': time_slots,
            'weather': day_weather,
            'totalPlaces': len(day_places)
        }

        itinerary.append(day_itinerary)

    return itinerary

def generate_time_slots(places, city_name, weather):
    """Generate time slots for places in a day"""
    time_slots = []
    current_time = datetime.strptime('09:00', '%H:%M')

    for i, place in enumerate(places):
        coords = get_place_coordinates(place, city_name)

        # Calculate travel time to next place (if not the last one)
        travel_time = 0
        if i < len(places) - 1:
            next_coords = get_place_coordinates(places[i + 1], city_name)
            distance = calculate_distance(coords['lat'], coords['lng'],
                                        next_coords['lat'], next_coords['lng'])
            travel_time = max(15, int(distance * 10))  # Assume 10 minutes per km, minimum 15 minutes

        # Determine visit duration based on weather and place type
        visit_duration = 120  # Default 2 hours
        if weather and weather.get('condition') in ['Rain', 'Thunderstorm']:
            visit_duration = 90  # Shorter visits in bad weather

        time_slot = {
            'place': place,
            'startTime': current_time.strftime('%H:%M'),
            'endTime': (current_time + timedelta(minutes=visit_duration)).strftime('%H:%M'),
            'duration': visit_duration,
            'coordinates': coords,
            'travelTimeToNext': travel_time,
            'weatherAdvice': get_weather_advice(weather, place)
        }

        time_slots.append(time_slot)

        # Update current time (visit duration + travel time)
        current_time += timedelta(minutes=visit_duration + travel_time)

        # Add lunch break if it's around lunch time
        if current_time.hour >= 12 and current_time.hour <= 14 and i < len(places) - 1:
            lunch_slot = {
                'place': 'Lunch Break',
                'startTime': current_time.strftime('%H:%M'),
                'endTime': (current_time + timedelta(minutes=60)).strftime('%H:%M'),
                'duration': 60,
                'coordinates': coords,
                'travelTimeToNext': 0,
                'weatherAdvice': 'Good time for indoor dining'
            }
            time_slots.append(lunch_slot)
            current_time += timedelta(minutes=60)

    return time_slots

def get_weather_advice(weather, place):
    """Get weather-specific advice for visiting a place"""
    if not weather:
        return "Check weather conditions before visiting"

    condition = weather.get('condition', '').lower()
    temp = weather.get('temp_avg', 25)

    advice = []

    if 'rain' in condition or 'storm' in condition:
        advice.append("Carry umbrella and waterproof clothing")
        advice.append("Consider indoor activities")
    elif 'clear' in condition or 'sunny' in condition:
        advice.append("Perfect weather for outdoor activities")
        advice.append("Don't forget sunscreen and water")
    elif 'cloud' in condition:
        advice.append("Good weather for sightseeing")

    if temp > 35:
        advice.append("Very hot - plan indoor activities during peak hours")
    elif temp > 30:
        advice.append("Hot weather - stay hydrated")
    elif temp < 10:
        advice.append("Cold weather - dress warmly")

    return "; ".join(advice) if advice else "Enjoy your visit!"

@app.route('/api/geocode')
def api_geocode():
    """Get coordinates for a place name using Google Places API"""
    place = request.args.get('place', '').strip()
    city = request.args.get('city', '').strip()

    if not place:
        return jsonify({'error': 'Place name required'}), 400

    # Combine place and city for better geocoding
    query = f"{place}, {city}" if city else place

    try:
        # Use Google Places Text Search API
        url = f"{GOOGLE_PLACES_BASE_URL}/textsearch/json"
        params = {
            'query': query,
            'key': GOOGLE_PLACES_API_KEY,
            'fields': 'geometry'
        }

        response = requests.get(url, params=params)
        data = response.json()

        if data.get('status') == 'OK' and data.get('results'):
            location = data['results'][0]['geometry']['location']
            return jsonify({
                'lat': location['lat'],
                'lng': location['lng']
            })
        else:
            return jsonify({'error': 'Location not found'}), 404

    except Exception as e:
        print(f"Geocoding error: {e}")
        return jsonify({'error': 'Geocoding failed'}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_ENV', 'development') == 'development'
    app.run(debug=debug, host='0.0.0.0', port=port)