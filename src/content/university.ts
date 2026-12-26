import type { ProjectGroup } from "@/app/projects/types";
import { povGlobe } from "./university/pov-globe";
import { rayTracer } from "./university/ray-tracer";
import { pcbs } from "./university/pcbs";
import { vlsi } from "./university/vlsi";
import { passFail } from "./university/pass-fail";
import { emgArm } from "./university/emg-arm";

export const university: ProjectGroup = {
  name: "University",
  chapter: "Main Story",
  projects: [
    povGlobe,
    rayTracer,
    pcbs,
    vlsi,
    passFail,
    emgArm,
  ],
};
