import { useParams, useNavigate } from "react-router-dom";
import { properties } from "../data/properties";
import "./PropertyDetails.css";

function PropertyDetails() {
    const navigate = useNavigate();
    const { id } = useParams();
    const property=properties.find((p)=>p.id===Number(id))
    if(!property){
            return( <h1>Property not found.</h1>)
    }else{
        return(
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
    
}

export default PropertyDetails;