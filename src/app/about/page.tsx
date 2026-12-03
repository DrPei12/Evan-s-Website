'use client'

import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  Brain,
  Code,
  Github,
  Linkedin,
  Mail,
  Users,
  Zap,
} from 'lucide-react'
import { messages } from '@/lib/i18n'
import { useLanguage } from '@/components/LanguageProvider'
import XIcon from '@/components/icons/XIcon'
import { profileLinks } from '@/lib/profile'

export default function AboutPage() {
  const { language } = useLanguage()
  const isZh = language === 'zh'
  const t = messages[language].about
  const skills = t.skills
  const values = [
    { icon: Brain, ...t.values[0] },
    { icon: Code, ...t.values[1] },
    { icon: Users, ...t.values[2] },
    { icon: Zap, ...t.values[3] },
  ]

  const introText = isZh
    ? '我是裴云丞（Evan Payne），AI 工程师与独立开发者。平时写得最多的是 AI Agent 工作流、RAG 系统和顺手的开发者工具——比起追热点概念，更习惯把复杂流程拆清楚，做成能天天稳定跑起来的软件。'
    : "I'm Evan Payne, an AI engineer and builder working on agent workflows, RAG systems, and developer tools—focused less on hype and more on turning messy workflows into software that holds up in daily use."

  const socialLinks = [
    { name: 'GitHub', icon: Github, href: profileLinks.github },
    { name: 'X', icon: XIcon, href: profileLinks.x },
    { name: 'LinkedIn', icon: Linkedin, href: profileLinks.linkedin },
    { name: 'Email', icon: Mail, href: profileLinks.email },
  ]

  return (
    <div className="inner-page">
      <section className="page-header section-shell">
        <motion.div
          className="page-header-grid"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42 }}
        >
          <div>
            <p className="section-kicker">
              <span className="kicker-index">01</span>
              {isZh ? '个人简介' : 'Profile'}
            </p>
            <h1 className="page-title">{t.title}</h1>
            <p className="section-lead about-intro-lead">{introText}</p>
          </div>

          <div className="availability-badge">
            <span className="availability-dot" aria-hidden="true" />
            <span>{isZh ? '上海 · 开放合作与交流' : 'Shanghai · Open to Collaborate'}</span>
          </div>
        </motion.div>
      </section>

      <section className="section-shell about-section">
        <div className="about-section-head">
          <p className="section-kicker">
            <span className="kicker-index">02</span>
            {isZh ? '能力栈' : 'Capabilities'}
          </p>
          <h2 className="about-section-title">{t.skillsTitle}</h2>
        </div>

        <div className="about-skills-grid">
          {Object.entries(skills).map(([category, skillList], index) => (
            <motion.div
              key={category}
              className="about-skill-card"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: index * 0.06 }}
            >
              <div className="about-skill-top">
                <span className="topic-card-idx">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3>{category}</h3>
              </div>
              <ul className="about-skill-list">
                {skillList.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="section-shell about-section">
        <div className="about-section-head">
          <p className="section-kicker">
            <span className="kicker-index">03</span>
            {isZh ? '工程原则' : 'Principles'}
          </p>
          <h2 className="about-section-title">{t.valuesTitle}</h2>
        </div>

        <div className="about-values-grid">
          {values.map((value, index) => (
            <motion.div
              key={value.title}
              className="about-value-card"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
            >
              <div className="about-value-icon">
                <value.icon size={18} strokeWidth={1.75} />
              </div>
              <h3>{value.title}</h3>
              <p>{value.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="section-shell about-section">
        <div className="about-section-head">
          <p className="section-kicker">
            <span className="kicker-index">04</span>
            {isZh ? '时间线' : 'Timeline'}
          </p>
          <h2 className="about-section-title">{t.journeyTitle}</h2>
        </div>

        <div className="about-journey-list">
          {t.journey.map((item, index) => (
            <motion.div
              key={`${item.year}-${item.title}`}
              className="about-journey-row"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.32, delay: index * 0.05 }}
            >
              <div className="about-journey-year">{item.year}</div>
              <div className="about-journey-body">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="closing-note">
        <div className="section-shell">
          <div className="closing-note-card">
            <div className="closing-note-inner">
              <div>
                <p className="section-kicker">
                  <span className="kicker-index">05</span>
                  {isZh ? '保持联系' : 'Connect'}
                </p>
                <h2>{t.connectTitle}</h2>
                <p>
                  {isZh
                    ? '无论是有具体的 AI / 工具项目想合作，还是单纯想聊聊技术方向，都欢迎在下面这些地方找到我。'
                    : t.connectDescription}
                </p>
              </div>

              <div className="about-social-pills">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="secondary-pill-link"
                  >
                    <social.icon size={15} />
                    <span>{social.name}</span>
                    <ArrowUpRight size={14} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
