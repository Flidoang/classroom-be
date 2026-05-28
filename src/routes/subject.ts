import express from "express";
import { and, desc, eq, getTableColumns, ilike, or, sql } from "drizzle-orm";
import { subjects, departments } from "../db/schema/schema.js";
import { db } from "../db/db.js";

const router = express.Router();

// GET /subjects - Get all subjects
router.get("/", async (req, res) => {
  try {
    const { search, department, page=1, limit=10 } = req.query;

    const currentPage = Math.max(1, +page);
    const limitPerPage = Math.max(1, +limit);

    const offset = (currentPage - 1) * limitPerPage;
    
    const filtersConditions = [];

    // if search query is provided, add a filter for name or code
    if (search) {
      filtersConditions.push(
        or(
            ilike(subjects.name, `%${search}%`),
            ilike(subjects.code, `%${search}%`)        
        )
      );
    }

    // if department query is provided, add a filter for departmentId
    if (department) {
      filtersConditions.push(ilike(departments.name, `%${department}%`));
    }

    // combine all filters using AND if any exist
    const whereClause = filtersConditions.length > 0 ? and(...filtersConditions) : undefined;

    const countResult = await db
        .select({ count: sql<number>`count(*)`})
        .from(subjects)
        .leftJoin(departments, eq(subjects.departmentId, departments.id))
        .where(whereClause);
    
    const totalCount = countResult[0]?.count ?? 0;

    const subjectList = await db
      .select({
        ...getTableColumns(subjects),
        department: { ...getTableColumns(departments) },
      })
      .from(subjects)
      .leftJoin(departments, eq(subjects.departmentId, departments.id))
      .where(whereClause)
      .orderBy(desc(subjects.createdAt))
      .limit(limitPerPage)
      .offset(offset);

    res.status(200).json({
      data: subjectList,
      pagination: {
        page: currentPage,
        limit: limitPerPage,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limitPerPage),
      },
    });
  } catch (e) {
    console.error(`GET/ Subject error: ${e}`);
    res.status(500).json({ error: "Failed to get subjects" });
  }
});

export default router;