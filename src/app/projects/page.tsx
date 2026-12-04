import ProjectsPageContent from '@/components/ProjectsPageContent'
import { getProjectGallery } from '@/lib/projects'

export default function ProjectsPage() {
  return <ProjectsPageContent projects={getProjectGallery()} />
}
