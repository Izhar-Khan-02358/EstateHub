import { useNavigate } from "react-router-dom";

function PropertyCard({ id, name, location, price, type, image }) {
    const navigate = useNavigate();
    return(
        <div className="property-card">
            <img src={image} alt={name} />

            <div className="property-info">
                <h3>{name}</h3>
                <p>Location: {location}</p>
                <h4>₹{price}</h4>
                <p>Type: {type}</p>
                <button onClick={() => navigate(`/properties/${id}`)}>
                    View Details
                </button>
            </div>
        </div>
    )
}

export default PropertyCard;