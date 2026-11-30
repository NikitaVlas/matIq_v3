import type { AssessmentOptionsResponse } from "@matiq/contracts";
import { Controller, Get } from "@nestjs/common";
import { AssessmentService } from "./assessment.service.ts";

@Controller("assessment")
export class AssessmentController {
  constructor(private readonly assessmentService: AssessmentService) {}

  /** Answer options for the assessment UI (public: guests take the assessment too). */
  @Get("options")
  options(): Promise<AssessmentOptionsResponse> {
    return this.assessmentService.options();
  }
}
