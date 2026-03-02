import Hero from '@/components/Hero'

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <Hero />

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
