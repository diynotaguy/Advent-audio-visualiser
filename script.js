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

                                    Objects

----------------------------------------------------------------------------------*/
const auvs = { //audio visualisers
    "bottom" : {node: document.querySelector("#bottom_auv"), reversed: false, flipped: false},
    "top" : {node: document.querySelector("#top_auv"), reversed: false, flipped: true},
}
    
let player = {
    pos: {x: 0, y: 0},
    colliding: {}
}
for (auv_key of Object.keys(auvs)) {
    player.colliding[auv_key] = false
}

// const controller = {
//     "ArrowUP" : {pressed: false, func: increase_vol()},
//     "ArrowDown" : {pressed: false, func: lower_vol()},
//     "ArrowLeft" : {pressed: false, func: move_left()},
//     "ArrowRight" : {pressed: false, func: move_right()},
//     "Space" : {pressed: false, func: flap()},
//     "KeyF" : {pressed: false, func: switch_orientation()},
// }

const max_audio_height = 0.8; // as a proportion of the screen

for (let auv of Object.values(auvs)) {
    auv.node.style.height = max_audio_height * 100 + "%";
    if (auv.flipped) {
        auv.node.style.top = "0%";
    } 
}

/*----------------------------------------------------------------------------------
                                    Functions
----------------------------------------------------------------------------------*/
function get_auv_coords(auv) {
    const barWidth = auv.node.clientWidth / data.length;
    if (n === console.fftSize) console.log("Bar width: "+ barWidth);
    let width = 0;
    let height = 0;
    let c = {
        x : [],
        y : []
    }

    if (n < 10) {
    console.log("IMPORTANT: max_audio_height: " + max_audio_height)
    console.log("IMPORTANT: 1 - max_audio_height: " + (1-max_audio_height))
    }

    for (let i = 0; i < data.length; i++) { // loop through all frequencies in our data
        height = auv.node.clientHeight - (data[i]/255) * auv.node.clientHeight;
        width = i * barWidth;

        if (auv.reversed) width = (data.length - i) * barWidth;
        if (auv.flipped) height = auv.node.clientHeight - height;

        c.x.push(Math.round(width));
        c.y.push(Math.round(height));
    }
    return c;
}

function apply_auv_coords(auv, c) {
    let clip_path = "polygon( round " + 10 + "px, ";

    for (let i = 0; i < data.length; i++) {
            clip_path += c.x[i] + "px " + c.y[i] + "px, "
        }

    if (auv.flipped) {
        if (auv.reversed) {
            clip_path += "0% " + c.y[c.y.length -1] + "px, 0% 0%, 100% 0%, 100% " + c.y[0] + "px)";
        }
        else {
            clip_path += "100% " + c.y[c.y.length -1] + "px, 100% 0%, 0% 0%, 0% " + c.y[0] + "px)";
        }
    }
    else {
        if (auv.reversed) {
            clip_path += "0% " + c.y[c.y.length -1] + "px, 0% 100%, 100% 100%, 100% " + c.y[0] + "px)";
        }
        else {
            clip_path += "100% " + c.y[c.y.length -1] + "px, 100% 100%, 0% 100%, 0% " + c.y[0] + "px)";
        }
    }
    if (n < 10) {
        console.log(clip_path);
    }
    auv.node.style.clipPath = clip_path;
}

/*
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

let n = 0;

function iterate() {

    if (Math.log2(n) % 1 == 0 && n >= 32) {
        analyzer.fftSize = n;
        console.log(n);
    }

    analyzer.getByteFrequencyData(data);

    if (n < 10) console.log(data);

    console.log()
    for (let auv of Object.values(auvs)) {
        const c = get_auv_coords(auv);
        if (n < 10) console.log(n + "): \nc.x: " + c.x + "\nx.y: " + c.y);
        apply_auv_coords(auv, c);
    }
    
    n += 1
    // bottom_clip_path += "100% " + height + "px , 0% 100%, 0% " + initial_height + "px)";
    // auvs.bottom.style.clipPath = bottom_clip_path;
    // top_clip_path += "0% " + top_height + "px , 0% 0%, 100%% " + auvs.top.clientHeight * max_audio_height - initial_height + "px)";
    // auvs.top.style.clipPath = top_clip_path;
    requestAnimationFrame(iterate);
}