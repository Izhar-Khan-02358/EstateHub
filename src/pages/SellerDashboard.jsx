import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/useAuth";
import { getPropertyAddress, getPropertyCoordinates } from "../utils/propertyFormat";
import "./SellerDashboard.css";

const INITIAL_FORM = {
    name: "",
    address: "",
    longitude: "",
    latitude: "",
    price: "",
    type: "House",
    bedrooms: "3",
    bathrooms: "2",
    areaSqFt: "1500",
    status: "available",
    preferredOccupants: "Anyone",
    furnishing: "Semi-Furnished",
    petPolicy: "No Pets",
    houseNotes: "",
    communityType: "Gated Society",
    neighbourhoodDetails: "",
    sellerPhone: "",
    description: "",
    images: [""]
};

function SellerDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("listings");
    const [properties, setProperties] = useState([]);
    const [enquiries, setEnquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        Promise.all([apiRequest("/properties/my"), apiRequest("/enquiries/seller")])
            .then(([propData, enquiryData]) => {
                setProperties(propData || []);
                setEnquiries(enquiryData || []);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const openCreateForm = () => {
        setEditingId(null);
        setFormData(INITIAL_FORM);
        setError("");
        setSuccess("");
        setActiveTab("listings");
        setShowForm(true);
    };

    const openEditForm = (property) => {
        const coords = getPropertyCoordinates(property);
        const existingImages = property.images?.length
            ? property.images
            : property.image
                ? [property.image]
                : [""];
        setEditingId(property._id);
        setFormData({
            name: property.name,
            address: getPropertyAddress(property),
            longitude: coords ? String(coords.lng) : "",
            latitude: coords ? String(coords.lat) : "",
            price: String(property.price),
            type: property.type,
            bedrooms: String(property.bedrooms ?? 0),
            bathrooms: String(property.bathrooms ?? 0),
            areaSqFt: String(property.areaSqFt ?? 0),
            status: property.status || "available",
            preferredOccupants: property.preferredOccupants || "Anyone",
            furnishing: property.furnishing || "Unfurnished",
            petPolicy: property.petPolicy || "No Pets",
            houseNotes: property.houseNotes || "",
            communityType: property.communityType || "Gated Society",
            neighbourhoodDetails: property.neighbourhoodDetails || "",
            sellerPhone: property.sellerPhone || "",
            description: property.description,
            images: existingImages
        });
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setFormData(INITIAL_FORM);
    };

    const handleUseCurrentLocation = () => {
        if (!navigator.geolocation) {
            setError("Geolocation is not supported by your browser.");
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setFormData((prev) => ({
                    ...prev,
                    latitude: pos.coords.latitude.toFixed(6),
                    longitude: pos.coords.longitude.toFixed(6)
                }));
            },
            () => {
                setError("Location permission denied. Please enter longitude and latitude manually.");
            }
        );
    };

    const handleImageChange = (index, value) => {
        setFormData((prev) => {
            const nextImages = [...prev.images];
            nextImages[index] = value;
            return { ...prev, images: nextImages };
        });
    };

    const handleAddImageField = () => {
        setFormData((prev) => ({
            ...prev,
            images: [...prev.images, ""]
        }));
    };

    const handleRemoveImageField = (index) => {
        setFormData((prev) => {
            if (prev.images.length <= 1) return prev;
            return {
                ...prev,
                images: prev.images.filter((_, idx) => idx !== index)
            };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        const cleanedImages = [...new Set(formData.images.map((u) => u.trim()).filter(Boolean))];
        const primaryImage = cleanedImages[0] || "";

        const lng = Number(formData.longitude);
        const lat = Number(formData.latitude);

        if (
            formData.longitude === "" ||
            formData.latitude === "" ||
            !Number.isFinite(lng) ||
            !Number.isFinite(lat) ||
            lng < -180 ||
            lng > 180 ||
            lat < -90 ||
            lat > 90
        ) {
            setError("Please enter valid longitude (-180 to 180) and latitude (-90 to 90) coordinates.");
            return;
        }

        const payload = {
            name: formData.name.trim(),
            address: formData.address.trim(),
            location: {
                type: "Point",
                coordinates: [lng, lat]
            },
            price: Number(formData.price),
            type: formData.type,
            bedrooms: Math.max(0, Number(formData.bedrooms) || 0),
            bathrooms: Math.max(0, Number(formData.bathrooms) || 0),
            areaSqFt: Math.max(0, Number(formData.areaSqFt) || 0),
            status: formData.status,
            preferredOccupants: formData.preferredOccupants,
            furnishing: formData.furnishing,
            petPolicy: formData.petPolicy,
            houseNotes: formData.houseNotes.trim(),
            communityType: formData.communityType,
            neighbourhoodDetails: formData.neighbourhoodDetails.trim(),
            sellerPhone: formData.sellerPhone.trim(),
            description: formData.description.trim(),
            image: primaryImage,
            images: cleanedImages
        };

        if (
            !payload.name ||
            !payload.address ||
            !payload.description ||
            !payload.image ||
            Number.isNaN(payload.price) ||
            payload.price <= 0
        ) {
            setError("Please fill in all required fields with a valid positive price.");
            return;
        }

        try {
            setSubmitting(true);
            if (editingId) {
                const updated = await apiRequest(`/properties/${editingId}`, {
                    method: "PUT",
                    body: JSON.stringify(payload)
                });
                setProperties((prev) => prev.map((item) => (item._id === editingId ? updated : item)));
                setSuccess("Property updated successfully.");
            } else {
                const created = await apiRequest("/properties", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
                setProperties((prev) => [created, ...prev]);
                setSuccess("Property listed successfully.");
            }
            closeForm();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this property?")) {
            return;
        }

        setError("");
        setSuccess("");

        try {
            await apiRequest(`/properties/${id}`, { method: "DELETE" });
            setProperties((prev) => prev.filter((item) => item._id !== id));
            setSuccess("Property deleted successfully.");
        } catch (err) {
            setError(err.message);
        }
    };

    const handleEnquiryStatusChange = async (enquiryId, status) => {
        setError("");
        setSuccess("");
        try {
            const updated = await apiRequest(`/enquiries/${enquiryId}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status })
            });
            setEnquiries((prev) => prev.map((item) => (item._id === enquiryId ? updated : item)));
            setSuccess("Enquiry status updated.");
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="seller-dashboard">
            <div className="dashboard-header">
                <div>
                    <h1>Seller Dashboard</h1>
                    <p>
                        Welcome, {user?.name}. You have {properties.length} listing(s) and{" "}
                        {enquiries.length} buyer enquiry(ies).
                    </p>
                </div>

                <button type="button" className="btn-primary" onClick={openCreateForm}>
                    + Add New Property
                </button>
            </div>

            <div className="seller-tabs">
                <button
                    type="button"
                    className={`seller-tab ${activeTab === "listings" ? "active" : ""}`}
                    onClick={() => setActiveTab("listings")}
                >
                    My Listings ({properties.length})
                </button>
                <button
                    type="button"
                    className={`seller-tab ${activeTab === "enquiries" ? "active" : ""}`}
                    onClick={() => setActiveTab("enquiries")}
                >
                    Incoming Enquiries ({enquiries.length})
                </button>
            </div>

            {error && <div className="dashboard-alert error">{error}</div>}
            {success && <div className="dashboard-alert success">{success}</div>}

            {showForm && activeTab === "listings" && (
                <div className="property-form-card">
                    <h2>{editingId ? "Edit Property" : "Add New Property"}</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="property-form-grid">
                            <div className="form-field">
                                <label htmlFor="prop-name">Property Name</label>
                                <input
                                    id="prop-name"
                                    name="name"
                                    type="text"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Modern 3BHK Apartment"
                                    required
                                />
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-address">City / Area Address</label>
                                <input
                                    id="prop-address"
                                    name="address"
                                    type="text"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Koregaon Park, Pune"
                                    required
                                />
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-longitude">Longitude</label>
                                <input
                                    id="prop-longitude"
                                    name="longitude"
                                    type="number"
                                    step="any"
                                    value={formData.longitude}
                                    onChange={handleChange}
                                    placeholder="73.8937"
                                    required
                                />
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-latitude">
                                    Latitude{" "}
                                    <button
                                        type="button"
                                        onClick={handleUseCurrentLocation}
                                        style={{
                                            marginLeft: "6px",
                                            fontSize: "12px",
                                            color: "var(--emerald)",
                                            background: "none",
                                            border: "none",
                                            cursor: "pointer",
                                            fontWeight: 700
                                        }}
                                    >
                                        (Use Current)
                                    </button>
                                </label>
                                <input
                                    id="prop-latitude"
                                    name="latitude"
                                    type="number"
                                    step="any"
                                    value={formData.latitude}
                                    onChange={handleChange}
                                    placeholder="18.5362"
                                    required
                                />
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-price">Price (₹)</label>
                                <input
                                    id="prop-price"
                                    name="price"
                                    type="number"
                                    min="1"
                                    value={formData.price}
                                    onChange={handleChange}
                                    placeholder="6500000"
                                    required
                                />
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-type">Property Type</label>
                                <select
                                    id="prop-type"
                                    name="type"
                                    value={formData.type}
                                    onChange={handleChange}
                                >
                                    <option value="House">House</option>
                                    <option value="Flat">Flat</option>
                                    <option value="Land">Land</option>
                                </select>
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-beds">Bedrooms</label>
                                <input
                                    id="prop-beds"
                                    name="bedrooms"
                                    type="number"
                                    min="0"
                                    value={formData.bedrooms}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-baths">Bathrooms</label>
                                <input
                                    id="prop-baths"
                                    name="bathrooms"
                                    type="number"
                                    min="0"
                                    value={formData.bathrooms}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-area">Area (Sq. Ft.)</label>
                                <input
                                    id="prop-area"
                                    name="areaSqFt"
                                    type="number"
                                    min="0"
                                    value={formData.areaSqFt}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-status">Status</label>
                                <select
                                    id="prop-status"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                >
                                    <option value="available">Available</option>
                                    <option value="sold">Sold</option>
                                </select>
                            </div>

                            <div className="form-field full-width">
                                <div className="multi-image-header">
                                    <label>Property Photos (Add multiple angles)</label>
                                    <button
                                        type="button"
                                        className="add-photo-btn"
                                        onClick={handleAddImageField}
                                    >
                                        + Add Another Photo
                                    </button>
                                </div>

                                <div className="multi-image-list">
                                    {formData.images.map((imgUrl, index) => (
                                        <div key={index} className="multi-image-row">
                                            <div className="multi-image-preview">
                                                {imgUrl.trim() ? (
                                                    <img src={imgUrl.trim()} alt={`Preview ${index + 1}`} />
                                                ) : (
                                                    <span>#{index + 1}</span>
                                                )}
                                            </div>
                                            <input
                                                type="url"
                                                value={imgUrl}
                                                onChange={(e) => handleImageChange(index, e.target.value)}
                                                placeholder={
                                                    index === 0
                                                        ? "Cover Photo URL (required)"
                                                        : `Angle / Room Photo ${index + 1} URL`
                                                }
                                                required={index === 0}
                                            />
                                            {formData.images.length > 1 && (
                                                <button
                                                    type="button"
                                                    className="remove-photo-btn"
                                                    onClick={() => handleRemoveImageField(index)}
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="form-field full-width">
                                <label htmlFor="prop-description">Description</label>
                                <textarea
                                    id="prop-description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe the property, bedrooms, amenities, and neighborhood..."
                                    required
                                />
                            </div>

                            <div className="form-section-divider full-width">
                                <h3>Occupancy &amp; Property Preferences</h3>
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-occupants">Preferred Occupants</label>
                                <select
                                    id="prop-occupants"
                                    name="preferredOccupants"
                                    value={formData.preferredOccupants}
                                    onChange={handleChange}
                                >
                                    <option value="Anyone">Anyone (No Preference)</option>
                                    <option value="Families">Families</option>
                                    <option value="Bachelors">Bachelors</option>
                                    <option value="Working Professionals">Working Professionals</option>
                                    <option value="Students">Students</option>
                                    <option value="Seniors">Seniors</option>
                                </select>
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-furnishing">Furnishing Status</label>
                                <select
                                    id="prop-furnishing"
                                    name="furnishing"
                                    value={formData.furnishing}
                                    onChange={handleChange}
                                >
                                    <option value="Unfurnished">Unfurnished</option>
                                    <option value="Semi-Furnished">Semi-Furnished</option>
                                    <option value="Furnished">Furnished</option>
                                </select>
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-pets">Pet Policy</label>
                                <select
                                    id="prop-pets"
                                    name="petPolicy"
                                    value={formData.petPolicy}
                                    onChange={handleChange}
                                >
                                    <option value="No Pets">No Pets</option>
                                    <option value="Pets Allowed">Pets Allowed</option>
                                </select>
                            </div>

                            <div className="form-field full-width">
                                <label htmlFor="prop-house-notes">
                                    House Rules &amp; Terms (optional)
                                </label>
                                <textarea
                                    id="prop-house-notes"
                                    name="houseNotes"
                                    value={formData.houseNotes}
                                    onChange={handleChange}
                                    placeholder="e.g., Covered 1-car parking included, society maintenance charges, minimum lease/possession terms..."
                                />
                            </div>

                            <div className="form-section-divider full-width">
                                <h3>Neighbourhood &amp; Surroundings</h3>
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-community">Community Type</label>
                                <select
                                    id="prop-community"
                                    name="communityType"
                                    value={formData.communityType}
                                    onChange={handleChange}
                                >
                                    <option value="Gated Society">Gated Society</option>
                                    <option value="Apartment Complex">Apartment Complex</option>
                                    <option value="Quiet Residential Lane">Quiet Residential Lane</option>
                                    <option value="Township">Township</option>
                                    <option value="Mixed-Use Area">Mixed-Use Area</option>
                                </select>
                            </div>

                            <div className="form-field">
                                <label htmlFor="prop-seller-phone">
                                    Seller Contact Phone (optional)
                                </label>
                                <input
                                    id="prop-seller-phone"
                                    name="sellerPhone"
                                    type="tel"
                                    value={formData.sellerPhone}
                                    onChange={handleChange}
                                    placeholder="+91 98765 43210"
                                />
                            </div>

                            <div className="form-field full-width">
                                <label htmlFor="prop-neighbourhood">
                                    Nearby Landmarks &amp; Surroundings (optional)
                                </label>
                                <textarea
                                    id="prop-neighbourhood"
                                    name="neighbourhoodDetails"
                                    value={formData.neighbourhoodDetails}
                                    onChange={handleChange}
                                    placeholder="e.g., 5 mins from Metro Station, adjacent to City Park, reputable schools and hospitals within 2 km..."
                                />
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="submit" className="btn-primary" disabled={submitting}>
                                {submitting
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Property"
                                        : "Create Property"}
                            </button>
                            <button type="button" className="btn-secondary" onClick={closeForm}>
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {loading ? (
                <p>Loading your dashboard...</p>
            ) : activeTab === "listings" ? (
                properties.length === 0 ? (
                    <div className="empty-state">
                        <h3>No listings yet</h3>
                        <p>Click &ldquo;+ Add New Property&rdquo; above to publish your first listing.</p>
                    </div>
                ) : (
                    <div className="seller-listings-grid">
                        {properties.map((property) => (
                            <div key={property._id} className="seller-property-card">
                                <img src={property.image} alt={property.name} />
                                <div className="seller-property-body">
                                    <h3>{property.name}</h3>
                                    <p className="seller-property-meta">
                                        {getPropertyAddress(property)} &bull; {property.type}
                                    </p>
                                    <p className="seller-property-price">
                                        ₹{Number(property.price).toLocaleString("en-IN")}
                                    </p>
                                    <div className="seller-property-actions">
                                        <button
                                            type="button"
                                            className="btn-secondary"
                                            onClick={() => navigate(`/property/${property._id}`)}
                                        >
                                            View
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-primary"
                                            onClick={() => openEditForm(property)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-danger"
                                            onClick={() => handleDelete(property._id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            ) : enquiries.length === 0 ? (
                <div className="empty-state">
                    <h3>No enquiries yet</h3>
                    <p>When buyers contact you about your properties, they will appear here.</p>
                </div>
            ) : (
                <div className="seller-enquiries-list">
                    {enquiries.map((enquiry) => (
                        <div key={enquiry._id} className="seller-enquiry-card">
                            <div>
                                <h3>{enquiry.property?.name || "Property"}</h3>
                                <p className="seller-property-meta">
                                    From: <strong>{enquiry.buyer?.name}</strong> ({enquiry.buyer?.email})
                                    &bull; Phone: <strong>{enquiry.phone}</strong>
                                </p>
                                <p className="seller-enquiry-msg">{enquiry.message}</p>
                            </div>
                            <div className="seller-enquiry-controls">
                                <label htmlFor={`status-${enquiry._id}`}>Status</label>
                                <select
                                    id={`status-${enquiry._id}`}
                                    value={enquiry.status}
                                    onChange={(e) =>
                                        handleEnquiryStatusChange(enquiry._id, e.target.value)
                                    }
                                >
                                    <option value="pending">Pending</option>
                                    <option value="contacted">Contacted</option>
                                    <option value="closed">Closed</option>
                                </select>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default SellerDashboard;
