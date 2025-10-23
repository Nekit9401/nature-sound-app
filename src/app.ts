import './index.css';
import rainyBg from './assets/image/rainy-bg.jpg';
import summerBg from './assets/image/summer-bg.jpg';
import winterBg from './assets/image/winter-bg.jpg';
import rainSound from './assets/sounds/rain.mp3';
import summerSound from './assets/sounds/summer.mp3';
import winterSound from './assets/sounds/winter.mp3';
import rainIcon from './assets/icons/cloud-rain.svg';
import snowIcon from './assets/icons/cloud-snow.svg';
import sunIcon from './assets/icons/sun.svg';
import pauseIcon from './assets/icons/pause.svg';

/**
 * Перечисление идентификаторов звуков
 */
enum SoundId {
	rain = 'rain',
	winter = 'winter',
	summer = 'summer',
}

/**
 * Типизация конфигурации звука
 */
interface ISoundConfig {
	id: SoundId;
	name: string;
	sound: string;
	icon: string;
	background: string;
}

/**
 * Типизация текущего воспроизводимого звука
 */
interface ICurrentSound {
	id: SoundId;
	icon: string;
	name: string;
	isPlaying: boolean;
}

/**
 * Массив конфигураций звуков
 */
const sounds: ISoundConfig[] = [
	{
		id: SoundId.rain,
		name: 'Дождь',
		sound: rainSound,
		icon: rainIcon,
		background: rainyBg,
	},
	{
		id: SoundId.winter,
		name: 'Зима',
		sound: winterSound,
		icon: snowIcon,
		background: winterBg,
	},
	{
		id: SoundId.summer,
		name: 'Лето',
		sound: summerSound,
		icon: sunIcon,
		background: summerBg,
	},
];

/**
 * Инициализированная громкость звука
 */
const INITIAL_VOLUME: number = 0.5;

/**
 * Основной класс приложения NatureSounds
 */
class NatureSounds {
	private currentSound: ICurrentSound | null = null;
	private currentAudio: HTMLAudioElement | null = null;
	private currentVolume: number = INITIAL_VOLUME;
	private soundButtons: HTMLButtonElement[] = [];

	constructor() {
		this.init();
	}

	/**
	 * Инициализация приложения
	 */
	private init(): void {
		this.createSoundButtonsList();
		this.setupVolumeControl();
	}

	/**
	 * Создание отдельной кнопки для звука
	 * @param sound Конфигурация звука
	 * @returns Созданная кнопка
	 */
	private createSoundButton(sound: ISoundConfig): HTMLButtonElement {
		const button = document.createElement('button');
		button.className = 'sound-btn';
		button.dataset.soundId = sound.id;

		// Безопасное создание SVG-иконки
		const icon = new Image();
		icon.src = sound.icon;
		icon.alt = sound.name;
		button.appendChild(icon);

		// Установка фона
		button.style.backgroundImage = `url(${sound.background})`;

		// Добавление обработчика
		button.addEventListener('click', () => this.handleSoundPlay(sound));

		return button;
	}

	/**
	 * Создание ряда кнопок для воспроизведения звуков
	 */
	private createSoundButtonsList(): void {
		const container = document.querySelector('.sounds-container');

		if (!container) return;

		sounds.forEach((sound) => {
			const button = this.createSoundButton(sound);
			container.appendChild(button);
			this.soundButtons.push(button);
		});
	}

	/**
	 * Настройка контроллера громкости
	 */
	private setupVolumeControl(): void {
		const volumeSlider = document.getElementById('volumeSlider') as HTMLInputElement;
		const volumeValue = document.getElementById('volumeValue') as HTMLElement;

		if (volumeSlider && volumeValue) {
			volumeSlider.addEventListener('input', (e) => {
				const target = e.currentTarget as HTMLInputElement;
				const sliderValue = target.value;
				this.currentVolume = parseInt(sliderValue) / 100;
				volumeValue.textContent = `${sliderValue}%`;
				this.applyVolumeToCurrentAudio();
			});
		}
	}

