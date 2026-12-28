import { useSyncExternalStore } from 'react';

export type Lang = 'ja' | 'en';

const STORAGE_KEY = 'poke-typing-lang';
const DEFAULT_LANG: Lang = 'ja';

const ja = {
	lead: 'モンスターの名前を、60秒でいくつ打てる？',
	steps: {
		start: 'Start Game を押すと、60秒のカウントが始まります。',
		type: '出てきたモンスターの英語名を打ちます。打った文字は黒く塗られます。',
		catch: '名前が合うと10点。次のモンスターが出て、つかまえた数が増えます。',
	},
	messages: {
		ready: 'Start Game を押して始めよう',
		loading: '',
		type: 'この名前を打て',
		timeUp: 'Time up!',
		reset: 'リセットしました。Start Game でもう一度。',
		error: '読み込みに失敗しました。もう一度お試しください。',
	},
	inputLabel: 'モンスターの名前を入力',
	// text before the count, the count, text after it
	caughtNow: (n: number): [string, number, string] => ['今回つかまえた ', n, ' 体'],
	caughtTotal: (n: number) => `つかまえた ${n} 体`,
	result: '結果',
	again: 'もう一度',
	switchLabel: '表示言語',
};

export type Messages = typeof ja;
export type MessageKey = keyof Messages['messages'];

const en: Messages = {
	lead: 'How many monster names can you type in 60 seconds?',
	steps: {
		start: 'Press Start Game and the 60-second countdown begins.',
		type: 'Type the name of the monster that appears. Correct letters turn solid black.',
		catch: 'Match the name for 10 points. The next monster appears and your catch count goes up.',
	},
	messages: {
		ready: 'Press Start Game to begin',
		loading: '',
		type: 'Type this name',
		timeUp: 'Time up!',
		reset: 'Reset. Press Start Game to play again.',
		error: 'Failed to load. Please try again.',
	},
	inputLabel: "Type the monster's name",
	caughtNow: (n) => ['Caught this run: ', n, ''],
	caughtTotal: (n) => `${n} caught`,
	result: 'Result',
	again: 'Play again',
	switchLabel: 'Language',
};

const dictionaries: Record<Lang, Messages> = { ja, en };

const listeners = new Set<() => void>();
let current: Lang | null = null;

function getLang(): Lang {
	if (current === null) {
		let saved: string | null = null;
		try {
			saved = localStorage.getItem(STORAGE_KEY);
		} catch {
			// storage can be blocked; the choice then lasts until reload
		}
		current = saved === 'ja' || saved === 'en' ? saved : DEFAULT_LANG;
	}
	return current;
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function setLang(lang: Lang) {
	current = lang;
	try {
		localStorage.setItem(STORAGE_KEY, lang);
	} catch {
		// see getLang
	}
	listeners.forEach((listener) => listener());
}

export function useI18n() {
	const lang = useSyncExternalStore(subscribe, getLang, () => DEFAULT_LANG);
	return { lang, t: dictionaries[lang] };
}
