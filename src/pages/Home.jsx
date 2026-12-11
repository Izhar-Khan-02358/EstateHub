import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import PropertyCard from "../components/Propertycard";
import { apiRequest } from "../api/client";
import "./Home.css";

function Home() {
    const navigate = useNavigate();
    const [location, setLocation] = useState("");
    const [propertyType, setPropertyType] = useState("");
    const [featuredProperties, setFeaturedProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        apiRequest("/properties?limit=6")
            .then((data) => setFeaturedProperties(data.properties || []))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    function handleSearch(e) {
        e.preventDefault();
        const params = new URLSearchParams();
        if (location.trim()) params.set("location", location.trim());
        if (propertyType) params.set("type", propertyType);
        navigate(`/properties${params.toString() ? `?${params.toString()}` : ""}`);
    }

    return (
        <div className="home">
            {/* Hero Section */}
            <section className="hero">
                <div className="container hero-content">
                    <span className="hero-pill">Trusted Real Estate Marketplace</span>
                    <h1>Find a Place You&apos;ll Love to Call Home</h1>
                    <p className="hero-subtitle">
                        Discover verified houses, modern apartments, and prime residential plots
                        across India — directly from property owners and sellers.
                    </p>

                    <form className="search-box" onSubmit={handleSearch}>
                        <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="Search city (e.g. Pune, Mumbai, Bengaluru)"
                            aria-label="Location"
                        />

                        <select
                            value={propertyType}
                            onChange={(e) => setPropertyType(e.target.value)}
                            aria-label="Property Type"
                        >
                            <option value="">All Property Types</option>
                            <option value="House">House</option>
                            <option value="Flat">Flat</option>
                            <option value="Land">Land</option>
                        </select>

                        <button type="submit">Search Properties</button>
                    </form>

                    <div className="quick-cities">
                        <span>Popular cities:</span>
                        {["Pune", "Mumbai", "Bengaluru", "Jaipur", "Hyderabad"].map((city) => (
                            <Link key={city} to={`/properties?location=${city}`} className="city-chip">
                                {city}
                            </Link>
                        ))}
                    </div>

                    <div className="hero-stats">
                        <div>
                            <strong>500+</strong>
                            <span>Verified Listings</span>
                        </div>
                        <div>
                            <strong>12+</strong>
                            <span>Major Cities</span>
                        </div>
                        <div>
                            <strong>100%</strong>
                            <span>Direct Seller Contact</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Who We Are & What We Do */}
            <section className="about-section container">
                <div className="section-heading">
                    <span className="section-tag">Who We Are &amp; What We Do</span>
                    <h2>Real Estate, Simplified for Buyers and Sellers</h2>
                    <p>
                        EstateHub bridges the gap between serious homebuyers and verified property
                        sellers with transparent pricing, role-based dashboards, and direct enquiries.
                    </p>
                </div>

                <div className="about-grid">
                    <div className="about-card">
                        <div className="about-icon">01</div>
                        <h3>Curated Property Discovery</h3>
                        <p>
                            Browse apartments, independent villas, and residential plots with clear
                            specifications, location filters, and honest pricing.
                        </p>
                    </div>

                    <div className="about-card">
                        <div className="about-icon">02</div>
                        <h3>Smart Buyer Workspace</h3>
                        <p>
                            Save your favourite listings, send enquiries directly to sellers, and
                            track every conversation from your dedicated Buyer Dashboard.
                        </p>
                    </div>

                    <div className="about-card">
                        <div className="about-icon">03</div>
                        <h3>Powerful Seller Tools</h3>
                        <p>
                            List properties in minutes, update pricing or photos anytime, and manage
                            incoming buyer leads securely from your Seller Dashboard.
                        </p>
                    </div>
                </div>
            </section>

            {/* Featured Properties */}
            <section className="featured-section container">
                <div className="featured-header">
                    <div>
                        <span className="section-tag">Featured Listings</span>
                        <h2>Latest Properties on EstateHub</h2>
                    </div>
                    <Link to="/properties" className="view-all-link">
                        Explore All Properties &rarr;
                    </Link>
                </div>

                {loading ? (
                    <p className="status-text">Loading featured properties...</p>
                ) : error ? (
                    <p className="status-text error">{error}</p>
                ) : featuredProperties.length > 0 ? (
                    <div className="property-grid">
                        {featuredProperties.map((property) => (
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
                            />
                        ))}
                    </div>
                ) : (
                    <p className="status-text">No properties available right now.</p>
                )}
            </section>

            {/* How It Works & CTA */}
            <section className="cta-section container">
                <div className="cta-banner">
                    <div>
                        <h2>Ready to Buy or List a Property?</h2>
                        <p>
                            Create a free Buyer or Seller account in seconds and experience a cleaner
                            way to navigate real estate.
                        </p>
                    </div>
                    <div className="cta-actions">
                        <Link to="/properties" className="cta-btn-outline">
                            Browse Listings
                        </Link>
                        <Link to="/register" className="cta-btn-solid">
                            Get Started Free
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Home;
