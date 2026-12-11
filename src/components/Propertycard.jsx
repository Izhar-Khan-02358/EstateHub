import { useNavigate } from "react-router-dom";
import "./PropertyCard.css";

function PropertyCard({
    id,
    name,
    location,
    price,
    type,
    image,
    bedrooms,
    bathrooms,
    areaSqFt,
    distance,
    isSaved = false,
    onToggleFavourite
}) {
    const navigate = useNavigate();

    const formattedPrice = Number(price).toLocaleString("en-IN");

    return (
        <article className="property-card">
            <div className="property-card-media">
                <img src={image} alt={name} loading="lazy" />
                <span className="property-type-badge">{type}</span>
                {onToggleFavourite && (
                    <button
                        type="button"
                        className={`fav-pill ${isSaved ? "saved" : ""}`}
                        onClick={() => onToggleFavourite(id)}
                        aria-label={isSaved ? "Remove from favourites" : "Save to favourites"}
                        title={isSaved ? "Saved to favourites" : "Save to favourites"}
                    >
                        {isSaved ? "♥ Saved" : "♡ Save"}
                    </button>
                )}
            </div>

            <div className="property-info">
                <div className="property-price">₹{formattedPrice}</div>
                <h3>{name}</h3>
                <p className="property-location">{location}</p>
                {distance !== undefined && distance !== null && (
                    <p className="property-distance">{distance} km away</p>
                )}

                {(bedrooms > 0 || bathrooms > 0 || areaSqFt > 0) && (
                    <div className="property-specs">
                        {bedrooms > 0 && <span>{bedrooms} Beds</span>}
                        {bathrooms > 0 && <span>{bathrooms} Baths</span>}
                        {areaSqFt > 0 && <span>{areaSqFt} sq.ft</span>}
                    </div>
                )}

                <button
                    type="button"
                    className="property-details-btn"
                    onClick={() => navigate(`/property/${id}`)}
                >
                    View Details
                </button>
            </div>
        </article>
    );
}

export default PropertyCard;
