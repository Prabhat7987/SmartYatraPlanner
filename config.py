# Configuration file for Smart Yatra Planner

import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Config:
    """Base configuration class"""
    
    # Google Maps API Configuration
    GOOGLE_MAPS_API_KEY = os.environ.get('GOOGLE_MAPS_API_KEY') or 'YOUR_GOOGLE_MAPS_API_KEY'
    
    # Flask Configuration
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'your-secret-key-here'
    DEBUG = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'
    
    # Database Configuration (if needed in future)
    DATABASE_URL = os.environ.get('DATABASE_URL') or 'sqlite:///smart_yatra.db'
    
    # API Rate Limiting
    RATELIMIT_STORAGE_URL = os.environ.get('REDIS_URL') or 'memory://'
    
    # External API Keys
    OPENWEATHER_API_KEY = os.environ.get('OPENWEATHER_API_KEY') or 'YOUR_OPENWEATHER_API_KEY'
    WEATHER_API_KEY = os.environ.get('WEATHER_API_KEY') or 'your-weather-api-key'  # Legacy support
    
    # Application Settings
    MAX_TRIP_DAYS = 30
    MAX_PERSONS = 20
    DEFAULT_SEARCH_RADIUS = 50000  # 50km in meters
    
    # Supported Cities (for fallback data)
    SUPPORTED_CITIES = [
        'delhi', 'mumbai', 'jaipur', 'agra', 'varanasi', 'rishikesh', 
        'manali', 'shimla', 'goa', 'kochi', 'munnar', 'udaipur', 
        'jodhpur', 'bangalore', 'mysore', 'chennai', 'kolkata', 
        'darjeeling', 'amritsar', 'leh'
    ]

class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True
    TESTING = False

class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    TESTING = False

class TestingConfig(Config):
    """Testing configuration"""
    DEBUG = True
    TESTING = True

# Configuration dictionary
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}
