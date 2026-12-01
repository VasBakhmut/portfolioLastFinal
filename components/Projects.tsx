'use client'

import { useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { ScrollReveal } from '@/components/ui/ScrollReveal'
import type { Project } from '@/types'

interface ProjectWithPrice extends Project {
	price?: string
	categories?: string[]
	link?: { type: 'demo' | 'private'; url?: string; label: string }
}

const PROJECTS: ProjectWithPrice[] = [
	{
		id: 'orhtorah',
		title: 'Orhtorah Community Platform',
		description:
			'A full-featured community platform for a Melbourne Jewish organisation — built with custom membership management, event registrations, donation payments via Stripe, a personal Chitas study system, and a content management dashboard for news and photos.',
		type: 'Web App',
		tech: ['Next.js', 'TypeScript', 'NestJS', 'Stripe', 'Custom CMS'],
		categories: ['Web Development', 'Client Project'],
		price: '~$900 AUD',
		image:
			'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=600&q=80',
		link: { type: 'demo', url: 'https://www.orhtorah.au/', label: 'Live Demo' },
	},
	{
		id: 'tradie-saas',
		title: 'Tradie Quoting & Invoicing SaaS',
		description:
			'A multilingual quoting and invoicing SaaS for tradespeople — clients write in their native language, the system translates to English, generates professional PDF quotes and invoices, and sends them directly to customers.',
		type: 'SaaS',
		tech: ['Node.js', 'React', 'NestJS', 'Puppeteer', 'Google Translate API'],
		categories: ['SaaS', 'Client Project'],
		price: '~$400 AUD',
		image:
			'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&q=80',
		link: { type: 'private', label: 'Private Client Project' },
	},
	{
		id: 'builder-ai',
		title: 'Builder AI Quoting SaaS',
		description:
			"An AI-powered quoting SaaS for builders — type a few words like 'bathroom 3x4 with bath and shower' and the system expands it into a full 3–4 page detailed quote covering labour, materials, and specifications. Generates and emails professional PDF documents.",
		type: 'Automation',
		tech: ['Next.js', 'NestJS', 'OpenAI API', 'Puppeteer'],
		categories: ['AI', 'SaaS', 'Client Project'],
		price: '~$2,800 AUD',
		image:
			'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80',
		link: { type: 'private', label: 'Private Client Project' },
	},
	{
		id: 'salon-booking',
		title: 'Salon Booking & Appointment SaaS',
		description:
			'A booking and appointment management SaaS for hair salons — clients book online, the system manages schedules, sends automated SMS and email reminders, and keeps a full client history.',
		type: 'SaaS',
		tech: ['Next.js', 'NestJS', 'OpenAI API'],
		categories: ['SaaS', 'Client Project'],
		price: '~$400 AUD',
		image:
			'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&q=80',
		link: { type: 'private', label: 'Private Client Project' },
	},
	{
		id: 'dog-food',
		title: 'Dog Food Brand Landing Page',
		description:
			'A conversion-focused landing page for a dog food brand — bold product photography, ingredient highlights, trust signals, and a streamlined order flow designed to turn visitors into buyers.',
		type: 'Landing Page',
		tech: ['Next.js', 'NestJS', 'Supabase'],
		categories: ['Landing Page', 'Client Project'],
		price: '~$780 AUD',
		image:
			'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&q=80',
		link: { type: 'private', label: 'Private Client Project' },
	},
]

const CAT_STYLES: Record<string, { c: string; bg: string; bd: string }> = {
	Automation: {
		c: 'var(--cat-auto)',
		bg: 'var(--cat-auto-bg)',
		bd: 'var(--cat-auto-bd)',
	},
	'Landing Page': {
		c: 'var(--cat-land)',
		bg: 'var(--cat-land-bg)',
		bd: 'var(--cat-land-bd)',
	},
	'Web App': {
		c: 'var(--cat-web)',
		bg: 'var(--cat-web-bg)',
		bd: 'var(--cat-web-bd)',
	},
	SaaS: {
		c: 'var(--cat-saas)',
		bg: 'var(--cat-saas-bg)',
		bd: 'var(--cat-saas-bd)',
	},
	'Client Project': {
		c: 'var(--cat-land)',
		bg: 'var(--cat-land-bg)',
		bd: 'var(--cat-land-bd)',
	},
	AI: {
		c: 'var(--cat-auto)',
		bg: 'var(--cat-auto-bg)',
		bd: 'var(--cat-auto-bd)',
	},
}
const DEFAULT_CAT = {
	c: 'var(--cat-land)',
	bg: 'var(--cat-land-bg)',
	bd: 'var(--cat-land-bd)',
}

const PAGE_SIZE_DESKTOP = 6
const PAGE_SIZE_MOBILE = 3
const MOBILE_QUERY = '(max-width: 580px)'

// Server renders the desktop count; phones switch to 3 right after hydration.
function subscribeMobile(onChange: () => void) {
	const mq = window.matchMedia(MOBILE_QUERY)
	mq.addEventListener('change', onChange)
	return () => mq.removeEventListener('change', onChange)
}
function useIsMobile() {
	return useSyncExternalStore(
		subscribeMobile,
		() => window.matchMedia(MOBILE_QUERY).matches,
		() => false,
	)
}

// Price is entered as a bare amount ("300"); legacy text like "~$900 AUD" is shown as is.
function formatPrice(price: string) {
	const raw = price.trim().replace(/[,\s]/g, '')
	if (/^\d+(\.\d+)?$/.test(raw)) {
		return `$${Number(raw).toLocaleString('en-AU')} AUD`
	}
	return price
}

export function Projects({
	projects: projectsProp,
}: {
	projects: ProjectWithPrice[]
}) {
	const PAGE_SIZE = useIsMobile() ? PAGE_SIZE_MOBILE : PAGE_SIZE_DESKTOP
	const [extraPages, setExtraPages] = useState(0)
	const visibleCount = PAGE_SIZE * (1 + extraPages)
	const visible = projectsProp.slice(0, visibleCount)
	const canShowMore = visibleCount < projectsProp.length
	const canShowLess = extraPages > 0

	return (
		<section
			id='projects'
			style={{ padding: '4rem 1.5rem', position: 'relative', zIndex: 1 }}
		>
			<div
				style={{
					maxWidth: 1200,
					margin: '0 auto',
					position: 'relative',
					zIndex: 1,
				}}
			>
				<ScrollReveal>
					<div
						style={{
							display: 'flex',
							alignItems: 'flex-end',
							justifyContent: 'space-between',
							flexWrap: 'wrap',
							gap: '1rem',
							marginBottom: '2.5rem',
						}}
					>
						<div>
							<p className='section-label'>
								<span>&#8212;</span> Featured Projects
							</p>
							<h2 className='section-heading'>
								Projects I&apos;ve <span className='gradient-text'>Built</span>
							</h2>
						</div>
						<a
							href='https://github.com/vasylbakhmut'
							target='_blank'
							rel='noopener noreferrer'
							className='btn-outline'
							style={{ fontSize: '0.875rem', padding: '0.5rem 1.25rem' }}
						>
							View GitHub
							<svg
								width='14'
								height='14'
								viewBox='0 0 24 24'
								fill='none'
								stroke='currentColor'
								strokeWidth='2.5'
								strokeLinecap='round'
								strokeLinejoin='round'
							>
								<line x1='7' y1='17' x2='17' y2='7' />
								<polyline points='7 7 17 7 17 17' />
							</svg>
						</a>
					</div>
				</ScrollReveal>

				{projectsProp.length === 0 ? (
					<div
						style={{
							textAlign: 'center',
							padding: '3rem 1rem',
							color: 'var(--text-muted)',
							fontSize: '0.9375rem',
						}}
					>
						Projects coming soon — check back shortly.
					</div>
				) : (
					<>
						<div
							className='projects-grid'
							style={{
								display: 'grid',
								gridTemplateColumns: 'repeat(3, 1fr)',
								gap: '1.25rem',
							}}
						>
							<AnimatePresence>
								{visible.map((p, i) => (
									<motion.div
										key={p.id}
										initial={{ opacity: 0, y: 20 }}
										animate={{ opacity: 1, y: 0 }}
										exit={{ opacity: 0, y: -20 }}
										transition={{ duration: 0.3, delay: i * 0.05 }}
									>
										<ProjectCard project={p} />
									</motion.div>
								))}
							</AnimatePresence>
						</div>

						{(canShowMore || canShowLess) && (
							<div
								style={{
									display: 'flex',
									justifyContent: 'center',
									gap: '0.75rem',
									marginTop: '2rem',
								}}
							>
								{canShowMore && (
									<button
										onClick={() => setExtraPages(n => n + 1)}
										className='btn-outline'
									>
										Show More
										<svg
											width='16'
											height='16'
											viewBox='0 0 24 24'
											fill='none'
											stroke='currentColor'
											strokeWidth='2.5'
											strokeLinecap='round'
											strokeLinejoin='round'
										>
											<polyline points='6 9 12 15 18 9' />
										</svg>
									</button>
								)}
								{canShowLess && (
									<button
										onClick={() => setExtraPages(n => Math.max(n - 1, 0))}
										className='btn-outline'
										style={{ opacity: 0.7 }}
									>
										Show Less
										<svg
											width='16'
											height='16'
											viewBox='0 0 24 24'
											fill='none'
											stroke='currentColor'
											strokeWidth='2.5'
											strokeLinecap='round'
											strokeLinejoin='round'
										>
											<polyline points='18 15 12 9 6 15' />
										</svg>
									</button>
								)}
							</div>
						)}
					</>
				)}
			</div>

			<style>{`
        @media (max-width: 900px) {
          .projects-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 580px) {
          .projects-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
		</section>
	)
}

function ProjectCard({ project: p }: { project: ProjectWithPrice }) {
	return (
		<div
			className='glass-card'
			style={{
				overflow: 'hidden',
				opacity: p.placeholder ? 0.65 : 1,
				display: 'flex',
				flexDirection: 'column',
				height: '100%',
			}}
		>
			{/* Image */}
			<div
				style={{
					position: 'relative',
					aspectRatio: '16/7',
					background: 'var(--bg-secondary)',
					overflow: 'hidden',
					flexShrink: 0,
				}}
			>
				<Image
					src={p.image ?? '/placeholder-project-1.png'}
					alt={p.title}
					fill
					sizes='(max-width: 700px) 100vw, (max-width: 900px) 50vw, 33vw'
					style={{ objectFit: 'cover' }}
				/>
				{/* Price badge */}
				{p.price && (
					<div
						style={{
							position: 'absolute',
							top: '0.625rem',
							right: '0.625rem',
							background: 'rgba(0,0,0,0.45)',
							color: p.placeholder ? 'rgba(255,255,255,0.5)' : '#fff',
							fontSize: '0.72rem',
							fontWeight: 700,
							letterSpacing: '0.03em',
							padding: '0.22rem 0.7rem',
							borderRadius: '100px',
							backdropFilter: 'blur(8px)',
							WebkitBackdropFilter: 'blur(8px)',
							border: `1px solid ${p.placeholder ? 'rgba(255,255,255,0.15)' : 'var(--accent)'}`,
						}}
					>
						{p.placeholder ? 'Coming Soon' : formatPrice(p.price)}
					</div>
				)}
				{!p.placeholder && (
					<div
						style={{
							position: 'absolute',
							inset: 0,
							background:
								'linear-gradient(to top, var(--bg-card) 0%, transparent 50%)',
						}}
					/>
				)}
			</div>

			{/* Body */}
			<div
				style={{
					padding: '1rem 1.125rem',
					flex: 1,
					display: 'flex',
					flexDirection: 'column',
				}}
			>
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: '0.35rem',
						marginBottom: '0.5rem',
						flexWrap: 'wrap',
					}}
				>
					{(p.categories ?? [p.type]).map(cat => {
						const cs = CAT_STYLES[cat] ?? CAT_STYLES[p.type] ?? DEFAULT_CAT
						return (
							<span
								key={cat}
								style={{
									fontSize: '0.65rem',
									fontWeight: 700,
									letterSpacing: '0.06em',
									textTransform: 'uppercase',
									padding: '0.18rem 0.55rem',
									borderRadius: '100px',
									background: 'transparent',
									color: cs.c,
									border: `1px solid ${cs.bd}`,
								}}
							>
								{cat}
							</span>
						)
					})}
				</div>

				<h3
					style={{
						fontFamily: 'var(--font-display)',
						fontSize: '0.9375rem',
						fontWeight: 700,
						color: 'var(--text-primary)',
						marginBottom: '0.875rem',
						flex: 1,
					}}
				>
					{p.title}
				</h3>

				<div
					style={{
						display: 'flex',
						flexWrap: 'wrap',
						gap: '0.3rem',
						marginBottom: p.placeholder ? 0 : '0.875rem',
					}}
				>
					{p.tech.map(t => (
						<span
							key={t}
							style={{
								fontSize: '0.65rem',
								fontWeight: 500,
								padding: '0.15rem 0.5rem',
								borderRadius: '100px',
								background: 'var(--bg-secondary)',
								color: 'var(--text-muted)',
								border: '1px solid var(--border)',
							}}
						>
							{t}
						</span>
					))}
				</div>

				{p.link &&
					(p.link.type === 'demo' ? (
						<a
							href={p.link.url}
							target='_blank'
							rel='noopener noreferrer'
							className='btn-primary'
							style={{
								fontSize: '0.75rem',
								padding: '0.35rem 0.75rem',
								display: 'inline-flex',
								alignItems: 'center',
								gap: '0.3rem',
							}}
						>
							{p.link.label}
							<svg
								width='11'
								height='11'
								viewBox='0 0 24 24'
								fill='none'
								stroke='currentColor'
								strokeWidth='2.5'
								strokeLinecap='round'
								strokeLinejoin='round'
							>
								<line x1='7' y1='17' x2='17' y2='7' />
								<polyline points='7 7 17 7 17 17' />
							</svg>
						</a>
					) : (
						<span
							style={{
								display: 'inline-flex',
								alignItems: 'center',
								gap: '0.35rem',
								fontSize: '0.65rem',
								fontWeight: 600,
								color: 'var(--text-muted)',
								padding: '0.25rem 0.65rem',
								borderRadius: '100px',
								background: 'var(--bg-secondary)',
								border: '1px solid var(--border)',
							}}
						>
							<svg
								width='11'
								height='11'
								viewBox='0 0 24 24'
								fill='none'
								stroke='currentColor'
								strokeWidth='2.2'
								strokeLinecap='round'
								strokeLinejoin='round'
							>
								<rect x='3' y='11' width='18' height='11' rx='2' ry='2' />
								<path d='M7 11V7a5 5 0 0 1 10 0v4' />
							</svg>
							{p.link.label}
						</span>
					))}
			</div>
		</div>
	)
}
