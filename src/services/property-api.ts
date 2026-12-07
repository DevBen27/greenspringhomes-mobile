const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type PropertyImage = {
  url: string;
  publicId?: string;
};

export type Property = {
  _id: string;
  title: string;
  description?: string;
  propertyType?: string;
  listingType?: string;
  price: number;
  bedrooms?: number;
  bathrooms?: number;
  location?: {
    state?: string;
    city?: string;
    area?: string;
    address?: string;
  };
  images?: PropertyImage[];
  status?: string;
  verificationStatus?: string;
  owner?: {
    _id?: string;
    firstname?: string;
    lastname?: string;
    phoneNumber?: string | null;
    whatsappNumber?: string | null;
  };
};

type PropertiesResponse = {
  success?: boolean;
  count?: number;
  properties: Property[];
};

type PropertyResponse = {
  success: boolean;
  property: Property;
};

function getApiUrl() {
  if (!API_URL) {
    throw new Error("EXPO_PUBLIC_API_URL is not configured.");
  }

  return API_URL.replace(/\/$/, "");
}

export async function getProperties(
  filters: {
    location?: string;
    propertyType?: string;
    maxPrice?: string;
  } = {}
): Promise<Property[]> {
  const params = new URLSearchParams();

  if (filters.location?.trim()) {
    params.append("location", filters.location.trim());
  }

  if (filters.propertyType?.trim()) {
    params.append("propertyType", filters.propertyType.trim());
  }

  if (filters.maxPrice?.trim()) {
    params.append("maxPrice", filters.maxPrice.trim());
  }

  const query = params.toString();
  const url = `${getApiUrl()}/api/properties/search${query ? `?${query}` : ""}`;

  const response = await fetch(url);
  const data = (await response.json()) as PropertiesResponse;

  if (!response.ok) {
    throw new Error("Unable to load properties.");
  }

  return data.properties ?? [];
}

export async function getPropertyById(
  propertyId: string
): Promise<Property> {
  const response = await fetch(
    `${getApiUrl()}/api/properties/${encodeURIComponent(propertyId)}`
  );

  const data = (await response.json()) as PropertyResponse;

  if (!response.ok || !data.property) {
    throw new Error("Unable to retrieve this property.");
  }

  return data.property;
}

export function formatPrice(price: number | string) {
  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return "Price on request";
  }

  return `₦${amount.toLocaleString("en-NG")}`;
}

export function getPropertyLocation(property: Property) {
  const location = property.location;

  return [
    location?.area,
    location?.city,
    location?.state,
  ]
    .filter(Boolean)
    .join(", ") || location?.address || "Location unavailable";
}
