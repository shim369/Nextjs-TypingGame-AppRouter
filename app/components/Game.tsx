"use client"
import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { fetchRandomPokemon, pickColor, Pokemon, FALLBACK_COLOR } from '@/lib/pokemon';
import { MessageKey, useI18n } from '@/lib/i18n';
import LangSwitch from './LangSwitch';
import styles from './Game.module.css';

const GAME_SECONDS = 60;

export default function Game() {
	const { t } = useI18n();
	const [typedWord, setTypedWord] = useState<string>("");
	const [score, setScore] = useState<number>(0);
	const [message, setMessage] = useState<MessageKey>('ready');
	const [timeLeft, setTimeLeft] = useState<number>(GAME_SECONDS);
	const [isGameActive, setIsGameActive] = useState<boolean>(false);
	const [pokemon, setPokemon] = useState<Pokemon>({ id: 0, word: "", image: "" });
	const [caught, setCaught] = useState<Pokemon[]>([]);
	const [color, setColor] = useState<string>(FALLBACK_COLOR);
	const inputRef = useRef<HTMLInputElement>(null);
	const artRef = useRef<HTMLImageElement>(null);
	const wordRef = useRef<HTMLParagraphElement>(null);
	const previousWord = useRef<string>("");

	const fetchWord = async () => {
		try {
			let next = await fetchRandomPokemon();
			if (next.word === previousWord.current) next = await fetchRandomPokemon();
			previousWord.current = next.word;
			setPokemon(next);
			pickColor(next.image).then(setColor);
		} catch (error) {
			setMessage('error');
			throw error;
		}
	};

	const startGame = async () => {
		setScore(0);
		setCaught([]);
		setTypedWord("");
		setMessage('loading');
		try {
			await fetchWord();
			setIsGameActive(true);
		} catch {
			setIsGameActive(false);
		}
	};

	const resetGame = () => {
		setIsGameActive(false);
		setTimeLeft(GAME_SECONDS);
		setScore(0);
		setCaught([]);
		setTypedWord("");
		setMessage('reset');
		setPokemon({ id: 0, word: "", image: "" });
	};

	useEffect(() => {
		if (isGameActive && inputRef.current) {
			setMessage('type');
			inputRef.current.focus();
		}
	}, [isGameActive]);

	useEffect(() => {
		if (!isGameActive) return;
		const timerId = setTimeout(() => {
			setTimeLeft(timeLeft - 1);
			if (timeLeft <= 1) {
				setIsGameActive(false);
				setMessage('timeUp');
			}
		}, 1000);
		return () => clearTimeout(timerId);
	}, [timeLeft, isGameActive]);

	const handleType = (value: string) => {
		if (!isGameActive || !pokemon.word || value !== pokemon.word) {
			setTypedWord(value);
			return;
		}
		setScore((s) => s + 10);
		setCaught((c) => [...c, pokemon]);
		setTypedWord("");
		fetchWord().catch(() => undefined);
	};

	// pop in each new monster and its name
	useEffect(() => {
		if (!pokemon.image || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (artRef.current) gsap.fromTo(artRef.current, { scale: 0.55, rotate: -14, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.7, ease: 'back.out(1.8)' });
		if (wordRef.current) gsap.fromTo(wordRef.current.children, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, stagger: 0.035, ease: 'power3.out' });
	}, [pokemon.image]);

	// how many leading letters match, and whether the last typed letter is wrong
	let match = 0;
	while (match < typedWord.length && typedWord[match] === pokemon.word[match]) match++;
	const hasMiss = typedWord.length > match;
	const isOver = timeLeft === 0;
	const [caughtBefore, caughtCount, caughtAfter] = t.caughtNow(caught.length);
	const best = caught.slice(-12);

	return (
		<section id="play" className={styles.game} style={{ ['--accent' as string]: color }}>
			<div className={styles.column}>
				<div className={styles.masthead}><span>TYPE—ZINE</span><div className={styles.mastheadRight}><LangSwitch /><span>60 SEC</span></div></div>

				<p className={styles.message}>{t.messages[message]}</p>

				<p className={styles.word} ref={wordRef} aria-label={pokemon.word}>
					{isGameActive && pokemon.word.split('').map((ch, i) => (
						<span
							key={`${pokemon.word}-${i}`}
							className={i < match ? styles.done : i === match ? (hasMiss ? styles.miss : styles.current) : styles.rest}
						>{ch}</span>
					))}
				</p>

				{isGameActive && (
					<input
						ref={inputRef}
						className={styles.input}
						type="text"
						value={typedWord}
						autoComplete="off"
						autoCapitalize="off"
						spellCheck={false}
						aria-label={t.inputLabel}
						onChange={(e) => handleType(e.target.value)}
					/>
				)}

				<div className={styles.stats}>
					<div><span className={styles.label}>TIME</span><span className={styles.num}>{timeLeft}</span></div>
					<div><span className={styles.label}>SCORE</span><span className={styles.num}>{score}</span></div>
				</div>
				<div className={styles.bar}><span style={{ width: `${(timeLeft / GAME_SECONDS) * 100}%` }} /></div>

				<div className={styles.btnBox}>
					<button onClick={startGame} className={styles.startBtn} disabled={isGameActive || isOver}>Start Game</button>
					<button onClick={resetGame} className={styles.resetBtn} disabled={timeLeft === GAME_SECONDS && !isGameActive}>Reset Game</button>
				</div>

				<p className={styles.caughtLabel}>{caughtBefore}<b>{caughtCount}</b>{caughtAfter}</p>
				<ul className={styles.caught}>
					{best.map((p, i) => (
						// eslint-disable-next-line @next/next/no-img-element
						<li key={`${p.id}-${i}`}><img src={p.image} alt={p.word} width={64} height={64} /></li>
					))}
				</ul>
			</div>

			<div className={styles.stage}>
				<span className={styles.bigNo} aria-hidden>NO.{pokemon.id ? String(pokemon.id).padStart(3, '0') : '???'}</span>
				<span className={styles.vertical} aria-hidden>ROUND {String(caught.length + 1).padStart(2, '0')} / 60 SEC</span>
				<div className={styles.circle} />
				{isGameActive && pokemon.image && (
					// eslint-disable-next-line @next/next/no-img-element
					<img ref={artRef} className={styles.art} src={pokemon.image} alt={pokemon.word} width={475} height={475} />
				)}
				{!isGameActive && !isOver && <p className={styles.idle}>READY?</p>}
			</div>

			{isOver && (
				<div className={styles.result} role="dialog" aria-label={t.result}>
					<div className={styles.cover}>
						<p className={styles.coverTitle}>RESULT</p>
						<p className={styles.coverSub}>ISSUE {String(caught.length).padStart(2, '0')} ・ YOUR RUN</p>
						<ul className={styles.coverGrid}>
							{best.map((p, i) => (
								// eslint-disable-next-line @next/next/no-img-element
								<li key={`${p.id}-r-${i}`}><img src={p.image} alt={p.word} width={96} height={96} /></li>
							))}
						</ul>
						<div className={styles.coverFoot}>
							<span className={styles.coverScore}>{score}</span>
							<span>{t.caughtTotal(caught.length)}</span>
						</div>
						<button className={styles.startBtn} onClick={resetGame}>{t.again}</button>
					</div>
				</div>
			)}
		</section>
	);
}
