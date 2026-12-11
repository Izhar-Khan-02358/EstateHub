const test = require("node:test");
const assert = require("node:assert/strict");

const { validateNearbyQuery } = require("../controllers/propertyController");

test("validateNearbyQuery rejects missing coordinates", () => {
    const res = validateNearbyQuery({ radius: "5" });
    assert.ok(res.error);
});

test("validateNearbyQuery rejects out-of-range longitude or latitude", () => {
    assert.ok(validateNearbyQuery({ longitude: "190", latitude: "18.5", radius: "5" }).error);
    assert.ok(validateNearbyQuery({ longitude: "73.8", latitude: "-95", radius: "5" }).error);
});

test("validateNearbyQuery rejects negative or excessive radius", () => {
    assert.ok(validateNearbyQuery({ longitude: "73.8", latitude: "18.5", radius: "-2" }).error);
    assert.ok(validateNearbyQuery({ longitude: "73.8", latitude: "18.5", radius: "500" }).error);
});

test("validateNearbyQuery rejects invalid property type and inverted price range", () => {
    assert.ok(
        validateNearbyQuery({ longitude: "73.8", latitude: "18.5", radius: "5", type: "Castle" })
            .error
    );
    assert.ok(
        validateNearbyQuery({
            longitude: "73.8",
            latitude: "18.5",
            radius: "5",
            minPrice: "9000000",
            maxPrice: "5000000"
        }).error
    );
});

test("validateNearbyQuery converts valid km radius to meters and preserves filters", () => {
    const res = validateNearbyQuery({
        longitude: "73.8567",
        latitude: "18.5204",
        radius: "5",
        type: "Flat",
        minPrice: "5000000",
        maxPrice: "15000000",
        sort: "price_asc"
    });

    assert.equal(res.error, undefined);
    assert.equal(res.lng, 73.8567);
    assert.equal(res.lat, 18.5204);
    assert.equal(res.radiusMeters, 5000);
    assert.equal(res.type, "Flat");
    assert.equal(res.sort, "price_asc");
});

test("validateNearbyQuery validates preferredOccupants", () => {
    const valid = validateNearbyQuery({
        longitude: "73.8567",
        latitude: "18.5204",
        radius: "5",
        preferredOccupants: "Bachelors"
    });
    assert.equal(valid.error, undefined);
    assert.equal(valid.preferredOccupants, "Bachelors");

    const invalid = validateNearbyQuery({
        longitude: "73.8567",
        latitude: "18.5204",
        radius: "5",
        preferredOccupants: "InvalidGroup"
    });
    assert.ok(invalid.error);
});
