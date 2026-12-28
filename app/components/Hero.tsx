"use client"
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { fetchRandomPokemon, Pokemon } from '@/lib/pokemon';
import { useI18n } from '@/lib/i18n';
import LangSwitch from './LangSwitch';
import styles from './Hero.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
	const root = useRef<HTMLElement>(null);
	const { t } = useI18n();
	const [cover, setCover] = useState<Pokemon | null>(null);

	useEffect(() => {
		fetchRandomPokemon().then(setCover).catch(() => setCover(null));
	}, []);

	useEffect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const ctx = gsap.context(() => {
			gsap.from('[data-line]', { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.12 });
			gsap.from('[data-lead]', { opacity: 0, y: 20, duration: 0.8, delay: 0.6 });
			gsap.to('[data-circle]', {
				scale: 1.35, ease: 'none',
				scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
			});
			// scroll moves the wrapper, which exists before the image loads; the image itself only pops in
			gsap.to('[data-art-scroll]', {
				yPercent: -25, rotate: -6, ease: 'none',
				scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
			});
			gsap.to('[data-words]', {
				xPercent: -12, ease: 'none',
				scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
			});
		}, root);
		return () => ctx.revert();
	}, []);

	useEffect(() => {
		if (!cover || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		gsap.fromTo('[data-art]', { scale: 0.6, opacity: 0, rotate: 12 }, { scale: 1, opacity: 1, rotate: 0, duration: 0.9, ease: 'back.out(1.6)' });
	}, [cover]);

	return (
		<section ref={root} className={styles.hero}>
			<div className={styles.masthead}>
				<span>TYPE—ZINE</span>
				<div className={styles.mastheadRight}>
					<LangSwitch />
					<span>ISSUE {cover ? String(cover.id).padStart(3, '0') : '---'}</span>
				</div>
			</div>
			<h1 className={styles.words} data-words>
				<span className={styles.mask}><span data-line>TYPE</span></span>
				<span className={`${styles.mask} ${styles.outline}`}><span data-line>THE</span></span>
				<span className={`${styles.mask} ${styles.ink}`}><span data-line>NAME</span></span>
			</h1>
			<div className={styles.visual}>
				<div className={styles.circle} data-circle />
				<div className={styles.artScroll} data-art-scroll>
					{cover && (
						// eslint-disable-next-line @next/next/no-img-element
						<img className={styles.art} data-art src={cover.image} alt={cover.word} width={475} height={475} />
					)}
				</div>
			</div>
			<div className={styles.lead} data-lead>
				<p>{t.lead}</p>
				<a href="#play" className={styles.cta}>PLAY ↓</a>
			</div>
		</section>
	);
}
