import "server-only";
import { getSupabaseClient } from "@/lib/supabase";

export class ApiError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const schemas = {
  enclosures: {
    name: { type: "string", required: true, maxLength: 80, trim: true },
    capacity: { type: "integer", required: true, min: 1, max: 10000 },
    notes: { type: "string", nullable: true, maxLength: 2000, trim: true },
  },
  animals: {
    tag: { type: "string", required: true, maxLength: 40, trim: true },
    name: { type: "string", required: true, maxLength: 100, trim: true },
    species: { type: "string", required: true, maxLength: 60, trim: true },
    age_months: { type: "integer", required: true, min: 0, max: 2400 },
    weight_kg: { type: "number", required: true, min: 0.01, max: 1000 },
    condition: {
      type: "enum",
      required: true,
      values: ["healthy", "recovering", "post_surgery", "puppy", "senior"],
    },
    enclosure_id: { type: "uuid", nullable: true },
    recipe_id: { type: "uuid", nullable: true },
    portion_override_g: {
      type: "integer",
      nullable: true,
      min: 1,
      max: 100000,
    },
    dietary_notes: { type: "string", nullable: true, maxLength: 2000, trim: true },
  },
  recipes: {
    name: { type: "string", required: true, maxLength: 100, trim: true },
    description: {
      type: "string",
      nullable: true,
      maxLength: 2000,
      trim: true,
    },
    grams_per_kg_body_weight: {
      type: "number",
      required: true,
      min: 0.01,
      max: 10000,
    },
    meals_per_day: { type: "integer", required: true, min: 1, max: 6 },
    ingredients: { type: "ingredients", required: true },
  },
  feeding_logs: {
    animal_id: { type: "uuid", required: true },
    session: {
      type: "enum",
      required: true,
      values: ["morning", "afternoon", "evening"],
    },
    date: { type: "date", required: true },
    status: { type: "enum", required: true, values: ["fed", "skipped"] },
    portion_g: { type: "integer", required: true, min: 0, max: 100000 },
    skip_reason: {
      type: "string",
      nullable: true,
      maxLength: 200,
      trim: true,
    },
  },
};

function validateValue(value, field) {
  if (value === null && field.nullable) return true;

  if (field.type === "string") {
    return (
      typeof value === "string" &&
      value.length <= field.maxLength &&
      (!field.required || value.length > 0)
    );
  }
  if (field.type === "integer") {
    return (
      Number.isInteger(value) &&
      value >= field.min &&
      value <= field.max
    );
  }
  if (field.type === "number") {
    return (
      typeof value === "number" &&
      Number.isFinite(value) &&
      value >= field.min &&
      value <= field.max
    );
  }
  if (field.type === "enum") return field.values.includes(value);
  if (field.type === "uuid") {
    return typeof value === "string" && uuidPattern.test(value);
  }
  if (field.type === "date") {
    if (typeof value !== "string" || !datePattern.test(value)) return false;
    const parsedDate = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(parsedDate.getTime()) &&
      parsedDate.toISOString().slice(0, 10) === value
    );
  }
  if (field.type === "array") return Array.isArray(value);
  if (field.type === "ingredients") {
    return (
      Array.isArray(value) &&
      value.length > 0 &&
      value.every(
        (ingredient) =>
          ingredient &&
          typeof ingredient === "object" &&
          !Array.isArray(ingredient) &&
          typeof ingredient.name === "string" &&
          ingredient.name.trim().length > 0 &&
          ingredient.name.length <= 100 &&
          typeof ingredient.quantity === "number" &&
          Number.isFinite(ingredient.quantity) &&
          ingredient.quantity > 0 &&
          typeof ingredient.unit === "string" &&
          ingredient.unit.trim().length > 0 &&
          ingredient.unit.length <= 20,
      )
    );
  }
  return false;
}

function cleanValue(value, field) {
  if (field.type === "string" && field.trim && typeof value === "string") {
    return value.trim();
  }
  return value;
}

function validatePayload(payload, schema, { partial = false } = {}) {
  const unknownFields = Object.keys(payload).filter(
    (key) => !Object.hasOwn(schema, key),
  );
  if (unknownFields.length > 0) {
    throw new ApiError(`Unknown field: ${unknownFields[0]}.`);
  }

  if (partial && Object.keys(payload).length === 0) {
    throw new ApiError("Provide at least one field to update.");
  }

  const cleanPayload = {};
  for (const [key, field] of Object.entries(schema)) {
    if (!Object.hasOwn(payload, key)) {
      if (!partial && field.required) {
        throw new ApiError(`${key} is required.`);
      }
      if (!partial && !field.required) cleanPayload[key] = null;
      continue;
    }

    const value = cleanValue(payload[key], field);
    if (!validateValue(value, field)) {
      throw new ApiError(`Invalid value for ${key}.`);
    }
    cleanPayload[key] = value;
  }

  return cleanPayload;
}

