import { sqliteTable, integer, text, index } from "drizzle-orm/sqlite-core";

export const appointments = sqliteTable(
  "appointments",
  {
    id: text("id").primaryKey(),
    owner: text("owner").notNull(),
    date: text("date").notNull(),
    pro: integer("pro").notNull(),
    start: integer("start").notNull(),
    duration: integer("duration").notNull(),
    price: integer("price").notNull(),
    service: integer("service").notNull(),
    size: integer("size").notNull(),
    tutor: text("tutor").notNull(),
    pet: text("pet").notNull(),
    phone: text("phone").notNull(),
  },
  (table) => [
    index("appointments_slots").on(table.date, table.pro, table.start),
    index("appointments_mine").on(table.owner, table.date),
  ],
);
