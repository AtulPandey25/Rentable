const OPENCAGE_URL = "https://api.opencagedata.com/geocode/v1/json";
const TIMEOUT_MS = 5000;
// OpenCage confidence (1-10) describes how precise the match is: 10 ≈ within 250 m,
// 6 ≈ within 7.5 km, 1 = more than 25 km. Lower than this usually means only the city matched.
const MIN_CONFIDENCE = 6;

// Thrown when the provider can't answer (missing key, timeout, quota, outage) — not the admin's fault → 502.
export class GeocodingError extends Error {
    constructor(message) {
        super(message);
        this.name = "GeocodingError";
    }
}

// Returns { latitude, longitude, formattedAddress }, or null if the address can't be found precisely enough.
export const geocodeAddress = async (address) => {
    const key = process.env.OPENCAGE_API_KEY;
    if (!key) throw new GeocodingError("OPENCAGE_API_KEY is not set");

    const params = new URLSearchParams({
        q: address,
        key,
        limit: "1",
        countrycode: "in",
        no_annotations: "1",
    });

    let response;
    try {
        response = await fetch(`${OPENCAGE_URL}?${params}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (error) {
        // Never include the URL in errors/logs: it contains the API key.
        throw new GeocodingError(`OpenCage request failed (${error.name})`);
    }

    if (!response.ok) {
        // 401/403 bad key, 402 quota used up, 429 rate limited, 5xx provider down
        throw new GeocodingError(`OpenCage responded with status ${response.status}`);
    }

    const body = await response.json();
    const best = body.results?.[0];
    if (!best || best.confidence < MIN_CONFIDENCE) return null;

    return {
        latitude: best.geometry.lat,
        longitude: best.geometry.lng,
        formattedAddress: best.formatted,
    };
};
