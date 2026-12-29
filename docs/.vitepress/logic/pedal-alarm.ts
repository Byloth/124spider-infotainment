/**
 * The part of the timer that has to reach someone who is not looking: a tone and, on phones that allow it, a
 * vibration.
 *
 * Browsers let a page make sound only after the reader has touched it, so the audio has to be opened from the
 * click that starts the timer. A page nobody has touched since it loaded stays silent, and `prepareAlarm` cannot
 * change that: this is why the page tells readers to set another alarm as well.
 */

let audio: AudioContext | undefined;

export const prepareAlarm = (): void =>
{
    audio ??= new AudioContext();
    void audio.resume();
};

const beep = (context: AudioContext, at: number): void =>
{
    const tone = context.createOscillator();
    const volume = context.createGain();

    tone.frequency.value = 880;
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(0.5, at + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.35);

    tone.connect(volume).connect(context.destination);
    tone.start(at);
    tone.stop(at + 0.4);
};

export const soundAlarm = (): void =>
{
    if (audio?.state === "running")
    {
        for (let i = 0; i < 3; i += 1) { beep(audio, audio.currentTime + (i * 0.5)); }
    }

    navigator.vibrate?.([400, 150, 400, 150, 400]);
};
