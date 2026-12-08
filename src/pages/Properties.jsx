import { properties } from "../data/properties";
import PropertyCard from "../components/Propertycard";
import "./Properties.css";

function Properties() {
    return (
        <div className="properties-page">
            <h1>Available Properties</h1>
            <div className="property-list">
                {properties.map((property) => (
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
                ))}
            </div>
        </div>
    );
}

export default Properties;
