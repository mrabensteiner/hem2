import {create} from "xmlbuilder2";
import {projectService} from "./project.service";

const id = (prefix: string, value: string) => `${prefix}_${value}`;

async function exportProject(projectId: string, user: any): Promise<string> {
  const project: any = await projectService.getById(projectId, user);
  if (!project) throw new Error("Project not found.");

  const baseUrl = process.env.VITE_API_URL ?? "http://localhost:3000";
  const users = project.UserInProject.map((uip: any) => uip.user);
  const heuristics = project.heuristicset?.heuristics ?? [];
  const ratings = new Map<string, any>(
    (project.ratingset?.ratings ?? []).map((r: any) => [r.id, r])
  );

  const addDocuments = (parent: any, images: any[]) => {
    for (const img of images) {
      parent.ele("document")
        .ele("description").txt(img.filename).up()
        .ele("uri").txt(`${baseUrl}/${img.path}`);
    }
  };

  const root = create({version: "1.0", encoding: "UTF-8"})
    .ins("xml-stylesheet", 'type="text/xsl" href="usabml-to-html5.xsl"')
    .ele("project", {id: "p" + project.id});
  root.ele("title").txt(project.title);
  root.ele("description").txt(project.description);

  // report element
  const report = root.ele("report", {
    id: id("r", project.id),
    generated: new Date().toISOString()
  });
  report.ele("title").txt(project.title);
  report.ele("summary");

  // testtype=he element
  const test = report.ele("test", {id: "p" + project.id, testtype: "he"});
  test.ele("description").txt(project.description);
  test.ele("timestamp").txt(new Date(project.createdat ?? Date.now()).toISOString());
  test.ele("setting");

  for (const u of users) {
    const p = test.ele("person", {id: "user" + u.id, persontype: "heexpert"});
    p.ele("name").txt(`${u.firstname} ${u.lastname}`.trim() || u.username);
    p.ele("gender");
  }

  test.ele("task", {id: "p" + project.id}).ele("description");

  for (const h of heuristics) {
    const he = test.ele("heuristic", {id: "h" + h.id, order: String(h.order)});
    he.ele("title").txt(h.title);
    he.ele("description").txt(h.description);
  }

  // <heuristicissue> – one per assigned heuristic
  for (const f of project.Findings) {
    const assigned = f.heuristics.length ? f.heuristics : [null];
    for (const h of assigned) {
      const issue = test.ele("heuristicissue", h ? {heuristicid: id("h", h.id)} : {});
      issue.ele("description").txt(`${f.title}\n${f.description}`);
      issue.ele("notice").txt(f.recommendation);
      issue.ele("direction").txt(f.positive ? "up" : "down");

      if (f.userRatings.length) {
        for (const ur of f.userRatings) {
          issue.ele("severity", {personid: id("p", ur.userId)})
            .ele("value").txt(String(ratings.get(ur.ratingId)?.value ?? ""));
        }
      } else {
        issue.ele("severity").ele("value").txt(String(f.rating?.value ?? ""));
      }
      addDocuments(issue, f.images);
    }
  }

  const analysis = report.ele("analysis");
  analysis.ele("description");
  // TODO filter out to have only merged/approved findings
  for (const f of project.Findings) {
    const attrs: any = {findingtype: f.positive ? "positive" : "recommendation"};
    if (f.rating) attrs.priority = String(f.rating.value);
    const af = analysis.ele("finding", attrs);
    af.ele("title").txt(f.title);
    af.ele("description").txt(f.description);
    addDocuments(af, f.images);
  }

  return root.end({prettyPrint: true});
}

export const usabmlService = {
  exportProject
};