const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

file.onchange = () => { // makes the function run whenever you upload a file
    if (!file.files.length) return; // only run if a file was selected
    audio.src = URL.createObjectURL(file.files[0]); // turn your audio into usable data for your script
};

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let data; // frequency data
audio.onplay = () => { // upon playing the song
    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio 
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 128; // scary fast fourier transform, the math that lets this happen

        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

        iterate();
    }
    audioCtx.resume();
};

/*----------------------------------------------------------------------------------

                                GAME MECHANICS

----------------------------------------------------------------------------------*/
const audio_vis = document.querySelector(".audio_vis");
/*----------------------------------------------------------------------------------
                                    Objects
----------------------------------------------------------------------------------*/
/*
const controller = {
    "ArrowUP" : {pressed: false, func: increase_vol()},
    "ArrowDown" : {pressed: false, func: lower_vol()},
    "ArrowLeft" : {pressed: false, func: move_left()},
    "ArrowRight" : {pressed: false, func: move_right()},
    "Space" : {pressed: false, func: flap()},
    "KeyF" : {pressed: false, func: switch_orientation()},
}

function increase_vol() {audioCtx.increase_vol(); console.log("up logged")}
function lower_vol() {audioCtx.lower_vol(); console.log("down logged")}


document.onkeyup = function (event) {
    controller[event.key].pressed = false
}

document.onkeydown = function (event) {
    controller[event.key].pressed = true

    for (action of Object.values(controller)){
        if (action.pressed) action.func;
    }
}
*/

function iterate() { // define a function called 'draw'
    analyzer.getByteFrequencyData(data);

    // ctx.clearRect(0, 0, canvas.width, canvas.height); // clear any other rectangles

    const barWidth = audio_vis.clientWidth / data.length; // define a bar width

    let temp = "polygon( round 1px, "

    for (let i = 0; i < data.length; i++) { // loop through all frequencies in our data
        let height = (data[i]/255) * audio_vis.clientHeight * 0.1;
        let perc_height = height/audio_vis.clientHeight;

        temp += barWidth*i + "px " + height + "px, "
        

        // ctx.fillRect(
        //     i * barWidth,
        //     canvas.height - height,
        //     barWidth -1,
        //     height
        
        // ); // create one bar!
    }
    temp += "100% 100%, 0% 100%, 0% 0%)"
    console.log(temp)
    audio_vis.style.clipPath = temp;
    requestAnimationFrame(iterate);
}