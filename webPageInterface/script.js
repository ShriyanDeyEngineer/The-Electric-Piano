// initialize the electric keyboard variables
const sustainButton = document.getElementById("s");
const toggleSample1Button = document.getElementById("sample1Toggle");
const toggleSample2Button = document.getElementById("sample2Toggle");
let sustainMode = false;

// contains the sound samples' data
const soundSamples = {
  "piano": "./sounds/piano.json",
  "barkFartTheory": "./sounds/barkFartTheory.json"
};
let selectedSound = "piano";
let sample1Toggled = true;
toggleSample1Button.style.backgroundColor = "rgb(25, 139, 46)";
let sample2Toggled = false;
let selectedSoundData = null;

// create and load the sampler with the default sound - piano
let sampler = null;
async function loadSampler(){
  if(sampler){ sampler.dispose(); }

  selectedSoundData = await fetch(soundSamples[selectedSound]);
  if(!selectedSoundData.ok) throw new Error(`Failed to load ${soundSamples[selectedSound]}`);
  else{ 
    selectedSoundData = await selectedSoundData.json(); 

    return new Promise((resolve, reject) => {
      const s = new Tone.Sampler({
        urls: selectedSoundData["URLs"],
        release: 1,
        baseUrl: selectedSoundData["baseURL"],
        onload: () => resolve(s),
        onerror: reject,
        }).toDestination();
      });
  }
}
loadSampler().then(s => { sampler = s; });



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


/* ----------------------------------- BUTTON TO NOTE SOUND FUNCTIONALITY ----------------------------------- */
// Listens for button inputs and plays the corresponding piano note sound as long as that button is held down
window.addEventListener("keydown", async (event) => {
  if(event.repeat){ return; } // prevent held keys from repeatedly triggering a note
  const button = event.key.toLowerCase();
  let currNote;
  try{ currNote = keyToNote[button].note; }
  catch{}
  
  if(!currNote){ return; } // ensure valid keys are pressed before triggering a piano note
                   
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
  let currNote;
  try{ currNote = keyToNote[button].note; }
  catch{}
  if(!currNote){ return; } // ensure valid key inputs
                      
  if(!sustainMode)
  {sampler.triggerRelease(currNote); } // release and stop playing the corresponding note/frequency

  document.getElementById(button).classList.remove("activated"); 

  console.log(event.key + " released: " + keyToNote[button].note);
});

// for if the keys are clicked with a mouse instead of using keyboard inputs
document.querySelectorAll(".white-key, .black-key").forEach((button) => { // press
  button.addEventListener("mousedown", async () => {
    const keyID = button.id;
    let currNote;
    try{ currNote = keyToNote[keyID].note; }
    catch{}
                   
    await Tone.start();

    // play the corresponding note/frequency
    if(!sustainMode)
    { sampler.triggerAttack(currNote); }
    else{ sampler.triggerAttackRelease(currNote, 4); }

    document.getElementById(keyID).classList.add("activated"); 

    console.log("Clicked: " + keyToNote[button].note);
  });
});

document.querySelectorAll(".white-key, .black-key").forEach((button) => { // release
  button.addEventListener("mouseup", async (event) => {
    const keyID = button.id;
    let currNote;
    try{ currNote = keyToNote[keyID].note; }
    catch{}
                   
    await Tone.start();

    if(!sustainMode)
    {sampler.triggerRelease(currNote); } // release and stop playing the corresponding note/frequency

    document.getElementById(keyID).classList.remove("activated"); 

    console.log(event.key + "Clicked: " + keyToNote[button].note);
  });
});


/* ----------------------------------- SUSTAIN FUNCTIONALITY ----------------------------------- */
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


/* ----------------------------------- SAMPLER SOUND TOGGLE FUNCTIONALITY ----------------------------------- */
window.addEventListener("keydown", e => {
  if(e.key == "1" && !sample1Toggled)
  {
    selectedSound = "piano";
    loadSampler().then(s => { sampler = s; });

    sample1Toggled = true;
    sample2Toggled = false;
    toggleSample1Button.style.backgroundColor = "rgb(25, 139, 46)";
    toggleSample2Button.style.backgroundColor = "#aeb7c2";
  }
  else if(e.key == "2" && !sample2Toggled)
  {
    selectedSound = "barkFartTheory";
    loadSampler().then(s => { sampler = s; });

    sample1Toggled = false;
    sample2Toggled = true;
    toggleSample2Button.style.backgroundColor = "rgb(25, 139, 46)";
    toggleSample1Button.style.backgroundColor = "#aeb7c2";
  }
});
toggleSample1Button.addEventListener("click", () => {
  if(!sample1Toggled)
  {
    selectedSound = "piano";
    loadSampler().then(s => { sampler = s; });
    sample1Toggled = true;
    sample2Toggled = false;
    toggleSample1Button.style.backgroundColor = "rgb(25, 139, 46)";
    toggleSample2Button.style.backgroundColor = "#aeb7c2";
  }
});
toggleSample2Button.addEventListener("click", () => {
  if(!sample2Toggled)
  {
    selectedSound = "barkFartTheory"
    loadSampler().then(s => { sampler = s; });
    sample1Toggled = false;
    sample2Toggled = true;
    toggleSample2Button.style.backgroundColor = "rgb(25, 139, 46)";
    toggleSample1Button.style.backgroundColor = "#aeb7c2";
  }
});
