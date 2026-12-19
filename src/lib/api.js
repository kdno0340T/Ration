export class ApiError extends Error {
  constructor(message, status, body = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

async function request(path, { body, headers, ...options } = {}) {
  const response = await fetch(path, {
    cache: "no-store",
    ...options,
    headers: {
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  let responseBody = null;
  try {
    responseBody = await response.json();
  } catch {
    if (response.ok && response.status !== 204) {
      throw new ApiError("The server returned an invalid response.", response.status);
    }
  }

  if (!response.ok) {
    throw new ApiError(
      responseBody?.error || `Request failed with status ${response.status}.`,
      response.status,
      responseBody,
    );
  }

  return responseBody;
}

function collection(path) {
  return {
    list: () => request(`/api/${path}`),
    get: (id) => request(`/api/${path}/${encodeURIComponent(id)}`),
    create: (record) =>
      request(`/api/${path}`, { method: "POST", body: record }),
    update: (id, changes) =>
      request(`/api/${path}/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: changes,
      }),
    replace: (id, record) =>
      request(`/api/${path}/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: record,
      }),
    remove: (id) =>
      request(`/api/${path}/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }),
  };
}

export const api = {
  animals: collection("animals"),
  enclosures: collection("enclosures"),
  recipes: collection("recipes"),
  feedingLogs: {
    list: ({ date, animalId, session } = {}) => {
      const searchParams = new URLSearchParams();
      if (date) searchParams.set("date", date);
      if (animalId) searchParams.set("animal_id", animalId);
      if (session) searchParams.set("session", session);
      const query = searchParams.toString();
      return request(`/api/feeding_logs${query ? `?${query}` : ""}`);
    },
    get: (id) =>
      request(`/api/feeding_logs/${encodeURIComponent(id)}`),
    create: (record) =>
      request("/api/feeding_logs", { method: "POST", body: record }),
    update: (id, changes) =>
      request(`/api/feeding_logs/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: changes,
      }),
  },
};
