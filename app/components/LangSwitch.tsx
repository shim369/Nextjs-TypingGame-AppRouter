"use client"
import { useEffect } from 'react';
import { Lang, setLang, useI18n } from '@/lib/i18n';
import styles from './LangSwitch.module.css';

const options: { lang: Lang; label: string; name: string }[] = [
	{ lang: 'ja', label: 'JA', name: '日本語' },
	{ lang: 'en', label: 'EN', name: 'English' },
];

export default function LangSwitch() {
	const { lang, t } = useI18n();

	useEffect(() => {
		document.documentElement.lang = lang;
	}, [lang]);

	return (
		<div className={styles.switch} role="group" aria-label={t.switchLabel}>
			{options.map((o) => (
				<button
					key={o.lang}
					type="button"
					lang={o.lang}
					aria-label={o.name}
					aria-pressed={lang === o.lang}
					// keep the focus on the typing field when switching mid-game
					onMouseDown={(e) => e.preventDefault()}
					onClick={() => setLang(o.lang)}
				>{o.label}</button>
			))}
		</div>
	);
}
