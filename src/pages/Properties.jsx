import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import PropertyCard from "../components/Propertycard";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/useAuth";
import "./Properties.css";

function Properties() {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();

    const [search, setSearch] = useState(() => searchParams.get("search") || "");
    const [location, setLocation] = useState(() => searchParams.get("location") || "");
    const [type, setType] = useState(() => searchParams.get("type") || "");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [sort, setSort] = useState("newest");
    const [page, setPage] = useState(1);

    const [properties, setProperties] = useState([]);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [favouriteIds, setFavouriteIds] = useState(new Set());

    useEffect(() => {
        let isCancelled = false;
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (location.trim()) params.set("location", location.trim());
        if (type) params.set("type", type);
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
    }, [search, location, type, minPrice, maxPrice, sort, page]);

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

    const handleResetFilters = () => {
        setSearch("");
        setLocation("");
        setType("");
        setMinPrice("");
        setMaxPrice("");
        setSort("newest");
        setPage(1);
        setSearchParams({});
    };

    return (
        <div className="properties-page container">
            <div className="properties-header">
                <div>
                    <h1>Explore Properties</h1>
                    <p>Showing {total} verified listing{total === 1 ? "" : "s"} across top locations</p>
                </div>
            </div>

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
                                location={property.location}
                                price={property.price}
                                type={property.type}
                                image={property.image}
                                bedrooms={property.bedrooms}
                                bathrooms={property.bathrooms}
                                areaSqFt={property.areaSqFt}
                                isSaved={activeFavouriteIds.has(property._id)}
                                onToggleFavourite={user?.role === "buyer" ? handleToggleFavourite : undefined}
                            />
                        ))}
                    </div>

                    {totalPages > 1 && (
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
                    <h3>No properties match your filters</h3>
                    <p>Try clearing your search or adjusting the price range.</p>
                </div>
            )}
        </div>
    );
}

export default Properties;
