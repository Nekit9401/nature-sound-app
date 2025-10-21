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

const sounds = [
	{
		id: 'rain',
		name: 'Дождь',
		sound: rainSound,
		icon: rainIcon,
		background: rainyBg,
	},
	{
		id: 'winter',
		name: 'Зима',
		sound: winterSound,
		icon: snowIcon,
		background: winterBg,
	},
	{
		id: 'summer',
		name: 'Лето',
		sound: summerSound,
		icon: sunIcon,
		background: summerBg,
	},
];

class NatureSounds {
	constructor() {
		this.currentSound = null;
		this.currentAudio = null;
		this.currentVolume = 0.5;
		this.init();
	}

	init() {
		this.createSoundButtons();
		this.setupVolumeControl();
	}

	createSoundButtons() {
		const container = document.querySelector('.sounds-container');

		sounds.forEach((sound) => {
			const button = document.createElement('button');
			button.className = 'sound-btn';
			button.dataset.soundId = sound.id;
			button.innerHTML = `<img src="${sound.icon}" alt="${sound.name}" />`;
			button.style.backgroundImage = `url(${sound.background})`;
			button.addEventListener('click', () => this.handleSoundPlay(sound));
			container.appendChild(button);
		});
	}

	setupVolumeControl() {
		// Настройка слайдера громкости
		const volumeSlider = document.getElementById('volumeSlider');
		const volumeValue = document.getElementById('volumeValue');

		volumeSlider.addEventListener('input', (e) => {
			// Обновление громкости при перемещении ползунка
			const sliderValue = e.target.value;
			this.currentVolume = sliderValue / 100;
			volumeValue.textContent = `${sliderValue}%`;
			this.applyVolumeToCurrentAudio();
		});
	}

	applyVolumeToCurrentAudio() {
		// Применение текущей громкости к активному аудио
		if (this.currentAudio) {
			this.currentAudio.volume = this.currentVolume;
		}
	}

	async handleSoundPlay(sound) {
		// Основной метод воспроизведения звука
		if (this.currentSound && this.currentSound.id === sound.id) {
			// Переключение паузы/воспроизведения если звук уже активен
			this.togglePlayPauseIcon();
			this.togglePlayPause();
			return;
		}

		if (this.currentAudio) {
			// Остановка предыдущего звука
			this.currentAudio.pause();
			this.currentAudio.currentTime = 0;
			this.currentSound.isplaying = false;
			this.togglePlayPauseIcon();
		}

		this.currentAudio = new Audio(sound.sound);

		this.currentSound = {
			id: sound.id,
			icon: sound.icon,
			name: sound.name,
			isplaying: false,
		};

		this.applyVolumeToCurrentAudio();

		try {
			await this.currentAudio.play();
			this.currentSound.isplaying = true;
			// Обновление интерфейса при успешном воспроизведении
			this.changeBackground(sound.background);
			this.updateButtonState(sound.id);
		} catch (error) {
			console.error('Ошибка воспроизведения:', error.message);
		}
	}

	async togglePlayPause() {
		// Переключение между воспроизведением и паузой
		if (this.currentSound.isplaying) {
			this.currentAudio.pause();
			this.currentSound.isplaying = false;
		} else {
			await this.currentAudio.play();
			this.currentSound.isplaying = true;
		}
	}

	changeBackground(backgroundImage) {
		// Изменение фонового изображения
		document.body.style.backgroundImage = `url(${backgroundImage})`;
	}

	updateButtonState(activeSoundId) {
		// Обновление состояния кнопок (активная/неактивная)
		document.querySelectorAll('.sound-btn').forEach((btn) => {
			btn.classList.toggle('active', btn.dataset.soundId === activeSoundId);
		});
	}

	togglePlayPauseIcon() {
		// Смена иконки на кнопке (пауза/звук)
		const currentSoundButton = document.querySelector(`[data-sound-id=${this.currentSound.id}]`);

		if (this.currentSound.isplaying) {
			currentSoundButton.innerHTML = `<img src="${pauseIcon}" alt="paused" />`;
		} else {
			currentSoundButton.innerHTML = `<img src="${this.currentSound.icon}" alt="${this.currentSound.name}" />`;
		}
	}
}

document.addEventListener('DOMContentLoaded', () => {
	// Инициализация приложения после загрузки DOM
	new NatureSounds();
});
