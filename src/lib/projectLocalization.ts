import type { Language } from '@/lib/i18n'
import type { Project, ProjectSummary } from '@/lib/projects'

type LocalizableProject = Pick<
  ProjectSummary | Project,
  | 'title'
  | 'titleZh'
  | 'category'
  | 'categoryZh'
  | 'description'
  | 'descriptionZh'
>

const categoryLabels: Record<Language, Record<string, string>> = {
  en: {},
  zh: {
    'AI/ML': 'AI/ML',
    'Business Software': '商业软件',
    'Developer Tools': '开发者工具',
    Projects: '项目',
  },
}

export function getLocalizedProjectTitle(
  project: LocalizableProject,
  language: Language
) {
  return language === 'zh' ? project.titleZh || project.title : project.title
}

export function getLocalizedProjectCategory(
  projectOrCategory: LocalizableProject | string,
  language: Language
) {
  if (typeof projectOrCategory === 'string') {
    return categoryLabels[language][projectOrCategory] || projectOrCategory
  }

  if (language === 'zh') {
    return (
      projectOrCategory.categoryZh ||
      categoryLabels.zh[projectOrCategory.category] ||
      projectOrCategory.category
    )
  }

  return projectOrCategory.category
}

export function getLocalizedProjectDescription(
  project: LocalizableProject,
  language: Language
) {
  return language === 'zh'
    ? project.descriptionZh || project.description
    : project.description
}
