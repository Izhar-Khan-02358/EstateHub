import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/useAuth";
import PropertyCard from "../components/Propertycard";
import { getPropertyAddress } from "../utils/propertyFormat";
import "./BuyerDashboard.css";

function BuyerDashboard() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState("favourites");
    const [favourites, setFavourites] = useState([]);
    const [enquiries, setEnquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([apiRequest("/favourites"), apiRequest("/enquiries/my")])
            .then(([favData, enquiryData]) => {
                setFavourites(favData || []);
                setEnquiries(enquiryData || []);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    const handleRemoveFavourite = async (propertyId) => {
        try {
            await apiRequest(`/favourites/${propertyId}`, { method: "DELETE" });
            setFavourites((prev) => prev.filter((item) => item._id !== propertyId));
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="buyer-dashboard container">
            <div className="buyer-header">
                <div>
                    <h1>Buyer Dashboard</h1>
                    <p>Welcome back, {user?.name}. Track your saved homes and seller enquiries.</p>
                </div>

                <div className="buyer-stats">
                    <div className="buyer-stat-pill">
                        <strong>{favourites.length}</strong> Saved
                    </div>
                    <div className="buyer-stat-pill">
                        <strong>{enquiries.length}</strong> Enquiries
                    </div>
                </div>
            </div>

            <div className="dashboard-tabs">
                <button
                    type="button"
                    className={`dashboard-tab ${activeTab === "favourites" ? "active" : ""}`}
                    onClick={() => setActiveTab("favourites")}
                >
                    Saved Properties ({favourites.length})
                </button>
                <button
                    type="button"
                    className={`dashboard-tab ${activeTab === "enquiries" ? "active" : ""}`}
                    onClick={() => setActiveTab("enquiries")}
                >
                    My Enquiries ({enquiries.length})
                </button>
            </div>

            {error && <div className="dashboard-alert error">{error}</div>}

            {loading ? (
                <p>Loading your dashboard...</p>
            ) : activeTab === "favourites" ? (
                favourites.length > 0 ? (
                    <div className="buyer-grid">
                        {favourites.map((property) => (
                            <PropertyCard
                                key={property._id}
                                id={property._id}
                                name={property.name}
                                location={getPropertyAddress(property)}
                                price={property.price}
                                type={property.type}
                                image={property.image}
                                bedrooms={property.bedrooms}
                                bathrooms={property.bathrooms}
                                areaSqFt={property.areaSqFt}
                                isSaved
                                onToggleFavourite={handleRemoveFavourite}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="buyer-empty">
                        <h3>No saved properties yet</h3>
                        <p>Browse listings and click &ldquo;Save&rdquo; on properties you like.</p>
                        <Link to="/properties">Explore Properties</Link>
                    </div>
                )
            ) : enquiries.length > 0 ? (
                <div className="enquiries-list">
                    {enquiries.map((enquiry) => (
                        <div key={enquiry._id} className="enquiry-card">
                            {enquiry.property?.image && (
                                <img src={enquiry.property.image} alt={enquiry.property.name} />
                            )}
                            <div className="enquiry-body">
                                <div className="enquiry-top">
                                    <h3>{enquiry.property?.name || "Property Listing"}</h3>
                                    <span className={`status-badge ${enquiry.status}`}>
                                        {enquiry.status}
                                    </span>
                                </div>
                                <p className="enquiry-meta">
                                    {getPropertyAddress(enquiry.property)} &bull; Seller:{" "}
                                    {enquiry.seller?.name} ({enquiry.seller?.email})
                                </p>
                                <p className="enquiry-message">{enquiry.message}</p>
                                <div className="enquiry-footer">
                                    <span>Your Phone: {enquiry.phone}</span>
                                    <span>
                                        Sent on{" "}
                                        {new Date(enquiry.createdAt).toLocaleDateString("en-IN")}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="buyer-empty">
                    <h3>No enquiries sent yet</h3>
                    <p>Open any property listing to contact the seller directly.</p>
                    <Link to="/properties">Browse Properties</Link>
                </div>
            )}
        </div>
    );
}

export default BuyerDashboard;
