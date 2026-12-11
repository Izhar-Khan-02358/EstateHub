import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import PropertyCard from "../components/Propertycard";
import PropertyMap from "../components/PropertyMap";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/useAuth";
import { getPropertyAddress } from "../utils/propertyFormat";
import "./Properties.css";

const CITY_PRESETS = [
    { label: "Pune", lat: 18.5204, lng: 73.8567 },
    { label: "Mumbai", lat: 19.076, lng: 72.8777 },
    { label: "Bengaluru", lat: 12.9716, lng: 77.5946 },
    { label: "Hyderabad", lat: 17.385, lng: 78.4867 },
    { label: "Jaipur", lat: 26.9124, lng: 75.7873 }
];

function Properties() {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();

    const [mode, setMode] = useState("all"); // "all" | "nearby"

    // Standard filter states
    const [search, setSearch] = useState(() => searchParams.get("search") || "");
    const [location, setLocation] = useState(() => searchParams.get("location") || "");
    const [type, setType] = useState(() => searchParams.get("type") || "");
    const [preferredOccupants, setPreferredOccupants] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [sort, setSort] = useState("newest");
    const [page, setPage] = useState(1);

    // Nearby geospatial search states
    const [geoLat, setGeoLat] = useState("18.5204");
    const [geoLng, setGeoLng] = useState("73.8567");
    const [radius, setRadius] = useState("10");
    const [nearbySort, setNearbySort] = useState("nearest");
    const [geoStatus, setGeoStatus] = useState("");
    const [nearbyTrigger, setNearbyTrigger] = useState(0);

    const [properties, setProperties] = useState([]);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [favouriteIds, setFavouriteIds] = useState(new Set());

    // Fetch standard paginated properties
    useEffect(() => {
        if (mode !== "all") return;

        let isCancelled = false;
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (location.trim()) params.set("location", location.trim());
        if (type) params.set("type", type);
        if (preferredOccupants) params.set("preferredOccupants", preferredOccupants);
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);
        params.set("sort", sort);
        params.set("page", String(page));
        params.set("limit", "6");

        apiRequest(`/properties?${params.toString()}`)
            .then((data) => {
                if (!isCancelled) {
                    setProperties(data.properties || []);
                    setTotal(data.total || 0);
                    setTotalPages(data.totalPages || 1);
                    setError("");
                }
            })
            .catch((err) => {
                if (!isCancelled) {
                    setError(err.message);
                }
            })
            .finally(() => {
                if (!isCancelled) {
                    setLoading(false);
                }
            });

        return () => {
            isCancelled = true;
        };
    }, [mode, search, location, type, preferredOccupants, minPrice, maxPrice, sort, page]);

    // Fetch nearby geospatial properties
    useEffect(() => {
        if (mode !== "nearby") return;

        let isCancelled = false;
        const params = new URLSearchParams({
            longitude: geoLng,
            latitude: geoLat,
            radius,
            sort: nearbySort
        });
        if (type) params.set("type", type);
        if (preferredOccupants) params.set("preferredOccupants", preferredOccupants);
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);

        apiRequest(`/properties/nearby?${params.toString()}`)
            .then((data) => {
                if (!isCancelled) {
                    setProperties(data.properties || []);
                    setTotal(data.count || 0);
                    setTotalPages(1);
                    setError("");
                }
            })
            .catch((err) => {
                if (!isCancelled) {
                    setError(err.message);
                    setProperties([]);
                    setTotal(0);
                }
            })
            .finally(() => {
                if (!isCancelled) {
                    setLoading(false);
                }
            });

        return () => {
            isCancelled = true;
        };
    }, [mode, geoLng, geoLat, radius, type, preferredOccupants, minPrice, maxPrice, nearbySort, nearbyTrigger]);

    useEffect(() => {
        if (user?.role !== "buyer") {
            return;
        }

        let isCancelled = false;
        apiRequest("/favourites")
            .then((favs) => {
                if (!isCancelled) {
                    setFavouriteIds(new Set(favs.map((item) => item._id)));
                }
            })
            .catch(() => {});

        return () => {
            isCancelled = true;
        };
    }, [user]);

    const activeFavouriteIds = user?.role === "buyer" ? favouriteIds : new Set();

    const handleToggleFavourite = async (propertyId) => {
        try {
            const res = await apiRequest(`/favourites/${propertyId}`, { method: "POST" });
            setFavouriteIds((prev) => {
                const next = new Set(prev);
                if (res.saved) {
                    next.add(propertyId);
                } else {
                    next.delete(propertyId);
                }
                return next;
            });
        } catch (err) {
            setError(err.message);
        }
    };

    const handleUseBrowserLocation = () => {
        setGeoStatus("");
        if (!navigator.geolocation) {
            setGeoStatus("Geolocation is not supported by your browser. Enter coordinates or click the map.");
            return;
        }

        setGeoStatus("Requesting your current location...");
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setGeoLat(pos.coords.latitude.toFixed(6));
                setGeoLng(pos.coords.longitude.toFixed(6));
                setGeoStatus("Using your current location.");
                setLoading(true);
                setNearbyTrigger((n) => n + 1);
            },
            () => {
                setGeoStatus(
                    "Location access was denied. You can choose a city preset, enter coordinates, or click on the map."
                );
            }
        );
    };

    const handlePresetSelect = (preset) => {
        setGeoLat(String(preset.lat));
        setGeoLng(String(preset.lng));
        setGeoStatus(`Centered on ${preset.label}.`);
        setLoading(true);
        setNearbyTrigger((n) => n + 1);
    };

    const handleMapSelect = (lat, lng) => {
        setGeoLat(String(lat));
        setGeoLng(String(lng));
        setGeoStatus(`Selected map point (${lat}, ${lng}).`);
        setLoading(true);
        setNearbyTrigger((n) => n + 1);
    };

    const handleNearbySearchSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        setNearbyTrigger((n) => n + 1);
    };

    const handleResetFilters = () => {
        setSearch("");
        setLocation("");
        setType("");
        setPreferredOccupants("");
        setMinPrice("");
        setMaxPrice("");
        setSort("newest");
        setPage(1);
        setSearchParams({});
    };

    const parsedLat = Number(geoLat);
    const parsedLng = Number(geoLng);
    const mapCenter =
        Number.isFinite(parsedLat) && Number.isFinite(parsedLng)
            ? { lat: parsedLat, lng: parsedLng }
            : { lat: 18.5204, lng: 73.8567 };

    return (
        <div className="properties-page container">
            <div className="properties-header">
                <div>
                    <h1>Explore Properties</h1>
                    <p>
                        {mode === "nearby"
                            ? `Found ${total} propert${total === 1 ? "y" : "ies"} within ${radius} km`
                            : `Showing ${total} verified listing${total === 1 ? "" : "s"} across top locations`}
                    </p>
                </div>

                <div className="mode-switcher" role="tablist" aria-label="Search mode">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "all"}
                        className={`mode-btn ${mode === "all" ? "active" : ""}`}
                        onClick={() => {
                            setLoading(true);
                            setMode("all");
                        }}
                    >
                        All Properties
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "nearby"}
                        className={`mode-btn ${mode === "nearby" ? "active" : ""}`}
                        onClick={() => {
                            setLoading(true);
                            setMode("nearby");
                        }}
                    >
                        Nearby Search &amp; Map
                    </button>
                </div>
            </div>

            {mode === "all" ? (
                <div className="filters-bar">
                    <input
                        type="text"
                        placeholder="Keyword (e.g. Villa, Sea-View)"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                    />
                    <input
                        type="text"
                        placeholder="City / Location"
                        value={location}
                        onChange={(e) => {
                            setLocation(e.target.value);
                            setPage(1);
                        }}
                    />
                    <select
                        value={type}
                        onChange={(e) => {
                            setType(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All Types</option>
                        <option value="House">House</option>
                        <option value="Flat">Flat</option>
                        <option value="Land">Land</option>
                    </select>
                    <select
                        value={preferredOccupants}
                        onChange={(e) => {
                            setPreferredOccupants(e.target.value);
                            setPage(1);
                        }}
                        aria-label="Occupancy Preference"
                    >
                        <option value="">Any Preference</option>
                        <option value="Families">Families</option>
                        <option value="Bachelors">Bachelors</option>
                        <option value="Working Professionals">Working Professionals</option>
                        <option value="Students">Students</option>
                        <option value="Seniors">Seniors</option>
                    </select>
                    <input
                        type="number"
                        min="0"
                        placeholder="Min Price (₹)"
                        value={minPrice}
                        onChange={(e) => {
                            setMinPrice(e.target.value);
                            setPage(1);
                        }}
                    />
                    <input
                        type="number"
                        min="0"
                        placeholder="Max Price (₹)"
                        value={maxPrice}
                        onChange={(e) => {
                            setMaxPrice(e.target.value);
                            setPage(1);
                        }}
                    />
                    <select
                        value={sort}
                        onChange={(e) => {
                            setSort(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="newest">Newest First</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                    </select>
                    <button type="button" className="reset-filters-btn" onClick={handleResetFilters}>
                        Reset
                    </button>
                </div>
            ) : (
                <div className="nearby-panel">
                    <div className="nearby-location-bar">
                        <button
                            type="button"
                            className="geo-btn"
                            onClick={handleUseBrowserLocation}
                        >
                            Use My Current Location
                        </button>
                        <div className="preset-chips">
                            <span>Or pick a city:</span>
                            {CITY_PRESETS.map((preset) => (
                                <button
                                    key={preset.label}
                                    type="button"
                                    className="preset-chip"
                                    onClick={() => handlePresetSelect(preset)}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {geoStatus && <p className="geo-status">{geoStatus}</p>}

                    <form className="nearby-filters" onSubmit={handleNearbySearchSubmit}>
                        <div className="nearby-field">
                            <label htmlFor="geo-lat">Latitude</label>
                            <input
                                id="geo-lat"
                                type="number"
                                step="any"
                                value={geoLat}
                                onChange={(e) => setGeoLat(e.target.value)}
                                required
                            />
                        </div>
                        <div className="nearby-field">
                            <label htmlFor="geo-lng">Longitude</label>
                            <input
                                id="geo-lng"
                                type="number"
                                step="any"
                                value={geoLng}
                                onChange={(e) => setGeoLng(e.target.value)}
                                required
                            />
                        </div>
                        <div className="nearby-field">
                            <label htmlFor="geo-radius">Radius</label>
                            <select
                                id="geo-radius"
                                value={radius}
                                onChange={(e) => setRadius(e.target.value)}
                            >
                                <option value="1">1 km</option>
                                <option value="2">2 km</option>
                                <option value="5">5 km</option>
                                <option value="10">10 km</option>
                                <option value="20">20 km</option>
                            </select>
                        </div>
                        <div className="nearby-field">
                            <label htmlFor="geo-type">Type</label>
                            <select
                                id="geo-type"
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                            >
                                <option value="">All Types</option>
                                <option value="House">House</option>
                                <option value="Flat">Flat</option>
                                <option value="Land">Land</option>
                            </select>
                        </div>
                        <div className="nearby-field">
                            <label htmlFor="geo-preference">Preference</label>
                            <select
                                id="geo-preference"
                                value={preferredOccupants}
                                onChange={(e) => setPreferredOccupants(e.target.value)}
                            >
                                <option value="">Any Preference</option>
                                <option value="Families">Families</option>
                                <option value="Bachelors">Bachelors</option>
                                <option value="Working Professionals">Working Professionals</option>
                                <option value="Students">Students</option>
                                <option value="Seniors">Seniors</option>
                            </select>
                        </div>
                        <div className="nearby-field">
                            <label htmlFor="geo-min">Min Price (₹)</label>
                            <input
                                id="geo-min"
                                type="number"
                                min="0"
                                placeholder="0"
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                            />
                        </div>
                        <div className="nearby-field">
                            <label htmlFor="geo-max">Max Price (₹)</label>
                            <input
                                id="geo-max"
                                type="number"
                                min="0"
                                placeholder="Any"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                            />
                        </div>
                        <div className="nearby-field">
                            <label htmlFor="geo-sort">Sort By</label>
                            <select
                                id="geo-sort"
                                value={nearbySort}
                                onChange={(e) => setNearbySort(e.target.value)}
                            >
                                <option value="nearest">Nearest First</option>
                                <option value="price_asc">Cheapest First</option>
                                <option value="price_desc">Most Expensive</option>
                            </select>
                        </div>
                        <button type="submit" className="nearby-submit-btn">
                            Search Nearby
                        </button>
                    </form>

                    <p className="map-hint">
                        Tip: Click anywhere on the map to set the search center.
                    </p>
                    <PropertyMap
                        center={mapCenter}
                        radiusKm={Number(radius)}
                        properties={properties}
                        onSelectLocation={handleMapSelect}
                        height="360px"
                    />
                </div>
            )}

            {loading ? (
                <div className="properties-state">Loading properties...</div>
            ) : error ? (
                <div className="properties-state error">{error}</div>
            ) : properties.length > 0 ? (
                <>
                    <div className="property-list">
                        {properties.map((property) => (
                            <PropertyCard
                                key={property._id}
                                id={property._id}
                                name={property.name}
                                location={getPropertyAddress(property)}
                                price={property.price}
                                type={property.type}
                                image={property.image}
                                bedrooms={property.bedrooms}
                                bathrooms={property.bathrooms}
                                areaSqFt={property.areaSqFt}
                                distance={property.distance}
                                isSaved={activeFavouriteIds.has(property._id)}
                                onToggleFavourite={
                                    user?.role === "buyer" ? handleToggleFavourite : undefined
                                }
                            />
                        ))}
                    </div>

                    {mode === "all" && totalPages > 1 && (
                        <div className="pagination-bar">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                            >
                                Previous
                            </button>
                            <span>
                                Page {page} of {totalPages}
                            </span>
                            <button
                                type="button"
                                disabled={page >= totalPages}
                                onClick={() => setPage((p) => p + 1)}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            ) : (
                <div className="properties-state">
                    <h3>
                        {mode === "nearby"
                            ? `No properties found within ${radius} km`
                            : "No properties match your filters"}
                    </h3>
                    <p>
                        {mode === "nearby"
                            ? "Try increasing the search radius or picking another location on the map."
                            : "Try clearing your search or adjusting the price range."}
                    </p>
                </div>
            )}
        </div>
    );
}

export default Properties;
