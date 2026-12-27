// initialize the electric keyboard variables
const sustainButton = document.getElementById("s");
const upOctaveButton = document.getElementById(".");
const downOctaveButton = document.getElementById(",");
const upVolumeButton = document.getElementById("=");
const downVolumeButton = document.getElementById("-");
const toggleSample1Button = document.getElementById("sample1Toggle");
const toggleSample2Button = document.getElementById("sample2Toggle");
let currOctave = 4;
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
let loadToken = 0;
async function loadSampler(){
  const token = ++loadToken;

  selectedSoundData = await fetch(soundSamples[selectedSound]);
  if(!selectedSoundData.ok) throw new Error(`Failed to load ${soundSamples[selectedSound]}`);
  else
  { 
    selectedSoundData = await selectedSoundData.json(); 

    const newSampler = await new Promise((resolve, reject) => {
      const s = new Tone.Sampler({
        urls: selectedSoundData["URLs"],
        release: 1,
        baseUrl: selectedSoundData["baseURL"],
        onload: () => resolve(s),
        onerror: reject,
        }).toDestination();
    });

    if(token !== loadToken) // a newer toggle superseded this load
    {
      newSampler.dispose(); 
      return;
    }

    const oldSampler = sampler;
    sampler = newSampler;
    if(oldSampler){ oldSampler.releaseAll(); oldSampler.dispose(); }
  }
}
loadSampler().catch(error => console.error("Sampler load failed: ", error));



// create the keyboard to piano key/note map
let keyToNote = 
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

    console.log("Clicked: " + keyToNote[keyID].note);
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

    console.log("Unclicked: " + keyToNote[keyID].note);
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
    loadSampler().catch(error => console.error("Sampler load failed: ", error));

    sample1Toggled = true;
    sample2Toggled = false;
    toggleSample1Button.style.backgroundColor = "rgb(25, 139, 46)";
    toggleSample2Button.style.backgroundColor = "#aeb7c2";
  }
  else if(e.key == "2" && !sample2Toggled)
  {
    selectedSound = "barkFartTheory";
    loadSampler().catch(error => console.error("Sampler load failed: ", error));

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
    loadSampler().catch(error => console.error("Sampler load failed: ", error));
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
    loadSampler().catch(error => console.error("Sampler load failed: ", error));
    sample1Toggled = false;
    sample2Toggled = true;
    toggleSample2Button.style.backgroundColor = "rgb(25, 139, 46)";
    toggleSample1Button.style.backgroundColor = "#aeb7c2";
  }
});


/* ----------------------------------- OCTAVE SWITCHING & VOLUME CONTROL FUNCTIONALITY ----------------------------------- */
window.addEventListener("keydown", event => { // press
    if(event.repeat){ return; }

    if(event.key === "." || event.key === ","){ changeOctave(event.key); }
    else if(event.key === "=" || event.key === "-"){ changeVolume(event.key); }
});
window.addEventListener("keyup", event => { // release
    switch(event.key) 
    {
      case ".": // octave up
        upOctaveButton.style.backgroundColor = "#aeb7c2";
        break;
      case ",": // octave down
        downOctaveButton.style.backgroundColor = "#aeb7c2";
        break;
      case "=": // increment volume
        upVolumeButton.style.backgroundColor = "#aeb7c2";
        break;
      case "-": // decrement volume
        downVolumeButton.style.backgroundColor = "#aeb7c2";
        break;
    }
});

document.querySelectorAll(".octave-volume-control").forEach((button) => { // press
  button.addEventListener("mousedown", (event) => { // click
    const keyID = event.target.id;
    switch(keyID)
    {
      case ".":
        changeOctave(keyID);
        break;
      case ",":
        changeOctave(keyID);
        break;
      case "=":
        changeVolume(keyID);
        break;
      case "-":
        changeVolume(keyID);
        break;
    } 
  });
});
document.querySelectorAll(".octave-volume-control").forEach((button) => { // release
  button.addEventListener("mouseup", () => { // unclick
    button.style.backgroundColor = "#aeb7c2";
  });
});

// Changes the keyToNote map to emulate an octave shift
function changeOctave(buttonKeyOrID)
{
  switch (buttonKeyOrID) 
  {
    case ".": // octave up
      if(currOctave < 8)
      { 
        ++currOctave; 
        upOctaveButton.style.backgroundColor = "rgb(25, 139, 46)";
      }
      break;
    case ",": // octave down
      if(currOctave > 0)
      { 
        --currOctave; 
        downOctaveButton.style.backgroundColor = "rgb(25, 139, 46)";
      }
      break;
  }

  if(currOctave >= 0 && currOctave <= 8)
  {
    keyToNote = 
    {
      "c": { note: "C" + String(currOctave)},
      "d": { note: "D" + String(currOctave)},
      "e": { note: "E" + String(currOctave)},
      "f": { note: "F" + String(currOctave)},
      "g": { note: "G" + String(currOctave)},
      "a": { note: "A" + String(currOctave)},
      "b": { note: "B" + String(currOctave)},

      "t": { note: "C#" + String(currOctave)},
      "y": { note: "Eb" + String(currOctave)},
      "u": { note: "F#" + String(currOctave)},
      "i": { note: "Ab" + String(currOctave)},
      "o": { note: "Bb" + String(currOctave)},
    };
  }
}

function changeVolume(buttonKeyOrID)
{
  /* -------- TODO -------- */
  switch(buttonKeyOrID) 
  {
    case "=": // increment volume
      /* -------- TODO -------- */
        
      upVolumeButton.style.backgroundColor = "rgb(25, 139, 46)";
      break;
    case "-": // decrement volume
      /* -------- TODO -------- */
        
      downVolumeButton.style.backgroundColor = "rgb(25, 139, 46)";
      break;
  }
  return;
}
