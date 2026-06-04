'use client'

import { motion } from 'framer-motion'
import {
  Code,
  Brain,
  Zap,
  Users,
  Github,
  Linkedin,
  Mail,
} from 'lucide-react'
import { messages } from '@/lib/i18n'
import { useLanguage } from '@/components/LanguageProvider'
import XIcon from '@/components/icons/XIcon'
import { profileLinks } from '@/lib/profile'

export default function AboutPage() {
  const { language } = useLanguage()
  const t = messages[language].about
  const skills = t.skills
  const values = [
    { icon: Brain, ...t.values[0] },
    { icon: Code, ...t.values[1] },
    { icon: Users, ...t.values[2] },
    { icon: Zap, ...t.values[3] },
  ]

  return (
    <div className="pt-20">
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl sm:text-5xl font-bold mb-6">{t.title}</h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              {t.intro}
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            className="text-3xl font-bold text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {t.skillsTitle}
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                      className="flex items-start gap-2 text-gray-600 dark:text-gray-300"
                    >
                      <span className="mt-2 w-2 h-2 shrink-0 bg-accent-500 rounded-full" />
                      {skill}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            className="text-3xl font-bold text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {t.valuesTitle}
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
                  <value.icon size={32} className="text-accent-500" />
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

      <section className="py-20 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            className="text-3xl font-bold text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {t.journeyTitle}
          </motion.h2>

          <div className="space-y-8">
            {t.journey.map((item, index) => (
              <motion.div
                key={`${item.year}-${item.title}`}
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

      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-6">{t.connectTitle}</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            {t.connectDescription}
          </p>

          <div className="flex flex-wrap justify-center gap-6">
            {[
              {
                name: 'GitHub',
                icon: Github,
                href: profileLinks.github,
              },
              { name: 'X', icon: XIcon, href: profileLinks.x },
              {
                name: 'LinkedIn',
                icon: Linkedin,
                href: profileLinks.linkedin,
              },
              { name: 'Email', icon: Mail, href: profileLinks.email },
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
