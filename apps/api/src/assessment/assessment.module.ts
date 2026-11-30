import { Module } from "@nestjs/common";
import { AssessmentController } from "./assessment.controller.ts";
import { AssessmentService } from "./assessment.service.ts";

@Module({
  controllers: [AssessmentController],
  providers: [AssessmentService],
})
export class AssessmentModule {}
