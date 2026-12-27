"use client"
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './HowTo.module.css';

gsap.registerPlugin(ScrollTrigger);

const steps = [
	{ no: '01', title: 'START', text: 'Start Game を押すと、60秒のカウントが始まります。', color: 'var(--yellow)' },
	{ no: '02', title: 'TYPE', text: '出てきたモンスターの英語名を打ちます。打った文字は黒く塗られます。', color: 'var(--blue)', light: true },
	{ no: '03', title: 'CATCH', text: '名前が合うと10点。次のモンスターが出て、つかまえた数が増えます。', color: 'var(--coral)' },
];

export default function HowTo() {
	const root = useRef<HTMLElement>(null);

	useEffect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const ctx = gsap.context(() => {
			gsap.from('[data-panel]', {
				xPercent: 40, yPercent: 10, rotate: 6, opacity: 0, ease: 'power3.out', duration: 0.9, stagger: 0.18,
				scrollTrigger: { trigger: root.current, start: 'top 70%' },
			});
			gsap.from('[data-title]', {
				clipPath: 'inset(0 100% 0 0)', duration: 0.9, ease: 'power3.inOut',
				scrollTrigger: { trigger: root.current, start: 'top 75%' },
			});
		}, root);
		return () => ctx.revert();
	}, []);

	return (
		<section ref={root} className={styles.howto}>
			<h2 className={styles.title} data-title>HOW TO PLAY</h2>
			<div className={styles.panels}>
				{steps.map((s) => (
					<article key={s.no} className={styles.panel} data-panel style={{ background: s.color, color: s.light ? '#fff' : undefined }}>
						<span className={styles.no}>{s.no}</span>
						<h3>{s.title}</h3>
						<p>{s.text}</p>
					</article>
				))}
			</div>
		</section>
	);
}
