import "./Home.css";
import { useState } from "react";
import PropertyCard from "../components/Propertycard";

function Home() {
    const [location, setLocation]=useState("");
    const [propertyType, setPropertyType]=useState("");
    const [searched, setSearched]=useState(false);
    function handlesearch() {
        if (!location.trim()) {
            return;
        }
        console.log(location,propertyType);
        setSearched(true);
    }
    const properties = [
        {
            id: 1,
            name: "Beautiful Family House",
            location: "Pune",
            price: "8500000",
            type: "House",
            image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6"
        },
        {
            id: 2,
            name: "Modern Apartment",
            location: "Mumbai",
            price: "6500000",
            type: "Flat",
            image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9"
        },
        {
            id: 3,
            name: "Residential Plot",
            location: "Jaipur",
            price: "3000000",
            type: "Land",
            image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef"
        }
    ];

    
    const filteredProperties= properties.filter((property)=>{
        const matchesLocation= property.location.toLowerCase().includes(location.toLowerCase());
        const matchesType= propertyType === "" || property.type === propertyType;

        return matchesLocation && matchesType;
    });

    return (
        <div className="home">
            <section className='hero'>
                <h1>Find Your Perfect Property</h1>

                <p>
                    Discover houses, apartments and lands
                    that match your needs.
                </p>

                <div className="search-box">
                    <input type="text" value={location} 
                    onChange={
                        (e)=>{
                            setLocation(e.target.value);
                            setSearched(false);}
                    } placeholder="Enter Location"/>

                    <select 
                        value={propertyType}
                        onChange={
                            (e) => {
                                setPropertyType(e.target.value);
                                setSearched(false);
                            }}
                    >
                        <option value="">Property Type</option>
                        <option value="House">House</option>
                        <option value="Flat">Flat</option>
                        <option value="Land">Land</option>
                    </select>
                    <button onClick={handlesearch}>Search</button>
                </div>
            </section>
            <div className="property-list">
                {properties.map((property) => (
                    <PropertyCard
                        key={property.id}
                        name={property.name}
                        location={property.location}
                        price={property.price}
                        type={property.type}
                        image={property.image}
                    />
                ))}
            </div>
            {searched && (
                <div>
                    <h2>Search Results</h2>
                    <p>Location: {location}</p>
                    <p>Property Type: {propertyType}</p>
                </div>
            )}
        </div>
    )
}

export default Home;