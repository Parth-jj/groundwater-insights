import React, { useState, useEffect, useRef } from "react";
import {
  MapPin,
  Navigation,
  Filter,
  Crosshair,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { useTranslation } from "../contexts/LanguageContext";
import { EnhancedVoiceHelper } from "./EnhancedVoiceHelper";

interface RealTimeMapProps {
  stations: any[];
  environmentalData: any;
  onStationClick: (
    stationId: number,
    stationName: string,
  ) => void;
  className?: string;
}

interface UserLocation {
  lat: number;
  lng: number;
  accuracy: number;
}

interface MapViewport {
  centerLat: number;
  centerLng: number;
  zoom: number;
}

export function RealTimeMap({
  stations,
  environmentalData,
  onStationClick,
  className = "",
}: RealTimeMapProps) {
  const [userLocation, setUserLocation] =
    useState<UserLocation | null>(null);
  const [locationError, setLocationError] =
    useState<string>("");
  const [isLoadingLocation, setIsLoadingLocation] =
    useState(false);
  const [
    locationPermissionDenied,
    setLocationPermissionDenied,
  ] = useState(false);
  const [mapViewport, setMapViewport] = useState<MapViewport>({
    centerLat: 20.5937, // Center of India
    centerLng: 78.9629,
    zoom: 1,
  });

  const [showLocationPrompt, setShowLocationPrompt] =
    useState(true);
  const mapRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Get nearest stations to user location
  const getNearestStations = (
    userLat: number,
    userLng: number,
    limit = 5,
  ) => {
    return stations
      .map((station) => ({
        ...station,
        distance: calculateDistance(
          userLat,
          userLng,
          station.lat,
          station.lng,
        ),
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limit);
  };

  // Request user location
  const requestLocation = async () => {
    if (!navigator.geolocation) {
      setLocationError(
        "Geolocation is not supported by this browser",
      );
      return;
    }

    setIsLoadingLocation(true);
    setLocationError("");
    setShowLocationPrompt(false);

    try {
      const position = await new Promise<GeolocationPosition>(
        (resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            resolve,
            reject,
            {
              enableHighAccuracy: true,
              timeout: 10000,
              maximumAge: 300000, // 5 minutes
            },
          );
        },
      );

      const location = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
      };

      setUserLocation(location);

      // Center map on user location with appropriate zoom
      setMapViewport({
        centerLat: location.lat,
        centerLng: location.lng,
        zoom: location.accuracy < 1000 ? 3 : 2, // Higher zoom for more accurate location
      });

      console.log("User location acquired:", location);
    } catch (error: any) {
      console.error("Geolocation error:", error);

      switch (error.code) {
        case error.PERMISSION_DENIED:
          setLocationError(
            "Location access denied. You can still view all stations on the map.",
          );
          setLocationPermissionDenied(true);
          break;
        case error.POSITION_UNAVAILABLE:
          setLocationError(
            "Location information is unavailable.",
          );
          break;
        case error.TIMEOUT:
          setLocationError("Location request timed out.");
          break;
        default:
          setLocationError(
            "An unknown error occurred while retrieving location.",
          );
          break;
      }
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // Get status color for stations
  const getStatusColor = (status: string) => {
    switch (status) {
      case "safe":
        return "#2ECC71";
      case "moderate":
        return "#F1C40F";
      case "critical":
        return "#E74C3C";
      default:
        return "#2ECC71";
    }
  };

  // Convert coordinates to map positions
  const coordsToMapPosition = (lat: number, lng: number) => {
    const x = ((lng + 180) / 360) * 100;
    const y = ((90 - lat) / 180) * 100;
    return {
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    };
  };

  // Render station markers
  const renderStationMarkers = () => {
    return stations.map((station, index) => {
      const envData = environmentalData?.stationData?.find(
        (s) => s.stationId === station.id,
      );
      const hasHighRecharge =
        envData?.correlation === "high_recharge_potential";
      const position = coordsToMapPosition(
        station.lat,
        station.lng,
      );

      // Calculate distance from user if location available
      const distance = userLocation
        ? calculateDistance(
            userLocation.lat,
            userLocation.lng,
            station.lat,
            station.lng,
          )
        : null;

      return (
        <div
          key={station.id}
          className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 group transition-all duration-200 hover:scale-110"
          style={{
            left: `${position.x}%`,
            top: `${position.y}%`,
          }}
          onClick={() =>
            onStationClick(station.id, station.name)
          }
        >
          {/* Station marker */}
          <div
            className={`w-4 h-4 rounded-full shadow-lg border-2 border-white ${
              hasHighRecharge
                ? "ring-2 ring-yellow-400 ring-opacity-50"
                : ""
            }`}
            style={{
              backgroundColor: getStatusColor(station.status),
            }}
          />

          {/* Enhanced tooltip */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-90 text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20 min-w-max">
            <div className="font-medium">{station.name}</div>
            <div className="text-gray-300">{station.state}</div>
            <div className="text-blue-300">
              {station.level}m • {station.status}
            </div>
            {distance && (
              <div className="text-green-300">
                📍 {distance.toFixed(1)}km away
              </div>
            )}
            {envData?.recentPrecipitation && (
              <div className="text-blue-300">
                🌧️ {envData.recentPrecipitation}mm/day
              </div>
            )}
            {hasHighRecharge && (
              <div className="text-yellow-300">
                ⚡ High Recharge Potential
              </div>
            )}
          </div>
        </div>
      );
    });
  };

  // Render user location marker
  const renderUserLocationMarker = () => {
    if (!userLocation) return null;

    const position = coordsToMapPosition(
      userLocation.lat,
      userLocation.lng,
    );

    return (
      <div
        className="absolute transform -translate-x-1/2 -translate-y-1/2 z-30"
        style={{
          left: `${position.x}%`,
          top: `${position.y}%`,
        }}
      >
        {/* User location marker */}
        <div className="relative">
          <div className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
          {/* Accuracy circle */}
          <div
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 border border-blue-400 border-opacity-50 rounded-full bg-blue-200 bg-opacity-20"
            style={{
              width: `${Math.min(50, Math.max(8, userLocation.accuracy / 100))}px`,
              height: `${Math.min(50, Math.max(8, userLocation.accuracy / 100))}px`,
            }}
          ></div>
        </div>

        {/* User location tooltip */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
          <div className="font-medium">Your Location</div>
          <div className="text-blue-200">
            Accuracy: ±{userLocation.accuracy.toFixed(0)}m
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={className}>
      <Card className="overflow-hidden">
        {/* Map Header */}
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Real-Time Station Map
                <EnhancedVoiceHelper text="Real-Time Station Map" />
              </h3>
              {userLocation && (
                <p className="text-xs text-gray-500 mt-1">
                  Showing {stations.length} stations • Your
                  location detected
                </p>
              )}
            </div>

            <div className="flex gap-2">
              {!locationPermissionDenied && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={requestLocation}
                  disabled={isLoadingLocation}
                  className="text-xs"
                >
                  {isLoadingLocation ? (
                    <Loader2 className="w-3 h-3 animate-spin mr-1" />
                  ) : (
                    <Navigation className="w-3 h-3 mr-1" />
                  )}
                  {userLocation ? "Update" : "Locate"} Me
                </Button>
              )}

              <Button
                size="sm"
                variant="outline"
                className="text-xs"
              >
                <Filter className="w-3 h-3 mr-1" />
                Filter
              </Button>
            </div>
          </div>
        </div>

        {/* Location Permission Prompt */}
        {showLocationPrompt &&
          !userLocation &&
          !locationPermissionDenied && (
            <div className="bg-blue-50 border-b border-blue-200 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Navigation className="w-5 h-5 text-blue-600" />
                  <div>
                    <h4 className="text-sm font-medium text-blue-800">
                      Enable Location for Better Experience
                    </h4>
                    <p className="text-xs text-blue-600">
                      Find nearest DWLR stations and get
                      personalized insights
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => setShowLocationPrompt(false)}
                    variant="ghost"
                    className="text-blue-600 text-xs"
                  >
                    Skip
                  </Button>
                  <Button
                    size="sm"
                    onClick={requestLocation}
                    className="bg-blue-600 hover:bg-blue-700 text-xs"
                  >
                    Allow Location
                  </Button>
                </div>
              </div>
            </div>
          )}

        {/* Location Error */}
        {locationError && (
          <div className="bg-yellow-50 border-b border-yellow-200 p-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-600" />
              <p className="text-sm text-yellow-800">
                {locationError}
              </p>
            </div>
          </div>
        )}

        {/* Map Container */}
        <div
          ref={mapRef}
          className={`relative h-64 overflow-hidden transition-all duration-300 ${
            satelliteView
              ? "bg-gradient-to-br from-green-900 via-green-800 to-blue-900"
              : "bg-gradient-to-br from-blue-50 via-green-50 to-blue-100"
          }`}
        >
          {/* India map outline (simplified) */}
          <div className="absolute inset-0">
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full opacity-20"
            >
              {/* Simplified India outline */}
              <path
                d="M25 20 L30 15 L40 18 L50 15 L60 20 L65 25 L70 35 L75 45 L70 55 L65 65 L60 75 L50 80 L40 75 L35 70 L30 60 L25 50 L20 40 L25 30 Z"
                fill="#e8f4f8"
                stroke="#94a3b8"
                strokeWidth="0.5"
              />
            </svg>
          </div>

          {/* Center indicator */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <Crosshair className="w-6 h-6 text-gray-400 opacity-50" />
          </div>

          {/* Station markers */}
          {renderStationMarkers()}

          {/* User location marker */}
          {renderUserLocationMarker()}
        </div>

        {/* Nearest Stations (if user location available) */}
        {userLocation && (
          <div className="p-4 border-t bg-gray-50">
            <h4 className="text-sm mb-3 flex items-center gap-2">
              <Navigation className="w-4 h-4" />
              Nearest Stations
              <EnhancedVoiceHelper text="Nearest Stations" />
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {getNearestStations(
                userLocation.lat,
                userLocation.lng,
                3,
              ).map((station) => (
                <div
                  key={station.id}
                  className="flex items-center justify-between p-2 bg-white rounded border cursor-pointer hover:bg-gray-50"
                  onClick={() =>
                    onStationClick(station.id, station.name)
                  }
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: getStatusColor(
                          station.status,
                        ),
                      }}
                    />
                    <div>
                      <div className="text-sm font-medium">
                        {station.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {station.distance.toFixed(1)}km away
                      </div>
                    </div>
                  </div>
                  <Badge
                    className={`text-xs ${
                      station.status === "safe"
                        ? "bg-green-100 text-green-700"
                        : station.status === "moderate"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {station.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}