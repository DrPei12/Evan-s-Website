'use client'

import { motion } from 'framer-motion'
import {
  Code,
  Brain,
  Zap,
  Users,
  BookOpen,
  Rocket,
  Github,
  Twitter,
  Linkedin,
  Mail,
} from 'lucide-react'

const skills = {
  'AI & Machine Learning': [
    'OpenAI API',
    'LangChain',
    'Vector Databases',
    'RAG Systems',
    'Agent Frameworks',
  ],
  'Frontend': [
    'React',
    'Next.js',
    'TypeScript',
    'Tailwind CSS',
    'Framer Motion',
  ],
  'Backend': [
    'Node.js',
    'Python',
    'FastAPI',
    'PostgreSQL',
    'Docker',
  ],
  'Tools & Platforms': [
    'Git',
    'Vercel',
    'AWS',
    'Linux',
    'REST APIs',
  ],
}

const values = [
  {
    icon: Brain,
    title: 'Continuous Learning',
    description:
      'Technology evolves rapidly. I stay current with the latest advancements in AI and web development.',
  },
  {
    icon: Code,
    title: 'Clean Code',
    description:
      'Writing maintainable, well-structured code is essential for long-term project success.',
  },
  {
    icon: Users,
    title: 'User-Centric',
    description:
      'Great products solve real problems. I focus on delivering value to end users.',
  },
  {
    icon: Zap,
    title: 'Performance',
    description:
      'Fast, efficient applications provide better user experiences and use fewer resources.',
  },
]

export default function AboutPage() {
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
            <h1 className="text-4xl sm:text-5xl font-bold mb-6">About Me</h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              I'm Evan Payne, an AI Engineer and Developer with a passion for building
              intelligent systems and beautiful digital experiences. With
              expertise in both AI/ML and modern web technologies, I bridge the
              gap between cutting-edge AI research and practical applications.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Skills Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            className="text-3xl font-bold text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Technical Skills
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {Object.entries(skills).map(([category, skillList], index) => (
              <motion.div
                key={category}
                className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <h3 className="text-lg font-bold mb-4">{category}</h3>
                <ul className="space-y-2">
                  {skillList.map((skill) => (
                    <li
                      key={skill}
                      className="flex items-center gap-2 text-gray-600 dark:text-gray-300"
                    >
                      <span className="w-2 h-2 bg-accent-500 rounded-full" />
                      {skill}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            className="text-3xl font-bold text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            What I Value
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="w-16 h-16 mx-auto mb-4 bg-accent-100 dark:bg-accent-900/30 rounded-full flex items-center justify-center">
                  <value.icon
                    size={32}
                    className="text-accent-500"
                  />
                </div>
                <h3 className="text-lg font-bold mb-2">{value.title}</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Journey Timeline */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            className="text-3xl font-bold text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            My Journey
          </motion.h2>

          <div className="space-y-8">
            {[
              {
                year: 'Present',
                title: 'AI Engineer & Developer',
                description:
                  'Building intelligent applications, automation systems, and exploring the frontiers of AI agents.',
              },
              {
                year: '2023',
                title: 'Full Stack Developer',
                description:
                  'Expanded into AI/ML development while continuing web development work for various clients.',
              },
              {
                year: '2021',
                title: 'Web Development',
                description:
                  'Started building web applications with modern frameworks and cloud platforms.',
              },
              {
                year: '2019',
                title: 'First Lines of Code',
                description:
                  'Began programming journey, discovering the power of software to create and solve problems.',
              },
            ].map((item, index) => (
              <motion.div
                key={item.year}
                className="flex gap-6"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex-shrink-0 w-24 text-accent-500 font-bold">
                  {item.year}
                </div>
                <div className="flex-grow border-l-2 border-accent-500 pl-6 pb-8 last:border-0">
                  <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-6">Let's Connect</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            I'm always interested in hearing about new projects, opportunities,
            or just connecting with fellow developers.
          </p>

          <div className="flex flex-wrap justify-center gap-6">
            {[
              { name: 'GitHub', icon: Github, href: 'https://github.com/DrPei12' },
              { name: 'Twitter', icon: Twitter, href: 'https://twitter.com' },
              { name: 'LinkedIn', icon: Linkedin, href: 'https://www.linkedin.com/in/evan-payne-558a30362/' },
              { name: 'Email', icon: Mail, href: 'mailto:hello@evan.dev' },
            ].map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow"
              >
                <social.icon size={20} />
                <span>{social.name}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
