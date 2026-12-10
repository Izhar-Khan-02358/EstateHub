import { useState, useEffect } from "react";
import PropertyCard from "../components/Propertycard";
import "./Properties.css";

function Properties() {
    const [backendProperties, setBackendProperties] = useState([]);

    useEffect(() => {
        fetch("http://localhost:5000/api/properties")
            .then((response) => response.json())
            .then((data) => {
                console.log("API Response:", data);

                setBackendProperties(data);
            })
            .catch((error) => console.log(error));
    }, []);

    return (
        <div className="properties-page">
            <h1>Available Properties</h1>

            <div className="property-list">
                {backendProperties.length > 0 ? (
                    backendProperties.map((property) => {
                        console.log("Property object:", property);
                        console.log("Property ID:", property._id);

                        return (
                            <PropertyCard
                                key={property._id}
                                id={property._id}
                                name={property.name}
                                location={property.location}
                                price={property.price}
                                type={property.type}
                                description={property.description}
                                image={property.image}
                            />
                        );
                    })
                ) : (
                    <h2>No properties available.</h2>
                )}
            </div>
        </div>
    );
}

export default Properties;
