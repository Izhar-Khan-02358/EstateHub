import "./Home.css";
import { useState } from "react";

function Home() {
    const [location, setLocation]=useState("");
    const [propertyType, setPropertyType]=useState("");
    const [searched, setSearched]=useState(false);
    function handlesearch() {
        if (!location.trim()) {
            return;
        }
        console.log(location,propertyType);
        setSearched(true);
    }
    return (
        <div className="home">
            <section className='hero'>
                <h1>Find Your Perfect Property</h1>

                <p>
                    Discover houses, apartments and lands
                    that match your needs.
                </p>

                <div className="search-box">
                    <input type="text" value={location} 
                    onChange={
                        (e)=>{
                            setLocation(e.target.value);
                            setSearched(false);}
                    } placeholder="Enter Location"/>

                    <select 
                        value={propertyType}
                        onChange={
                            (e) => {
                                setPropertyType(e.target.value);
                                setSearched(false);
                            }}
                    >
                        <option value="">Property Type</option>
                        <option value="House">House</option>
                        <option value="Flat">Flat</option>
                        <option value="Land">Land</option>
                    </select>
                    <button onClick={handlesearch}>Search</button>
                    {searched && (
                        <div>
                            <h2>Search Results</h2>
                            <p>Location: {location}</p>
                            <p>Property Type: {propertyType}</p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    )
}

export default Home;