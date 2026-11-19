import Cookies from "js-cookie";

/*
 * The region picked in the header ({ id, name, currency, ... }), or null.
 * Never throws: an empty or damaged cookie (older versions could store the
 * text "undefined") reads as "no region", and callers use their default.
 */
export const readRegion = () => {
  try {
    const region = JSON.parse(Cookies.get("region") || "null");
    return region && region.id ? region : null;
  } catch (error) {
    return null;
  }
};
