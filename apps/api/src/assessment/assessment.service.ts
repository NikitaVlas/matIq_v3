import { ASSESSMENT_POSITIONS, type AssessmentOptionsResponse } from "@matiq/contracts";
import { positions, techniques } from "@matiq/db";
import { Injectable, Logger } from "@nestjs/common";
import { asc, eq, inArray } from "drizzle-orm";
import { DatabaseService } from "../database/database.service.ts";

@Injectable()
export class AssessmentService {
  private readonly logger = new Logger(AssessmentService.name);

  constructor(private readonly database: DatabaseService) {}

  /** Positions to rate (step 4) and all techniques (steps 5 and 6). Public, no user data. */
  async options(): Promise<AssessmentOptionsResponse> {
    const { db } = this.database;

    const positionRows = await db
      .select({ slug: positions.slug, nameDe: positions.nameDe })
      .from(positions)
      .where(
        inArray(
          positions.slug,
          ASSESSMENT_POSITIONS.map((p) => p.slug),
        ),
      );
    const nameBySlug = new Map(positionRows.map((p) => [p.slug, p.nameDe]));

    const ratedPositions = ASSESSMENT_POSITIONS.flatMap((position) => {
      const nameDe = nameBySlug.get(position.slug);
      if (!nameDe) {
        // Seed not run (or position deleted): skip it instead of failing the whole assessment.
        this.logger.warn(`Assessment position "${position.slug}" is missing in the database`);
        return [];
      }
      return [{ slug: position.slug, nameDe, perspectives: [...position.perspectives] }];
    });

    const techniqueRows = await db
      .select({
        slug: techniques.slug,
        nameDe: techniques.nameDe,
        position: positions.slug,
        positionNameDe: positions.nameDe,
        level: techniques.level,
        giMode: techniques.giMode,
        type: techniques.type,
      })
      .from(techniques)
      .innerJoin(positions, eq(techniques.positionId, positions.id))
      // Postgres sorts enums in declaration order: beginner < intermediate < advanced.
      .orderBy(asc(positions.sortOrder), asc(techniques.level), asc(techniques.nameDe));

    return {
      positions: ratedPositions,
      techniques: techniqueRows.map(({ type, ...technique }) => ({
        ...technique,
        isSubmission: type === "submission",
      })),
    };
  }
}
