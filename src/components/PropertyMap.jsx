import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    Circle,
    useMap,
    useMapEvents
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getPropertyAddress, getPropertyCoordinates } from "../utils/propertyFormat";
import "./PropertyMap.css";

const searchCenterIcon = L.divIcon({
    className: "custom-map-pin search-pin",
    html: "<span></span>",
    iconSize: [22, 22],
    iconAnchor: [11, 11]
});

const propertyPinIcon = L.divIcon({
    className: "custom-map-pin property-pin",
    html: "<span></span>",
    iconSize: [18, 18],
    iconAnchor: [9, 9]
});

function RecenterMap({ center }) {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.setView(center, map.getZoom(), { animate: true });
        }
    }, [center, map]);
    return null;
}

function MapClickHandler({ onSelectLocation }) {
    useMapEvents({
        click(e) {
            if (onSelectLocation) {
                onSelectLocation(
                    Number(e.latlng.lat.toFixed(6)),
                    Number(e.latlng.lng.toFixed(6))
                );
            }
        }
    });
    return null;
}

function PropertyMap({
    center,
    radiusKm,
    properties = [],
    onSelectLocation,
    height = "380px",
    showDetailsLink = true
}) {
    const mapCenter = center ? [center.lat, center.lng] : [18.5204, 73.8567];

    return (
        <div className="property-map-wrapper" style={{ height }}>
            <MapContainer
                center={mapCenter}
                zoom={12}
                scrollWheelZoom={false}
                className="property-map-canvas"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <RecenterMap center={mapCenter} />
                {onSelectLocation && <MapClickHandler onSelectLocation={onSelectLocation} />}

                {center && (
                    <>
                        <Marker position={[center.lat, center.lng]} icon={searchCenterIcon}>
                            <Popup>
                                <strong>Selected Location</strong>
                                <br />
                                {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
                            </Popup>
                        </Marker>
                        {radiusKm > 0 && (
                            <Circle
                                center={[center.lat, center.lng]}
                                radius={radiusKm * 1000}
                                pathOptions={{
                                    color: "#0f2342",
                                    fillColor: "#d4a037",
                                    fillOpacity: 0.14,
                                    weight: 2
                                }}
                            />
                        )}
                    </>
                )}

                {properties.map((property) => {
                    const coords = getPropertyCoordinates(property);
                    if (!coords) return null;

                    return (
                        <Marker
                            key={property._id}
                            position={[coords.lat, coords.lng]}
                            icon={propertyPinIcon}
                        >
                            <Popup>
                                <div className="map-popup">
                                    <strong>{property.name}</strong>
                                    <span>₹{Number(property.price).toLocaleString("en-IN")}</span>
                                    <span>{getPropertyAddress(property)}</span>
                                    {property.distance !== undefined && (
                                        <span className="map-popup-dist">
                                            {property.distance} km away
                                        </span>
                                    )}
                                    {showDetailsLink && (
                                        <Link to={`/property/${property._id}`}>View Details</Link>
                                    )}
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer>
        </div>
    );
}

export default PropertyMap;
