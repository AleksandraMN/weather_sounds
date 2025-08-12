"use strict";
const sounds = [
    { name: "forest", src: "assets/sounds/summer.mp3", bgImage: "assets/summer-bg.jpg" },
    { name: "rain", src: "assets/sounds/rain.mp3", bgImage: "assets/rainy-bg.jpg" },
    { name: "snow", src: "assets/sounds/winter.mp3", bgImage: "assets/winter-bg.jpg" },
];
document.addEventListener("DOMContentLoaded", () => {
    // Получаем элементы после загрузки DOM
    const audioPlayerEl = document.getElementById("audioPlayer");
    const volumeSliderEl = document.getElementById("volume");
    const volumeValueEl = document.getElementById("volumeValue");
    const buttons = document.querySelectorAll(".buttons .button");
    if (!(audioPlayerEl instanceof HTMLAudioElement)) {
        throw new Error("Audio player element not found or is not an audio element");
    }
    const audioPlayer = audioPlayerEl;
    const volumeSlider = volumeSliderEl instanceof HTMLInputElement ? volumeSliderEl : null;
    const volumeValue = volumeValueEl instanceof HTMLElement ? volumeValueEl : null;
    let currentButton = null;
    // Установка начальной громкости
    if (volumeSlider) {
        // Убедимся, что значение валидное
        const v = parseFloat(volumeSlider.value);
        audioPlayer.volume = Number.isFinite(v) ? v : 1;
    }
    else {
        audioPlayer.volume = 1;
    }
    updateVolumeDisplay();
    function updateVolumeDisplay() {
        if (volumeValue) {
            volumeValue.textContent = `${Math.round(audioPlayer.volume * 100)}%`;
        }
    }
    // Обработчик изменения громкости
    volumeSlider === null || volumeSlider === void 0 ? void 0 : volumeSlider.addEventListener("input", () => {
        const value = parseFloat(volumeSlider.value);
        audioPlayer.volume = Number.isFinite(value) ? value : audioPlayer.volume;
        updateVolumeDisplay();
    });
    function resetPreviousButton() {
        if (currentButton) {
            currentButton.classList.remove("active", "paused");
        }
    }
    // Инициализация кнопок
    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            const soundName = button.getAttribute("data-sound");
            const bgImageAttr = button.getAttribute("data-bg");
            if (!soundName) {
                console.warn("Missing data-sound attribute on button");
                return;
            }
            const sound = sounds.find((s) => s.name === soundName);
            if (!sound) {
                console.error(`Sound with name "${soundName}" not found in sounds list`);
                return;
            }
            // Если нажата уже активная кнопка — переключаем паузу/воспроизведение
            if (currentButton === button) {
                if (audioPlayer.paused) {
                    audioPlayer.play().catch((error) => {
                        console.error("Playback failed:", error);
                    });
                    button.classList.remove("paused");
                }
                else {
                    audioPlayer.pause();
                    button.classList.add("paused");
                }
                return;
            }
            // Если нажата новая кнопка — переключаем трек
            resetPreviousButton();
            // Пауза текущего плеера перед сменой источника
            if (!audioPlayer.paused) {
                audioPlayer.pause();
            }
            audioPlayer.currentTime = 0;
            audioPlayer.src = sound.src;
            document.body.style.backgroundImage = `url("${sound.bgImage}")`;
            audioPlayer.play().catch((error) => {
                console.error("Playback failed:", error);
            });
            // Обновляем классы
            button.classList.add("active");
            button.classList.remove("paused");
            currentButton = button;
        });
    });
    function initializeApp() {
        const initialSound = sounds[0];
        if (initialSound) {
            document.body.style.backgroundImage = `url("${initialSound.bgImage}")`;
            audioPlayer.src = initialSound.src;
        }
        const forestButton = document.querySelector('[data-sound="forest"]');
        if (forestButton) {
            forestButton.classList.add("active");
            currentButton = forestButton;
        }
        else {
            console.warn('Default button [data-sound="forest"] not found');
        }
    }
    initializeApp();
    audioPlayer.addEventListener("ended", () => {
        if (currentButton && !currentButton.classList.contains("paused")) {
            audioPlayer.currentTime = 0;
            audioPlayer.play().catch((error) => {
                console.error("Restart playback failed:", error);
            });
        }
    });
});