async function readPayload(request, schema, options) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    throw new ApiError("Request body must contain valid JSON.");
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ApiError("Request body must be a JSON object.");
  }

  return validatePayload(payload, schema, options);
}

function mapDatabaseError(error) {
  if (error?.code === "23505") {
    return new ApiError("A record with these details already exists.", 409);
  }
  if (error?.code === "23503") {
    return new ApiError(
      "A related record does not exist or is still in use.",
      409,
    );
  }
  if (["23514", "22P02", "22003"].includes(error?.code)) {
    return new ApiError("A value does not meet the database constraints.", 400);
  }
  return error;
}

export async function handleApiRequest(action) {
  try {
    return await action();
  } catch (caughtError) {
    const error = mapDatabaseError(caughtError);
    if (error instanceof ApiError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    console.error("API request failed:", error);
    return Response.json(
      { error: "An unexpected server error occurred." },
      { status: 500 },
    );
  }
}

function checkSupabaseError(error) {
  if (error) throw mapDatabaseError(error);
}

function validateResourceId(id) {
  if (!uuidPattern.test(id)) throw new ApiError("Invalid resource id.");
}

function validateFilter(value, field, name) {
  if (!validateValue(value, field)) {
    throw new ApiError(`Invalid ${name} filter.`);
  }
}

export function createCollectionHandlers(
  resource,
  { orderBy, ascending = true, filters = {} } = {},
) {
  const schema = schemas[resource];
  if (!schema) throw new Error(`Unknown API resource: ${resource}`);

  return {
    GET: (request) =>
      handleApiRequest(async () => {
        const supabase = getSupabaseClient();
        let query = supabase.from(resource).select("*");
        const searchParams = new URL(request.url).searchParams;

        for (const [parameter, filter] of Object.entries(filters)) {
          const value = searchParams.get(parameter);
          if (value === null) continue;
          validateFilter(value, filter.field, parameter);
          query = query.eq(filter.column, value);
        }

        if (orderBy) query = query.order(orderBy, { ascending });
        const { data, error } = await query;
        checkSupabaseError(error);
        return Response.json(data);
      }),
    POST: (request) =>
      handleApiRequest(async () => {
        const payload = await readPayload(request, schema);
        const { data, error } = await getSupabaseClient()
          .from(resource)
          .insert(payload)
          .select("*")
          .single();
        checkSupabaseError(error);
        return Response.json(data, { status: 201 });
      }),
  };
}

export function createItemHandlers(
  resource,
  { allowPut = true, allowDelete = true, beforeDelete } = {},
) {
  const schema = schemas[resource];
  if (!schema) throw new Error(`Unknown API resource: ${resource}`);

  const handlers = {
    GET: (request, context) =>
      handleApiRequest(async () => {
        const { id } = await context.params;
        validateResourceId(id);
        const { data, error } = await getSupabaseClient()
          .from(resource)
          .select("*")
          .eq("id", id)
          .maybeSingle();
        checkSupabaseError(error);
        if (!data) throw new ApiError("Record not found.", 404);
        return Response.json(data);
      }),
    PATCH: (request, context) =>
      handleApiRequest(async () => {
        const { id } = await context.params;
        validateResourceId(id);
        const payload = await readPayload(request, schema, { partial: true });
        const { data, error } = await getSupabaseClient()
          .from(resource)
          .update(payload)
          .eq("id", id)
          .select("*")
          .maybeSingle();
        checkSupabaseError(error);
        if (!data) throw new ApiError("Record not found.", 404);
        return Response.json(data);
      }),
  };

  if (allowPut) {
    handlers.PUT = (request, context) =>
      handleApiRequest(async () => {
        const { id } = await context.params;
        validateResourceId(id);
        const payload = await readPayload(request, schema);
        const { data, error } = await getSupabaseClient()
          .from(resource)
          .update(payload)
          .eq("id", id)
          .select("*")
          .maybeSingle();
        checkSupabaseError(error);
        if (!data) throw new ApiError("Record not found.", 404);
        return Response.json(data);
      });
  }

  if (allowDelete) {
    handlers.DELETE = (request, context) =>
      handleApiRequest(async () => {
        const { id } = await context.params;
        validateResourceId(id);
        if (beforeDelete) await beforeDelete(getSupabaseClient(), id);
        const { data, error } = await getSupabaseClient()
          .from(resource)
          .delete()
          .eq("id", id)
          .select("id")
          .maybeSingle();
        checkSupabaseError(error);
        if (!data) throw new ApiError("Record not found.", 404);
        return Response.json({ id: data.id, deleted: true });
      });
  }

  return handlers;
}
