// Shapes exchanged with the backend for fields (sports pitches).

export interface Field {
  id: number;
  name: string;
  location: string;
  description: string;
  pricePerHour: number;
  imageUrl: string;
  sportType: string | null;
  available: boolean;
  ownerId: number;
}

/** Body sent to POST /api/fields and PUT /api/fields/{id}. */
export interface FieldRequest {
  name: string;
  location: string;
  description: string;
  pricePerHour: number;
  imageUrl: string;
  sportType: string;
  ownerId?: number | null;
}
