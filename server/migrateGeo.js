require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Property = require("./models/Property");

/**
 * Manually supplied [longitude, latitude] coordinates for known sample properties.
 * Never generated randomly. Any property not matched here will be listed so
 * coordinates can be supplied manually.
 */
const KNOWN_COORDINATES_BY_NAME = {
    "Skyline Crest 3BHK Residence": { address: "Koregaon Park, Pune", coordinates: [73.8937, 18.5362] },
    "Emerald Courtyard Villa": { address: "Whitefield, Bengaluru", coordinates: [77.7499, 12.9698] },
    "Marine Breeze Sea-View Flat": { address: "Bandra West, Mumbai", coordinates: [72.8295, 19.0596] },
    "Heritage Stone Bungalow": { address: "Vaishali Nagar, Jaipur", coordinates: [75.7478, 26.9124] },
    "Jubilee Hills Prime Plot": { address: "Jubilee Hills, Hyderabad", coordinates: [78.4071, 17.4326] },
    "Golf Course Executive Suite": { address: "Golf Course Ext. Rd, Gurugram", coordinates: [77.0815, 28.4195] },
    "Sahyadri Foothills Homestead": { address: "Mulshi, Pune", coordinates: [73.5136, 18.5011] },
    "Indiranagar Duplex Home": { address: "Indiranagar, Bengaluru", coordinates: [77.6412, 12.9784] },
    "Backwater Haven 2BHK Flat": { address: "Marine Drive, Kochi", coordinates: [76.2753, 9.9772] },
    "Beautiful Family House": { address: "Baner, Pune", coordinates: [73.7868, 18.5590] }
};

function hasValidGeoJSON(location) {
    return (
        location &&
        typeof location === "object" &&
        location.type === "Point" &&
        Array.isArray(location.coordinates) &&
        location.coordinates.length === 2 &&
        Number.isFinite(location.coordinates[0]) &&
        Number.isFinite(location.coordinates[1])
    );
}

async function migrate() {
    await connectDB();

    const collection = mongoose.connection.collection("properties");
    const docs = await collection.find({}).toArray();

    let migratedCount = 0;
    let alreadyValidCount = 0;
    const needsManualData = [];

    for (const doc of docs) {
        const currentAddress =
            doc.address || (typeof doc.location === "string" ? doc.location : "");

        if (hasValidGeoJSON(doc.location) && doc.address) {
            alreadyValidCount += 1;
            continue;
        }

        const manualEntry = KNOWN_COORDINATES_BY_NAME[doc.name];

        if (hasValidGeoJSON(doc.location) && !doc.address) {
            await collection.updateOne(
                { _id: doc._id },
                { $set: { address: currentAddress || "Unknown Location" } }
            );
            migratedCount += 1;
        } else if (manualEntry) {
            await collection.updateOne(
                { _id: doc._id },
                {
                    $set: {
                        address: doc.address || manualEntry.address || currentAddress,
                        location: {
                            type: "Point",
                            coordinates: manualEntry.coordinates
                        }
                    }
                }
            );
            migratedCount += 1;
        } else {
            // Preserve existing address if location was a string, and flag for manual coordinates
            if (typeof doc.location === "string" && !doc.address) {
                await collection.updateOne(
                    { _id: doc._id },
                    { $set: { address: doc.location } }
                );
            }
            needsManualData.push({
                id: doc._id.toString(),
                name: doc.name,
                address: currentAddress
            });
        }
    }

    console.log(`Migration summary: ${migratedCount} migrated, ${alreadyValidCount} already valid.`);

    if (needsManualData.length > 0) {
        console.warn("Properties still missing valid GeoJSON coordinates (add manually):");
        console.table(needsManualData);
    } else {
        await Property.createIndexes();
        const indexes = await collection.indexes();
        console.log("Verified MongoDB indexes on 'properties':", indexes.map((idx) => idx.name));
    }

    await mongoose.disconnect();
}

migrate().catch((err) => {
    console.error("Migration failed:", err);
    process.exit(1);
});
