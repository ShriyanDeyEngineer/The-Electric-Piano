// initialize sound generation object
console.log("Hello World!");
const synth = new Tone.PolySynth(Tone.Synth).toDestination();

// create the keyboard to piano key/note map
const keyToNote = 
{
  "c": "C4",
  "d": "D4",
  "e": "E4",
  "f": "F4",
  "g": "G4",
  "a": "A4",
  "b": "B4",

  "t": "C#4",
  "y": "Eb4",
  "u": "F#4",
  "i": "Ab4",
  "o": "Bb4",
};
const heldNotes = [];

// Listens for button inputs and plays the corresponding piano note sound as long as that button is held down
window.addEventListener("keydown", async (event) => {
  if(event.repeat){ return; } // prevent held keys from repeatedly triggering a note
  const button = event.key.toLowerCase();
  const note = keyToNote[button];
  if(!note){ return; } // ensure valid keys are pressed before triggering a piano note
                   
  await Tone.start();
  synth.triggerAttack(note);
  heldNotes.push(note);
  console.log(event.key + ": " + keyToNote[button]);
});

// Listens for button inputs and releases/stops playing the corresponding piano note for a valid button that has been released
window.addEventListener("keyup", (event) => {
  const button = event.key.toLowerCase();
  const note = keyToNote[button];
  if(!note){ return; } // ensure valid key inputs
                      
  synth.triggerRelease(heldNotes);
  console.log(event.key + ": " + keyToNote[button]);
});




























function selectedIndicator(selectedPianoKeyButton)
{   
  if(selectedPianoKeyButton.type == 'keydown') //case where the key corresponding to the button on the screen is clicked or pressed
  {
    document.querySelectorAll("button").forEach(button => {
        if(button.id == selectedPianoKeyButton.key){button.style.backgroundColor = "rgb(209, 21, 21)";}
        else
        {
          if(button.className == "white-key"){ button.style.backgroundColor = "#eceff3"; }
          else if(button.className == "black-key"){ button.style.backgroundColor = "#222425"; }
        }
    });
  }
}