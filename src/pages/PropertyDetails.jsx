import { useParams, useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/useAuth";
import PropertyMap from "../components/PropertyMap";
import { getPropertyAddress, getPropertyCoordinates } from "../utils/propertyFormat";
import "./PropertyDetails.css";

function PropertyDetails() {
    const navigate = useNavigate();
    const { id } = useParams();
    const { user } = useAuth();

    const [property, setProperty] = useState(null);
    const [activeImage, setActiveImage] = useState("");
    const [loading, setLoading] = useState(true);

    const [isSaved, setIsSaved] = useState(false);
    const [favMessage, setFavMessage] = useState("");

    const [phone, setPhone] = useState("");
    const [message, setMessage] = useState("");
    const [enquiryStatus, setEnquiryStatus] = useState({ type: "", text: "" });
    const [sendingEnquiry, setSendingEnquiry] = useState(false);

    useEffect(() => {
        apiRequest(`/properties/${id}`)
            .then((data) => {
                setProperty(data);
                const firstImg = data.images?.length ? data.images[0] : data.image;
                setActiveImage(firstImg);
            })
            .catch(() => setProperty(null))
            .finally(() => setLoading(false));
    }, [id]);

    useEffect(() => {
        if (user?.role !== "buyer") {
            return;
        }

        apiRequest("/favourites")
            .then((favs) => {
                setIsSaved(favs.some((item) => item._id === id));
            })
            .catch(() => {});
    }, [user, id]);

    const handleToggleFavourite = async () => {
        setFavMessage("");
        try {
            const res = await apiRequest(`/favourites/${id}`, { method: "POST" });
            setIsSaved(res.saved);
            setFavMessage(res.message);
        } catch (err) {
            setFavMessage(err.message);
        }
    };

    const handleEnquirySubmit = async (e) => {
        e.preventDefault();
        setEnquiryStatus({ type: "", text: "" });

        if (!phone.trim() || !message.trim()) {
            setEnquiryStatus({ type: "error", text: "Please enter your phone number and message." });
            return;
        }

        try {
            setSendingEnquiry(true);
            await apiRequest("/enquiries", {
                method: "POST",
                body: JSON.stringify({
                    propertyId: id,
                    phone: phone.trim(),
                    message: message.trim()
                })
            });
            setEnquiryStatus({
                type: "success",
                text: "Enquiry sent! You can track its status in your Buyer Dashboard."
            });
            setPhone("");
            setMessage("");
        } catch (err) {
            setEnquiryStatus({ type: "error", text: err.message });
        } finally {
            setSendingEnquiry(false);
        }
    };

    if (loading) {
        return <div className="details-state container">Loading property details...</div>;
    }

    if (!property) {
        return (
            <div className="details-state container">
                <h2>Property not found</h2>
                <button type="button" className="btn-back" onClick={() => navigate("/properties")}>
                    Back to Properties
                </button>
            </div>
        );
    }

    const gallery = property.images?.length ? property.images : [property.image];
    const displayAddress = getPropertyAddress(property);
    const coords = getPropertyCoordinates(property);

    return (
        <div className="property-details-page container">
            <button type="button" className="btn-back" onClick={() => navigate("/properties")}>
                &larr; Back to Properties
            </button>

            <div className="details-layout">
                <div className="details-main">
                    <div className="gallery-hero">
                        <img src={activeImage || property.image} alt={property.name} />
                        <span className="details-type-badge">{property.type}</span>
                    </div>

                    {gallery.length > 1 && (
                        <div className="gallery-thumbs">
                            {gallery.map((imgUrl, idx) => (
                                <button
                                    key={imgUrl + idx}
                                    type="button"
                                    className={`thumb-btn ${activeImage === imgUrl ? "active" : ""}`}
                                    onClick={() => setActiveImage(imgUrl)}
                                >
                                    <img src={imgUrl} alt={`${property.name} view ${idx + 1}`} />
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="details-header-row">
                        <div>
                            <h1>{property.name}</h1>
                            <p className="details-location">{displayAddress}</p>
                        </div>
                        <div className="details-price">
                            ₹{Number(property.price).toLocaleString("en-IN")}
                        </div>
                    </div>

                    {(property.bedrooms > 0 || property.bathrooms > 0 || property.areaSqFt > 0) && (
                        <div className="details-specs">
                            {property.bedrooms > 0 && (
                                <div className="spec-box">
                                    <strong>{property.bedrooms}</strong>
                                    <span>Bedrooms</span>
                                </div>
                            )}
                            {property.bathrooms > 0 && (
                                <div className="spec-box">
                                    <strong>{property.bathrooms}</strong>
                                    <span>Bathrooms</span>
                                </div>
                            )}
                            {property.areaSqFt > 0 && (
                                <div className="spec-box">
                                    <strong>{property.areaSqFt}</strong>
                                    <span>Sq. Ft.</span>
                                </div>
                            )}
                            <div className="spec-box">
                                <strong style={{ textTransform: "capitalize" }}>
                                    {property.status || "available"}
                                </strong>
                                <span>Status</span>
                            </div>
                        </div>
                    )}

                    <div className="details-description">
                        <h2>About this Property</h2>
                        <p>{property.description}</p>
                    </div>

                    <div className="details-extra-section">
                        <h2>Occupancy &amp; Property Preferences</h2>
                        <div className="preference-pills">
                            <div className="pref-item">
                                <span>Preferred Occupants</span>
                                <strong>{property.preferredOccupants || "Anyone"}</strong>
                            </div>
                            <div className="pref-item">
                                <span>Furnishing</span>
                                <strong>{property.furnishing || "Unfurnished"}</strong>
                            </div>
                            <div className="pref-item">
                                <span>Pet Policy</span>
                                <strong>{property.petPolicy || "No Pets"}</strong>
                            </div>
                        </div>
                        {property.houseNotes && (
                            <p className="extra-notes">{property.houseNotes}</p>
                        )}
                    </div>

                    <div className="details-extra-section">
                        <h2>Neighbourhood &amp; Surroundings</h2>
                        <div className="community-row">
                            <span className="community-badge">
                                {property.communityType || "Gated Society"}
                            </span>
                        </div>
                        <p className="extra-notes">
                            {property.neighbourhoodDetails ||
                                `Located in ${displayAddress} with convenient access to daily essentials, transit, and local amenities.`}
                        </p>
                    </div>

                    {coords && (
                        <div className="details-extra-section">
                            <h2>Property Location on Map</h2>
                            <PropertyMap
                                center={coords}
                                properties={[property]}
                                height="280px"
                            />
                        </div>
                    )}
                </div>

                <aside className="details-sidebar">
                    {property.seller && (
                        <div className="sidebar-card seller-card">
                            <span className="sidebar-label">Listed By</span>
                            <h3>{property.seller.name}</h3>
                            <p>{property.seller.email}</p>
                        </div>
                    )}

                    <div className="sidebar-card">
                        {user?.role === "buyer" ? (
                            <>
                                <button
                                    type="button"
                                    className={`fav-action-btn ${isSaved ? "saved" : ""}`}
                                    onClick={handleToggleFavourite}
                                >
                                    {isSaved ? "♥ Saved in Favourites" : "♡ Save to Favourites"}
                                </button>
                                {favMessage && <p className="fav-feedback">{favMessage}</p>}

                                <h3 className="enquiry-heading">Contact Seller</h3>
                                <p className="enquiry-sub">
                                    Interested in this property? Send a direct enquiry to the seller.
                                </p>

                                {enquiryStatus.text && (
                                    <div className={`enquiry-alert ${enquiryStatus.type}`}>
                                        {enquiryStatus.text}
                                    </div>
                                )}

                                <form className="enquiry-form" onSubmit={handleEnquirySubmit}>
                                    <input
                                        type="tel"
                                        placeholder="Your Phone Number"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        required
                                    />
                                    <textarea
                                        placeholder="Hi, I'm interested in scheduling a visit..."
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        required
                                    />
                                    <button type="submit" disabled={sendingEnquiry}>
                                        {sendingEnquiry ? "Sending..." : "Send Enquiry"}
                                    </button>
                                </form>
                            </>
                        ) : user?.role === "seller" ? (
                            <div className="role-notice">
                                <h3>Seller Account</h3>
                                <p>
                                    You are signed in as a seller. Switch to a buyer account to save
                                    favourites or send property enquiries.
                                </p>
                            </div>
                        ) : (
                            <div className="role-notice">
                                <h3>Interested in this property?</h3>
                                <p>
                                    Sign in as a <strong>Buyer</strong> to save this listing and
                                    contact the seller directly.
                                </p>
                                <Link to="/login" className="sidebar-login-link">
                                    Buyer Login
                                </Link>
                            </div>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
}

export default PropertyDetails;
