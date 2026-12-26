// initialize sound generation object
let ready = false;
const sustainButton = document.getElementById("s");
let sustainMode = false;
const sampler = new Tone.Sampler({
	urls: {
		"A3": "A3.mp3",
    "Ab1": "Ab1.mp3",
    "Ab2": "Ab2.mp3",
    "Ab3": "Ab3.mp3",
    "Ab4": "Ab4.mp3",
    "Ab5": "Ab5.mp3",
    "Ab7": "Ab7.mp3",
    "B0": "B0.mp3",
    "B1": "B1.mp3",
    "B2": "B2.mp3",
    "B3": "B3.mp3",
    "Bb3": "Bb3.mp3",
    "C2": "C2.mp3",
    "C3": "C3.mp3",
    "C5": "C5.mp3",
    "C6": "C6.mp3",
    "C7": "C7.mp3",
    "C8": "C8.mp3",
    "D3": "D3.mp3",
    "D4": "D4.mp3",
    "D5": "D5.mp3",
    "Db1": "Db1.mp3",
    "Db3": "Db3.mp3",
    "E3": "E3.mp3",
    "Eb2": "Eb2.mp3",
    "Eb3": "Eb3.mp3",
    "Eb4": "Eb4.mp3",
    "Eb7": "Eb7.mp3",
    "F1": "F1.mp3",
    "F3": "F3.mp3",
    "F6": "F6.mp3",
    "F7": "F7.mp3",
    "G2": "G2.mp3",
    "G3": "G3.mp3",
    "Gb3": "Gb3.mp3",
    "Gb5": "Gb5.mp3",
	},
	release: 1,
	baseUrl: "./noteSounds/",
  onload: () => {
    ready = true;
    console.log("sampler loaded");
  },
  onerror: (err) => console.error("sampler failed:", err),
}).toDestination();

// create the keyboard to piano key/note map
const keyToNote = 
{
  "c": { note: "C4" },
  "d": { note: "D4" },
  "e": { note: "E4" },
  "f": { note: "F4" },
  "g": { note: "G4" },
  "a": { note: "A4" },
  "b": { note: "B4" },

  "t": { note: "C#4" },
  "y": { note: "Eb4" },
  "u": { note: "F#4" },
  "i": { note: "Ab4" },
  "o": { note: "Bb4" },
};

// Listens for button inputs and plays the corresponding piano note sound as long as that button is held down
window.addEventListener("keydown", async (event) => {
  if(event.repeat){ return; } // prevent held keys from repeatedly triggering a note
  const button = event.key.toLowerCase();
  const currNote = keyToNote[button].note;
  if(!currNote || !ready){ return; } // ensure valid keys are pressed before triggering a piano note
                   
  await Tone.start();

  // play the corresponding note/frequency
  if(!sustainMode)
  { sampler.triggerAttack(currNote); }
  else{ sampler.triggerAttackRelease(currNote, 4); }

  document.getElementById(button).classList.add("activated"); 

  console.log(event.key + " pressed: " + keyToNote[button].note);
});

// Listens for button inputs and releases/stops playing the corresponding piano note for a valid button that has been released
window.addEventListener("keyup", (event) => {
  const button = event.key.toLowerCase();
  const currNote = keyToNote[button].note;
  if(!currNote || !ready){ return; } // ensure valid key inputs
                      
  if(!sustainMode)
  {sampler.triggerRelease(currNote); } // release and stop playing the corresponding note/frequency

  document.getElementById(button).classList.remove("activated"); 

  console.log(event.key + " released: " + keyToNote[button].note);
});

// Sustain button (toggles a mode that lets notes fade gradually after they are pressed even without holding)
window.addEventListener("keydown", e => {
  if(e.key == "s" && !sustainMode)
  { 
    sustainMode = true;
    sustainButton.style.backgroundColor = "rgb(25, 139, 46)";
  }
  else if(e.key == "s" && sustainMode)
  { 
    sustainMode = false; 
    sustainButton.style.backgroundColor = "#aeb7c2";
  }
});
sustainButton.addEventListener("click", () => {
  if(!sustainMode)
  { 
    sustainMode = true; 
    sustainButton.style.backgroundColor = "rgb(25, 139, 46)";
  }
  else
  { 
    sustainMode = false; 
    sustainButton.style.backgroundColor = "#aeb7c2";
  }
});
