import "server-only";
import { getPublishedProjects, type PublicProject } from "./projects";

export async function getBookingProjects(): Promise<
  Pick<PublicProject, "id" | "slug" | "name" | "isPublished">[]
> {
  const projects = await getPublishedProjects();
  return projects
    .filter((project) => project.isPublished)
    .map(({ id, slug, name, isPublished }) => ({ id, slug, name, isPublished }));
}
