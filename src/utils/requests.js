import { readRegion } from "./region";

/*
 * Sample and quote requests. The lists match the store API's
 * src/utils/requests.util.js, which is what actually enforces them.
 */

export const SAMPLE_SIZE_OPTIONS = [50, 100, 250, 500].map((grams) => ({
  value: String(grams),
  label: `${grams} g`,
}));

export const PROJECT_STAGE_OPTIONS = [
  { value: "1", label: "Research / evaluation" },
  { value: "2", label: "Product development" },
  { value: "3", label: "Pilot / scale-up" },
  { value: "4", label: "Commercial production" },
];

export const FREQUENCY_OPTIONS = [
  { value: "1", label: "One-off" },
  { value: "2", label: "Monthly" },
  { value: "3", label: "Quarterly" },
  { value: "4", label: "Annually" },
];

// The region picked in the header (same fallback as the purchase panel)
export const currentRegion = () => {
  const region = readRegion();
  return region
    ? { id: region.id, currency: region.currency || null }
    : { id: 5, currency: null };
};

// One message for the customer from an API error
export const requestErrorMessage = (error, fallback) => {
  const response = error && error.response;
  if (response && response.status === 401) {
    return "Your session has expired. Please sign in again.";
  }
  const data = response && response.data;
  if (response && response.status < 500 && data) {
    if (data.code === 2001 && Array.isArray(data.errors) && data.errors[0]) {
      return Object.values(data.errors[0])[0];
    }
    if (data.message) {
      return data.message;
    }
  }
  return fallback;
};
