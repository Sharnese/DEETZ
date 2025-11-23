import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { MapPin } from 'lucide-react';

interface LocationSuggestion {
  place_id: string;
  description: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
}

interface LocationAutocompleteProps {
  value: string;
  onChange: (value: string, coordinates?: { lat: number; lng: number }) => void;
  placeholder?: string;
  className?: string;
}

export const LocationAutocomplete = ({ value, onChange, placeholder, className }: LocationAutocompleteProps) => {
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [sessionToken, setSessionToken] = useState<google.maps.places.AutocompleteSessionToken | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleMapsReady, setIsGoogleMapsReady] = useState(false);
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);
  const placesService = useRef<google.maps.places.PlacesService | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initializeServices = () => {
      try {
        if (window.google?.maps?.places) {
          autocompleteService.current = new window.google.maps.places.AutocompleteService();
          setSessionToken(new window.google.maps.places.AutocompleteSessionToken());
          
          if (mapRef.current) {
            const map = new window.google.maps.Map(mapRef.current, {
              center: { lat: 40.7128, lng: -74.0060 },
              zoom: 13
            });
            placesService.current = new window.google.maps.places.PlacesService(map);
          }
          setIsGoogleMapsReady(true);
        }
      } catch (error) {
        console.error('Error initializing Google Maps services:', error);
      }
    };

    if (window.google?.maps?.places) {
      initializeServices();
    } else {
      const handleGoogleMapsLoad = () => {
        initializeServices();
      };
      
      window.addEventListener('google-maps-loaded', handleGoogleMapsLoad);
      
      const checkInterval = setInterval(() => {
        if (window.google?.maps?.places) {
          initializeServices();
          clearInterval(checkInterval);
        }
      }, 500);
      
      return () => {
        window.removeEventListener('google-maps-loaded', handleGoogleMapsLoad);
        clearInterval(checkInterval);
      };
    }
  }, []);

  const handleInputChange = (inputValue: string) => {
    onChange(inputValue);
    
    if (inputValue.length > 2 && autocompleteService.current && isGoogleMapsReady && sessionToken) {
      setIsLoading(true);
      
      try {
        autocompleteService.current.getPlacePredictions(
          {
            input: inputValue,
            sessionToken: sessionToken,
            types: ['establishment', 'geocode']
          },
          (predictions, status) => {
            setIsLoading(false);
            if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
              setSuggestions(predictions);
              setShowSuggestions(true);
            } else {
              setSuggestions([]);
              setShowSuggestions(false);
            }
          }
        );
      } catch (error) {
        console.error('Error getting place predictions:', error);
        setIsLoading(false);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion: LocationSuggestion) => {
    if (placesService.current && isGoogleMapsReady && sessionToken) {
      try {
        placesService.current.getDetails(
          {
            placeId: suggestion.place_id,
            fields: ['formatted_address', 'geometry'],
            sessionToken: sessionToken
          },
          (place, status) => {
            if (status === window.google.maps.places.PlacesServiceStatus.OK && place) {
              const coordinates = place.geometry?.location ? {
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng()
              } : undefined;
              
              onChange(place.formatted_address || suggestion.description, coordinates);
              setShowSuggestions(false);
              setSuggestions([]);
              setSessionToken(new window.google.maps.places.AutocompleteSessionToken());
            }
          }
        );
      } catch (error) {
        console.error('Error getting place details:', error);
      }
    }
  };

  return (
    <div className="relative">
      <div ref={mapRef} style={{ display: 'none' }} />
      <Input
        value={value}
        onChange={(e) => handleInputChange(e.target.value)}
        placeholder={placeholder || "Enter location..."}
        className={className}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
      />
      
      {isLoading && (
        <div className="absolute right-3 top-3">
          <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full" />
        </div>
      )}
      
      {!isGoogleMapsReady && (
        <div className="absolute right-3 top-3 text-xs text-gray-400">
          Loading...
        </div>
      )}
      
      {showSuggestions && suggestions.length > 0 && (
        <Card className="absolute z-50 w-full mt-1 max-h-60 overflow-y-auto shadow-lg">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.place_id}
              className="p-3 hover:bg-blue-50 cursor-pointer border-b last:border-b-0 transition-colors"
              onClick={() => handleSuggestionClick(suggestion)}
            >
              <div className="flex items-start space-x-2">
                <MapPin className="h-4 w-4 mt-0.5 text-blue-500" />
                <div>
                  <div className="font-medium text-sm text-gray-900">
                    {suggestion.structured_formatting.main_text}
                  </div>
                  <div className="text-xs text-gray-500">
                    {suggestion.structured_formatting.secondary_text}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};