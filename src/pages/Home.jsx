
import "./Home.css";
import { useState } from "react";
import PropertyCard from "../components/Propertycard";
import { properties } from "../data/properties";

function Home() {
    const [location, setLocation] = useState("");
    const [propertyType, setPropertyType] = useState("");
    const [searched, setSearched] = useState(false);

    function handleSearch() {
        setSearched(true);
    }

    const filteredProperties = properties.filter((property) => {
        const matchesLocation =
            location.trim() === "" ||
            property.location.toLowerCase().includes(location.trim().toLowerCase());

        const matchesType =
            propertyType === "" || property.type === propertyType;

        return matchesLocation && matchesType;
    });

    const displayedProperties = searched? filteredProperties : properties;

    return (
        <div className="home">
            <section className="hero">
                <h1>Find Your Perfect Property</h1>
                <p>
                    Discover houses, apartments and lands that match your needs.
                </p>

                <div className="search-box">
                    <input
                        type="text"
                        value={location}
                        onChange={(e) => {
                            setLocation(e.target.value);
                            setSearched(false);
                        }}
                        placeholder="Enter Location"
                    />

                    <select
                        value={propertyType}
                        onChange={(e) => {
                            setPropertyType(e.target.value);
                            setSearched(false);
                        }}
                    >
                        <option value="">Property Type</option>
                        <option value="House">House</option>
                        <option value="Flat">Flat</option>
                        <option value="Land">Land</option>
                    </select>

                    <button onClick={handleSearch}>Search</button>
                </div>
            </section>

            <div className="property-list">
                {displayedProperties.length > 0 ? (
                    displayedProperties.map((property) => (
                        <PropertyCard
                            key={property.id}
                            id={property.id}
                            name={property.name}
                            location={property.location}
                            price={property.price}
                            type={property.type}
                            image={property.image}
                        />
                    ))
                ) : (
                    <h2>No properties found.</h2>
                )}
            </div>
        </div>
    );
}

export default Home;
