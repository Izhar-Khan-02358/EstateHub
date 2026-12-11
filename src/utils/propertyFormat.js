export function getPropertyAddress(property) {
    if (!property) return "";
    if (property.address) return property.address;
    if (typeof property.location === "string") return property.location;
    return "Location unavailable";
}

export function getPropertyCoordinates(property) {
    const coords = property?.location?.coordinates;
    if (
        Array.isArray(coords) &&
        coords.length === 2 &&
        Number.isFinite(coords[0]) &&
        Number.isFinite(coords[1])
    ) {
        return { lng: coords[0], lat: coords[1] };
    }
    return null;
}
