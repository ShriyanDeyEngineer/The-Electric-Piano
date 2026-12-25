// initialize sound generation object
console.log("Hello World!");
const synth = new Tone.PolySynth(Tone.Synth).toDestination();

// create the keyboard to piano key/note map
const keyToNote = 
{
  "c": { note: "C4", pressed: false },
  "d": { note: "D4", pressed: false },
  "e": { note: "E4", pressed: false },
  "f": { note: "F4", pressed: false },
  "g": { note: "G4", pressed: false },
  "a": { note: "A4", pressed: false },
  "b": { note: "B4", pressed: false },

  "t": { note: "C#4", pressed: false },
  "y": { note: "Eb4", pressed: false },
  "u": { note: "F#4", pressed: false },
  "i": { note: "Ab4", pressed: false },
  "o": { note: "Bb4", pressed: false },
};

// Listens for button inputs and plays the corresponding piano note sound as long as that button is held down
window.addEventListener("keydown", async (event) => {
  if(event.repeat){ return; } // prevent held keys from repeatedly triggering a note
  const button = event.key.toLowerCase();
  const currNote = keyToNote[button].note;
  if(!currNote){ return; } // ensure valid keys are pressed before triggering a piano note
                   
  await Tone.start();
  synth.triggerAttack(currNote); // play the corresponding note/frequency
  document.getElementById(button).classList.add("active-key"); 
  keyToNote[button].pressed = true;

  console.log(event.key + " pressed: " + keyToNote[button].note);
});

// Listens for button inputs and releases/stops playing the corresponding piano note for a valid button that has been released
window.addEventListener("keyup", (event) => {
  const button = event.key.toLowerCase();
  const currNote = keyToNote[button].note;
  if(!currNote){ return; } // ensure valid key inputs
                      
  synth.triggerRelease(currNote); // release and stop playing the corresponding note/frequency
  document.getElementById(button).classList.remove("active-key"); 
  keyToNote[button].pressed = false;

  console.log(event.key + " released: " + keyToNote[button].note);
});
