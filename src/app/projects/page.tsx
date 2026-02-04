'use client'

import { motion } from 'framer-motion'
import ProjectCard from '@/components/ProjectCard'
import { Github, ExternalLink } from 'lucide-react'

const projects = [
  {
    id: 1,
    title: 'GradMind',
    description:
      'An AI-powered learning platform that helps students understand complex concepts through personalized explanations and interactive exercises. Features include intelligent tutoring, progress tracking, and adaptive learning paths.',
    image: '/images/gradmind.png',
    tags: [
      'Next.js',
      'TypeScript',
      'OpenAI',
      'Tailwind CSS',
      'PostgreSQL',
    ],
    githubUrl: 'https://github.com/evan/gradmind',
    demoUrl: 'https://gradmind.vercel.app',
  },
  {
    id: 2,
    title: 'Cananban',
    description:
      'A Kanban-style task management board with AI-powered automation. Features intelligent task prioritization, automated workflows, and natural language task creation.',
    image: '/images/cananban.png',
    tags: ['React', 'Node.js', 'PostgreSQL', 'OpenAI API', 'TypeScript'],
    githubUrl: 'https://github.com/evan/cananban',
    demoUrl: 'https://cananban.app',
  },
  {
    id: 3,
    title: 'EvanAI Assistant',
    description:
      'A personal AI assistant with web search capabilities, file management, and multi-platform integration. Supports various LLM providers and can automate daily tasks.',
    image: '/images/evan-ai.png',
    tags: ['Python', 'OpenAI API', 'FastAPI', 'Selenium', 'PostgreSQL'],
    githubUrl: 'https://github.com/evan/evan-ai',
  },
  {
    id: 4,
    title: 'Portfolio Website',
    description:
      'A modern, responsive personal portfolio website built with Next.js 14, featuring dark mode, animations, and a clean minimalist design.',
    image: '/images/portfolio.png',
    tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    githubUrl: 'https://github.com/evan/portfolio',
    demoUrl: 'https://evan.dev',
  },
  {
    id: 5,
    title: 'Weather Dashboard',
    description:
      'A real-time weather application with forecasts, historical data, and location-based recommendations. Built with modern web technologies.',
    image: '/images/weather.png',
    tags: ['React', 'TypeScript', 'Weather API', 'Chart.js'],
    githubUrl: 'https://github.com/evan/weather-dashboard',
    demoUrl: 'https://weather.evan.dev',
  },
  {
    id: 6,
    title: 'Task Automation Scripts',
    description:
      'A collection of automation scripts for various tasks including data scraping, file organization, and report generation.',
    image: '/images/automation.png',
    tags: ['Python', 'Selenium', 'Pandas', 'Cron'],
    githubUrl: 'https://github.com/evan/automation-scripts',
  },
]

export default function ProjectsPage() {
  return (
    <div className="pt-20">
      {/* Hero */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl sm:text-5xl font-bold mb-6">Projects</h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              A collection of projects I've worked on, showcasing my skills in AI
              development, web applications, and automation systems.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filter Tags */}
      <section className="pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-3">
            {['All', 'AI/ML', 'Web', 'Automation'].map((filter) => (
              <button
                key={filter}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
                  filter === 'All'
                    ? 'bg-accent-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 hover:bg-accent-500 hover:text-white'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* GitHub CTA */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-6">More on GitHub</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            Check out my GitHub profile for more projects, contributions, and
            open source work.
          </p>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-bold rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
          >
            <Github size={24} />
            View GitHub Profile
            <ExternalLink size={20} />
          </a>
        </div>
      </section>
    </div>
  )
}
