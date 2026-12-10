
import { useNavigate } from "react-router-dom";

function PropertyCard({ id, name, location, price, type, description, image }) {
    const navigate = useNavigate();

    console.log("PropertyCard received ID:", id);

    const handleViewDetails = () => {
        console.log("ID on button click:", id);
        navigate(`/property/${id}`);
    };

    return (
        <div className="property-card">
            <img src={image} alt={name} />

            <div className="property-info">
                <h3>{name}</h3>
                <p>Location: {location}</p>
                <h4>₹{price}</h4>
                <p>Type: {type}</p>

                <button onClick={handleViewDetails}>
                    View Details
                </button>
            </div>
        </div>
    );
}

export default PropertyCard;
