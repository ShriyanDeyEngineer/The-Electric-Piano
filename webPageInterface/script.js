const errorSFX = new Audio('./noteSounds/oops.mp3');

window.addEventListener("keydown", (event) => {
  console.log("You pressed: " + event.key);
  errorSFX.currentTime = 0;
  errorSFX.play();
});

document.querySelector("#button-test").addEventListener("click", (event) => {
  console.log("You clicked: " + event.target.innerText);
  errorSFX.currentTime = 0;
  errorSFX.play();
});