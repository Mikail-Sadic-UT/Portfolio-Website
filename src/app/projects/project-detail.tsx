import Image from "next/image";
import { AdderDemo } from "./adder-demo";
import { BoardModel } from "./board-model";
import { GlobeDemo } from "./globe-demo";
import { HowItWorks } from "./how-it-works";
import { Music } from "./music";
import { P12Board } from "./p12-board";
import { PassFail } from "./pass-fail";
import { PortfolioLayers } from "./portfolio-layers";
import { PastPortfolio } from "./past-portfolio";
import { ProjectSections } from "./project-sections";
import { ProjectTabs } from "./project-tabs";
import { RayTracerDemo } from "./ray-tracer-demo";
import { VlsiLabs } from "./vlsi-labs";
import type { Project } from "./types";

function ProjectLinks({ video, links }: Pick<Project, "video" | "links">) {
  if (!video && !links) return null;
  return (
    <div className="project-links">
      {video && (
        <a className="text-link" href={video.href} target="_blank" rel="noopener noreferrer">
          {video.label} <span aria-hidden="true">↗</span>
        </a>
      )}
      {Object.entries(links ?? {}).map(([label, href]) => (
        <a className="text-link" key={label} href={href} target="_blank" rel="noopener noreferrer">
          {label} <span aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  );
}

export function ProjectDetail({ project }: { project: Project }) {
  const { boards, date, image, video, demo, sections, parts } = project;
  const [design, ...extras] = boards ?? [];
  const model = design?.board ?? project.model;
  const { title, paragraphs, links } = design ?? project;
  const context = design?.context ?? [date, project.context ?? project.subtitle].filter(Boolean).join(" · ");
  const intro = (
    <div>
      <h2 id="page-title">{title}</h2>
      <p className="project-context">{context}</p>
      {paragraphs.map(text => <p key={text}>{text}</p>)}
      {project.slug === "portfolio" && <PastPortfolio />}
      <ProjectLinks video={video} links={links} />
    </div>
  );
  if (demo === "music") return <Music>{intro}</Music>;
  if (demo === "vlsi") {
    // Keep the floating adder and the lab writeups in the same formatting context.
    return (
      <div>
        <div className="project" data-project={project.slug} data-demo={demo}>
          <AdderDemo />
          {intro}
        </div>
        <VlsiLabs />
      </div>
    );
  }
  return (
    <>
      <div className="project" id={design && `board-${design.slug}`} data-project={project.slug}
        data-demo={demo} data-sections={sections || parts ? "" : undefined}>
        {intro}
        {project.slug === "portfolio" && <PortfolioLayers />}
        {project.slug === "p12-bmc" && <P12Board />}
        {model && <BoardModel title={title} {...model} />}
        {image && (video ? (
          <a className="project-video" href={video.href} target="_blank" rel="noopener noreferrer"
            aria-label={`${video.label} for ${title} on YouTube`}>
            <Image src={image} alt={title} sizes="(max-width: 540px) 90vw, (max-width: 900px) 480px, 35vw" />
            <span className="project-play" aria-hidden="true">▶</span>
          </a>
        ) : (
          <div className="project-image">
            <Image src={image} alt={title} sizes="(max-width: 900px) 85vw, 30vw" />
          </div>
        ))}
      </div>
      {design && project.details && <HowItWorks {...project.details} />}
      {extras.length > 0 && (
        <section className="board-extras">
          <h3>Other board I had a hand in</h3>
          <div className="board-pair">
            {extras.map(board => (
              <section key={board.slug} id={`board-${board.slug}`}>
                <h4>{board.title}</h4>
                <BoardModel title={board.title} {...board.board} />
                <p className="project-context">{board.context}</p>
                {board.paragraphs.map(text => <p key={text}>{text}</p>)}
                <ProjectLinks links={board.links} />
              </section>
            ))}
          </div>
        </section>
      )}
      {sections && <ProjectSections sections={sections} />}
      {parts && <ProjectTabs label={title} parts={parts} />}
      {demo === "globe" && <GlobeDemo />}
      {demo === "pass-fail" && <PassFail />}
      {demo === "ray-tracer" && <RayTracerDemo />}
      {!design && project.details && <HowItWorks {...project.details} />}
    </>
  );
}