	/**
	 * Применяет текущую громкость к активному аудио
	 */
	private applyVolumeToCurrentAudio(): void {
		if (this.currentAudio) {
			this.currentAudio.volume = this.currentVolume;
		}
	}

	/**
	 * Основной метод воспроизведения звука
	 * @param sound Конфигурация звука
	 */
	private async handleSoundPlay(sound: ISoundConfig): Promise<void> {
		// Если звук уже воспроизводится - переключаем паузу
		if (this.currentSound && this.currentSound.id === sound.id) {
			await this.togglePlayPause();
			return;
		}

		// Останавливаем предыдущий звук
		if (this.currentAudio) {
			this.stopCurrentAudio();
		}

		// Создаем новый аудио
		this.currentAudio = new Audio(sound.sound);
		this.currentSound = {
			id: sound.id,
			icon: sound.icon,
			name: sound.name,
			isPlaying: false,
		};

		this.applyVolumeToCurrentAudio();

		try {
			await this.currentAudio.play();
			this.currentSound.isPlaying = true;
			this.changeBackground(sound.background);
			this.updateButtonState(sound.id);
		} catch (error) {
			console.error('Ошибка воспроизведения:');
		}
	}

	/**
	 * Переключает состояние воспроизведения
	 */
	private async togglePlayPause(): Promise<void> {
		if (!this.currentAudio || !this.currentSound) return;

		if (this.currentSound.isPlaying) {
			this.pauseAudio();
		} else {
			await this.playAudio();
		}
	}

	/**
	 * Воспроизводит аудио
	 */
	private async playAudio(): Promise<void> {
		if (this.currentAudio && this.currentSound) {
			await this.currentAudio.play();
			this.togglePlayPauseIcon();
			this.currentSound.isPlaying = true;
		}
	}

	/**
	 * Приостанавливает аудио
	 */
	private pauseAudio(): void {
		if (this.currentAudio && this.currentSound) {
			this.currentAudio.pause();
			this.togglePlayPauseIcon();
			this.currentSound.isPlaying = false;
		}
	}

	/**
	 * Останавливает текущий звук
	 */
	private stopCurrentAudio(): void {
		if (this.currentAudio && this.currentSound) {
			this.currentAudio.pause();
			this.currentAudio.currentTime = 0;
			this.currentSound.isPlaying = false;
			this.togglePlayPauseIcon();

			// Освобождение ресурсов
			this.currentAudio.src = '';
			this.currentAudio = null;
		}
	}

	/**
	 * Переключает иконку кнопки в зависимости от состояния воспроизведения
	 */
	private togglePlayPauseIcon(): void {
		if (!this.currentSound) return;

		const currentButton = document.querySelector<HTMLButtonElement>(`[data-sound-id=${this.currentSound.id}]`);

		if (currentButton) {
			currentButton.innerHTML = ''; // Очистка предыдущего содержимого

			const icon = new Image();
			icon.src = this.currentSound.isPlaying ? pauseIcon : this.currentSound.icon;
			icon.alt = this.currentSound.isPlaying ? 'paused' : this.currentSound.name;
			currentButton.appendChild(icon);
		}
	}

	/**
	 * Изменяет фоновое изображение
	 * @param backgroundImage Путь к фоновому изображению
	 */
	private changeBackground(backgroundImage: string): void {
		document.body.style.backgroundImage = `url(${backgroundImage})`;
	}

	/**
	 * Обновляет состояние кнопок
	 * @param activeSoundId ID активного звука
	 */
	private updateButtonState(activeSoundId: string): void {
		this.soundButtons.forEach((btn) => {
			btn.classList.toggle('active', btn.dataset.soundId === activeSoundId);
		});
	}
}

/**
 * Инициализация приложения после загрузки DOM
 */
document.addEventListener('DOMContentLoaded', () => {
	new NatureSounds();
});
