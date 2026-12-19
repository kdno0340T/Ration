import { createCollectionHandlers } from "@/lib/api-server";

const handlers = createCollectionHandlers("feeding_logs", {
  orderBy: "created_at",
  ascending: false,
  filters: {
    date: { column: "date", field: { type: "date" } },
    animal_id: { column: "animal_id", field: { type: "uuid" } },
    session: {
      column: "session",
      field: {
        type: "enum",
        values: ["morning", "afternoon", "evening"],
      },
    },
  },
});

export const GET = handlers.GET;
export const POST = handlers.POST;
