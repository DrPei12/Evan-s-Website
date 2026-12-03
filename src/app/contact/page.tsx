'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Github, Linkedin, Mail, MapPin, Send } from 'lucide-react'
import XIcon from '@/components/icons/XIcon'
import { messages } from '@/lib/i18n'
import { useLanguage } from '@/components/LanguageProvider'
import { contactEmail, profileLinks } from '@/lib/profile'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '',
  })
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>(
    'idle'
  )
  const [feedback, setFeedback] = useState('')
  const { language } = useLanguage()
  const isZh = language === 'zh'
  const t = messages[language].contact

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    setFeedback('')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const result = (await response.json().catch(() => null)) as
        | { message?: string }
        | null

      if (!response.ok) {
        throw new Error(
          result?.message ??
            (isZh
              ? '消息发送失败，请稍后重试。'
              : 'Unable to send your message right now. Please try again later.')
        )
      }

      setStatus('success')
      setFeedback(
        result?.message ??
          (isZh
            ? '消息已收到，我会尽快回复你。'
            : "Message sent! I'll get back to you soon.")
      )
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        website: '',
      })
    } catch (error) {
      setStatus('error')
      setFeedback(
        error instanceof Error
          ? error.message
          : isZh
            ? '消息发送失败，请稍后重试。'
            : 'Unable to send your message right now. Please try again later.'
      )
    }
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (status !== 'idle') {
      setStatus('idle')
      setFeedback('')
    }

    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const contactInfo = [
    {
      icon: Mail,
      label: t.email,
      value: contactEmail,
      href: profileLinks.email,
    },
    {
      icon: MapPin,
      label: t.location,
      value: t.locationValue,
      href: null,
    },
  ]

  const socialLinks = [
    { name: 'GitHub', icon: Github, href: profileLinks.github },
    { name: 'X', icon: XIcon, href: profileLinks.x },
    { name: 'LinkedIn', icon: Linkedin, href: profileLinks.linkedin },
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
              {isZh ? '发消息给我' : 'Direct Line'}
            </p>
            <h1 className="page-title">{t.title}</h1>
            <p className="section-lead">
              {isZh
                ? '如果有正在推进的 AI Agent、工具产品想法，或者只是想打个招呼交流技术，直接在这里留言或发邮件都可以。'
                : t.description}
            </p>
          </div>
        </motion.div>
      </section>

      <section className="section-shell contact-main-section">
        <div className="contact-layout-grid">
          <motion.div
            className="contact-form-panel"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
          >
            <div className="contact-panel-head">
              <h2>{t.sendMessageTitle}</h2>
              <p>
                {isZh
                  ? '一般会在 24 小时内回复。'
                  : 'Typically replies within 24 hours.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="contact-form">
              <input
                type="text"
                name="website"
                value={formData.website}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              <div className="contact-form-row">
                <div className="contact-field">
                  <label htmlFor="name">{t.name}</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder={t.namePlaceholder}
                  />
                </div>
                <div className="contact-field">
                  <label htmlFor="email">{t.email}</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder={t.emailPlaceholder}
                  />
                </div>
              </div>

              <div className="contact-field">
                <label htmlFor="subject">{t.subject}</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  placeholder={t.subjectPlaceholder}
                />
              </div>

              <div className="contact-field">
                <label htmlFor="message">{t.message}</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  placeholder={t.messagePlaceholder}
                />
              </div>

              <div className="contact-submit-row">
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="primary-link contact-submit-btn"
                >
                  {status === 'sending' ? (
                    <span>{t.sending}</span>
                  ) : (
                    <>
                      <span>{t.send}</span>
                      <Send size={15} />
                    </>
                  )}
                </button>
              </div>

              {status === 'success' && (
                <p className="contact-feedback contact-feedback--ok">
                  {feedback || t.success}
                </p>
              )}

              {status === 'error' && (
                <p className="contact-feedback contact-feedback--err">
                  {feedback}
                </p>
              )}
            </form>
          </motion.div>

          <motion.aside
            className="contact-sidebar"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14 }}
          >
            <div className="contact-info-card">
              <p className="section-kicker">
                <span className="kicker-index">02</span>
                {t.getInTouchTitle}
              </p>

              <div className="contact-info-list">
                {contactInfo.map((item) => (
                  <div key={item.label} className="contact-info-item">
                    <span className="contact-info-icon">
                      <item.icon size={16} />
                    </span>
                    <div>
                      <span className="contact-info-label">{item.label}</span>
                      {item.href ? (
                        <a href={item.href} className="contact-info-value is-link">
                          {item.value}
                        </a>
                      ) : (
                        <span className="contact-info-value">{item.value}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="contact-info-card">
              <p className="section-kicker">
                <span className="kicker-index">03</span>
                {t.followMe}
              </p>
              <div className="contact-social-grid">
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

            <div className="contact-availability-card">
              <div className="availability-badge availability-badge--inline">
                <span className="availability-dot" aria-hidden="true" />
                <span>{t.availabilityTitle}</span>
              </div>
              <p>
                {isZh
                  ? '目前愿意聊新的项目合作与技术顾问机会。如果你在做 AI Agent、工作流自动化或开发者工具，欢迎直接发消息。'
                  : t.availabilityDescription}
              </p>
            </div>
          </motion.aside>
        </div>
      </section>
    </div>
  )
}
