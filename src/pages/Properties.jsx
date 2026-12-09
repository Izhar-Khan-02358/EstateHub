import { useState, useEffect } from "react";
import PropertyCard from "../components/Propertycard";
import "./Properties.css";

function Properties() {
    const [backendProperties, setBackendProperties] = useState([]);

    useEffect(() => {
        fetch("http://localhost:5000/api/properties")
            .then((response) => response.json())
            .then((data) => setBackendProperties(data))
            .catch((error) => console.log(error));
    }, []);

    return (
        <div className="properties-page">
            <h1>Available Properties</h1>

            <div className="property-list">
                {backendProperties.length > 0 ? (
                    backendProperties.map((property) => (
                        <PropertyCard
                            key={property.id}
                            id={property.id}
                            name={property.name}
                            location={property.location}
                            price={property.price}
                            type={property.type}
                            description={property.description}
                            image={property.image}
                        />
                    ))
                ) : (
                    <h2>No properties available.</h2>
                )}
            </div>
        </div>
    );
}

export default Properties;
