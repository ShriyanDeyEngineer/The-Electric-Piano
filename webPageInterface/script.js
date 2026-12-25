const C3 = new Audio('./noteSounds/C3.mp3');
const Db3 = new Audio('./noteSounds/Db3.mp3');
const D3 = new Audio('./noteSounds/D3.mp3');
const Eb3 = new Audio('./noteSounds/Eb3.mp3');
const E3 = new Audio('./noteSounds/E3.mp3');
const F3 = new Audio('./noteSounds/F3.mp3');
const Gb3 = new Audio('./noteSounds/Gb3.mp3');
const G3 = new Audio('./noteSounds/G3.mp3');
const Ab3 = new Audio('./noteSounds/Ab3.mp3');
const A3 = new Audio('./noteSounds/A3.mp3');
const Bb3 = new Audio('./noteSounds/Bb3.mp3');
const B3 = new Audio('./noteSounds/B3.mp3');
const C4 = new Audio('./noteSounds/C4.mp3');

window.addEventListener("keydown", (event) => {
  console.log("You pressed: " + event.key);
  
  switch (event.key)
  {
    case 'c':
      C3.currentTime = 0;
      C3.play(); 
      new Audio('./noteSounds/C3.mp3').play();
      selectedIndicator(event);
      break;
    case 'd':
      D3.currentTime = 0;
      D3.play(); 
      selectedIndicator(event);
      break;
    case 'e':
      E3.currentTime = 0;
      E3.play(); 
      selectedIndicator(event);
      break;
    case 'f':
      F3.currentTime = 0;
      F3.play(); 
      selectedIndicator(event);
      break;
    case 'g':
      synth.triggerAttackRelease("G4", "8n");
      //G3.currentTime = 0;
      //G3.play(); 
      selectedIndicator(event);
      break;
    case 'a':
      A3.currentTime = 0;
      A3.play(); 
      selectedIndicator(event);
      break;
    case 'b':
      B3.currentTime = 0;
      B3.play(); 
      selectedIndicator(event);
      break;
  }
});

function selectedIndicator(selectedCalculatorButton)
{   
  if(selectedCalculatorButton.type == 'keydown') //case where the key corresponding to the button on the screen is clicked
  {
    document.querySelectorAll("button").forEach(button => {
        if(button.id == selectedCalculatorButton.key && button.className === "white-key"){button.style.backgroundColor = "rgb(209, 21, 21)";}
        else{button.style.backgroundColor = "#eceff3";}
    });
  }
}






document.querySelector("#c").addEventListener("click", (event) => {
  console.log("You clicked: " + event.target.innerText);
  C3.currentTime = 0;
  C3.play();
});