import './style.css';

import { TID } from '@atproto/common-web';

const form = document.querySelector('form')!;
const output = document.querySelector('output')!;
const timestampInput =
    document.querySelector('input[name="timestamp"]') as HTMLInputElement;
const secondsInput =
    document.querySelector('input[name="timestamp-secs"]') as HTMLInputElement;
const microsInputs =
    document.querySelector('input[name="timestamp-micros"]') as HTMLInputElement;
const clockIdInput =
    document.querySelector('input[name="clock-id"]') as HTMLInputElement;
const randomizeClockIdBtn =
    document.querySelector('#randomize-clock-id') as HTMLButtonElement;
const copyBtn = document.querySelector('#copy') as HTMLButtonElement;
const copiedMsg = document.querySelector('#copied-msg') as HTMLSpanElement;

// Generate a `tid` on form submission.
form.addEventListener('submit', (evt) => {
  evt.preventDefault();

  const data = new FormData(evt.target as HTMLFormElement);
  const timestamp = data.get('timestamp')! as string;
  const seconds = parseInt(data.get('timestamp-secs') as string);
  const micros = parseInt(data.get('timestamp-micros') as string);
  const clockId = parseInt(data.get('clock-id') as string);

  const datetime = new Date(`${timestamp}Z`); // Treat as UTC time.
  datetime.setSeconds(seconds);
  datetime.setMilliseconds(0); // Just to be safe, since we add it below.
  const time = (datetime.getTime() * 1_000) + micros;

  output.value = TID.fromTime(time, clockId).toString();
});

// Set the form to the current time.
const nowBtn = document.querySelector('#now');
nowBtn.addEventListener('click', () => void setTo(new Date()));

// Assign the inputs with the specified time.
function setTo(date: Date): void {
  // `datetime-local` inputs cannot express sub-minute values, so we must
  // extract this and display it separately.
  const seconds = date.getSeconds();
  date.setSeconds(0); // Clear
  const millis = date.getMilliseconds();
  date.setMilliseconds(0); // Clear

  timestampInput.value = date.toISOString().slice(0, -1); // Drop trailing 'Z'.
  secondsInput.valueAsNumber = seconds;

  // JS dates only have millisecond precision.
  microsInputs.valueAsNumber = millis * 1_000;
}

setTo(new Date()); // Default to current date on page load.

// Copy the `tid`.
copyBtn.addEventListener('click', async () => {
  // Copy the text.
  await navigator.clipboard.writeText(output.textContent);

  // Flash a "Copied!" message.
  copiedMsg.style.display = '';
  await new Promise<void>((resolve) => {
    setTimeout(() => void resolve(), 3_000);
  });
  copiedMsg.style.display = 'none';
});

const MAX_CLOCK_ID = 1024;
function randomizeClockId(): void {
  clockIdInput.valueAsNumber = Math.floor(Math.random() * MAX_CLOCK_ID);
}

// Pick a random clock ID on page load.
randomizeClockId();

randomizeClockIdBtn.addEventListener('click', () => void randomizeClockId());
