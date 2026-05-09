import ProjectsPageContent from '@/components/ProjectsPageContent'
import { getProjectSummaries } from '@/lib/projects'

export default function ProjectsPage() {
  return <ProjectsPageContent projects={getProjectSummaries()} />
}
