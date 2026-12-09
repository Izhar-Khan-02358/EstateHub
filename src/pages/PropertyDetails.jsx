
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "./PropertyDetails.css";

function PropertyDetails() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [backendProperties, setBackendProperties] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("http://localhost:5000/api/properties")
            .then((response) => response.json())
            .then((data) => setBackendProperties(data))
            .catch((error) => console.log(error))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return <h2>Loading property details...</h2>;
    }

    const property = backendProperties.find(
        (p) => p.id === Number(id)
    );

    if (!property) {
        return <h1>Property not found.</h1>;
    }

    return (
        <div className="property-details">
            <img src={property.image} alt={property.name} />
            <h3>{property.name}</h3>
            <p>{property.location}</p>
            <p>{property.description}</p>
            <p>Price: ₹{property.price}</p>
            <p>{property.type}</p>

            <button onClick={() => navigate("/properties")}>
                Back to Properties
            </button>
        </div>
    );
}

export default PropertyDetails;
