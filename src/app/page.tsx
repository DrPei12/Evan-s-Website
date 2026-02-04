import Hero from '@/components/Hero'
import ProjectCard from '@/components/ProjectCard'

// Sample projects data
const projects = [
  {
    id: 1,
    title: 'GradMind',
    description:
      'An AI-powered learning platform that helps students understand complex concepts through personalized explanations and interactive exercises.',
    image: '/images/gradmind.png',
    tags: ['Next.js', 'TypeScript', 'AI/ML', 'Tailwind CSS'],
    githubUrl: 'https://github.com/evan/gradmind',
    demoUrl: 'https://gradmind.vercel.app',
  },
  {
    id: 2,
    title: 'Cananban',
    description:
      'A Kanban-style task management board with AI-powered automation, featuring intelligent task prioritization and workflow optimization.',
    image: '/images/cananban.png',
    tags: ['React', 'Node.js', 'PostgreSQL', 'AI'],
    githubUrl: 'https://github.com/evan/cananban',
    demoUrl: 'https://cananban.app',
  },
  {
    id: 3,
    title: 'EvanAI Assistant',
    description:
      'A personal AI assistant with web search capabilities, file management, and multi-platform integration for daily productivity.',
    image: '/images/evan-ai.png',
    tags: ['Python', 'OpenAI API', 'FastAPI', 'Web Scraping'],
    githubUrl: 'https://github.com/evan/evan-ai',
  },
]

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <Hero />

      {/* Featured Projects */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Featured Projects
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              A selection of my recent work, showcasing my skills in AI
              development, web applications, and automation systems.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          <div className="text-center mt-12">
            <a
              href="/projects"
              className="inline-flex items-center px-6 py-3 border border-accent-500 text-accent-500 font-medium rounded-lg hover:bg-accent-500 hover:text-white transition-colors"
            >
              View All Projects
            </a>
          </div>
        </div>
      </section>

      {/* Skills/Tech Stack Preview */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Technologies I Work With
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Building modern applications requires a diverse toolkit. Here are
              some of the technologies I use regularly.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {[
              'JavaScript',
              'TypeScript',
              'Python',
              'React',
              'Next.js',
              'Node.js',
              'Tailwind CSS',
              'PostgreSQL',
              'OpenAI',
              'FastAPI',
              'Docker',
              'Git',
            ].map((tech) => (
              <span
                key={tech}
                className="px-6 py-3 bg-white dark:bg-gray-800 rounded-full shadow-md text-sm font-medium hover:shadow-lg transition-shadow"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-accent-500 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Let's Work Together
          </h2>
          <p className="text-xl opacity-90 mb-8">
            Have a project in mind? I'd love to hear about it and explore how we
            can collaborate.
          </p>
          <a
            href="/contact"
            className="inline-flex items-center px-8 py-4 bg-white text-accent-500 font-bold rounded-lg hover:bg-gray-100 transition-colors"
          >
            Get In Touch
          </a>
        </div>
      </section>
    </>
  )
}
