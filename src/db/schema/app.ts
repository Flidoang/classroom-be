import { relations } from 'drizzle-orm';
import { integer, pgTable, varchar, timestamp } from 'drizzle-orm/pg-core';

const timestamps = {
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
}

export const departments = pgTable('departments',
    {
        id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
        code: varchar('code', { length: 50 }).notNull().unique(),
        name: varchar('name', { length: 255 }).notNull(),
        description: varchar('description', { length: 255 }).notNull(),
        ...timestamps,
    },
);

export const subjects = pgTable('subjects',
    {
        id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
        departmentId: integer('department_id').notNull().references(() => departments.id, { onDelete: 'restrict' }),
        code: varchar('code', { length: 50 }).notNull().unique(),
        name: varchar('name', { length: 255 }).notNull(),
        description: varchar('description', { length: 255 }).notNull(),
        ...timestamps,
    },
);

export const departmentRelations = relations(departments, ({ many }) => ({ subjects: many(subjects) }));

export const subjectRelations = relations(subjects, ({ one, many }) => ({ 
    department: one(departments, {
        // Define relation to classes table here when it is created
        fields: [subjects.departmentId],
        references: [departments.id],
    }),
})); 


export type Department = typeof departments.$inferSelect;
export type NewDepartment = typeof departments.$inferInsert;

export type Subject = typeof subjects.$inferSelect;
export type NewSubject = typeof subjects.$inferInsert;