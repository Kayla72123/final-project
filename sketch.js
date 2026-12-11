let myVideo;
let otherVideo;
let theRoom;
let p5l;

let constraints = { audio: true, video: true };

let myX = 100;
let myY = 100;

let otherX = 400;
let otherY = 200;

let videoW = 240;
let videoH = 180;

let decorations = [];
let dragging = null;

let offsetX;
let offsetY;

let book;
let stickerFiles = [
  "img1.png",
  "img2.png",
  "img3.png",
  "img4.png",
  "img5.png",
  "img6.png",
  "img7.png",
  "img8.png",
  "img9.png",
  "img10.png",
  "img11.png",
  "img12.png",
  "img13.png",
  "img14.png",
  "img15.png",
  "img16.png",
  "img17.png",
  "img18.png",
  "img19.png",
  "img20.png",
  "img21.png",
  "img22.png",
  "img23.png",
  "img24.png",
  "img25.png",
  "img26.png",
  "img27.png",
  "img28.png",
  "img29.png",
  "img30.jpeg"
];

let stickerImages = [];

let popSound;
let music;


connect.addEventListener('click', function (e) {
  connectionStuff(roomName.value);
  connect.disabled = true;
});

document.getElementById("addText").addEventListener("click", function () {

  let words = document.getElementById("textInput").value;

  if (words !== "") {

    let newText = {
      id: crypto.randomUUID(),
      type: "text",
      content: words,
      x: 300,
      y: 300
    };

    decorations.push(newText);

    sendData({
      action: "sticker",
      sticker: newText
    });

    document.getElementById("textInput").value = "";
  }
});

saveBook.addEventListener('click', function () {
  saveCanvas("our-scrapbook", "png");
});



function preload() {
  book = loadImage("images/book.png");
  popSound = loadSound("sounds/pop.mp3");
  music = loadSound("sounds/music.mp3");

  for (let i = 0; i < stickerFiles.length; i++) {
    stickerImages[i] = loadImage("images/" + stickerFiles[i]);
  }
}

function setup() {
  let cnv = createCanvas(1050, 700);
  cnv.parent(videoStuff);
  popSound.setVolume(0.3);
  music.setVolume(0.1);

  for (let i = 0; i < stickerFiles.length; i++) {
    let sticker = createImg(
      "images/" + stickerFiles[i],
      stickerFiles[i]
    );

    sticker.parent("stickers");

    sticker.mousePressed(function () {
      userStartAudio();
      popSound.play();

      let newSticker = {
        id: crypto.randomUUID(),
        type: i,
        x: 300,
        y: 300
      };

      decorations.push(newSticker);

      sendData({
        action: "sticker",
        sticker: newSticker
      });
    });
  }
}

function connectionStuff(roomName) {
  myVideo = createCapture(constraints,
    function (stream) {
      p5l = new p5LiveMedia(
        this, "CAPTURE", stream, roomName
      );

      p5l.on('stream', gotStream);
      p5l.on('data', gotData);
    }
  );

  myVideo.elt.muted = true;
  myVideo.hide();
}

function draw() {
  clear();
  image(book, 0, 0, width, height);

  if (myVideo != null) {
    drawPhoto(myVideo, myX, myY);
  }

  if (otherVideo != null) {
    drawPhoto(otherVideo, otherX, otherY);
  }

  for (let d of decorations) {

    if (d.type === "text") {
      push();

      noStroke();
      fill("#b94e7b");
      textFont("Pacifico");
      textSize(28);
      textAlign(LEFT, TOP);
      text(d.content, d.x, d.y);

      pop();
    }

    else {
      image(stickerImages[d.type], d.x, d.y, 100, 100);
    }
  }
}

function drawPhoto(video, x, y) {
  noStroke();

  // White polaroid frame
  fill(255);
  rect(x - 10, y - 10, videoW + 20, videoH + 45);

  // Live video
  image(video, x, y, videoW, videoH);

  // Handwritten date
  push();
  fill("#b94e7b");
  textFont("Pacifico");
  textSize(16);
  textAlign(CENTER, CENTER);

  let today = new Date().toLocaleDateString();
  text(today, x + videoW / 2, y + videoH + 17);

  pop();
}

function gotStream(stream, id) {
  otherVideo = stream;
  otherVideo.hide();

  sendData({
    action: "myVideo",
    x: myX,
    y: myY
  });
}

function mousePressed() {
  // Check decorations first
  for (let i = decorations.length - 1; i >= 0; i--) {
    let d = decorations[i];

    let w = 100;
    let h = 100;

    if (d.type === "text") {
      textFont("Pacifico");
      textSize(28);
      w = textWidth(d.content);
      h = 45;
    }

    if (inside(d.x, d.y, w, h)) {
      dragging = d;
      offsetX = mouseX - d.x;
      offsetY = mouseY - d.y;
      return;
    }
  }

  // Check my video
  if (myVideo && inside(myX, myY, videoW, videoH)) {
    dragging = "myVideo";
    offsetX = mouseX - myX;
    offsetY = mouseY - myY;
  }

  // Check other video
  else if (otherVideo && inside(otherX, otherY, videoW, videoH)) {
    dragging = "otherVideo";
    offsetX = mouseX - otherX;
    offsetY = mouseY - otherY;
  }
}

function mouseDragged() {
  if (dragging === "myVideo") {
    myX = mouseX - offsetX;
    myY = mouseY - offsetY;

    sendData({
      action: "myVideo",
      x: myX,
      y: myY
    });
  }

  else if (dragging === "otherVideo") {
    otherX = mouseX - offsetX;
    otherY = mouseY - offsetY;

    sendData({
      action: "otherVideo",
      x: otherX,
      y: otherY
    });
  }

  else if (dragging != null) {
    dragging.x = mouseX - offsetX;
    dragging.y = mouseY - offsetY;

    sendData({
      action: "sticker",
      sticker: dragging
    });
  }
}

function mouseReleased() {
  dragging = null;
}

function inside(x, y, w, h) {
  return mouseX > x &&
    mouseX < x + w &&
    mouseY > y &&
    mouseY < y + h;
}

function sendData(data) {
  if (p5l != null) {
    p5l.send(JSON.stringify(data));
  }
}

function gotData(data, id) {
  let received = JSON.parse(data);

  if (received.action === "sticker") {
    let found = false;

    for (let d of decorations) {
      if (d.id === received.sticker.id) {
        d.x = received.sticker.x;
        d.y = received.sticker.y;
        found = true;
      }
    }

    if (found === false) {
      decorations.push(received.sticker);
    }
  }

  if (received.action === "myVideo") {
    otherX = received.x;
    otherY = received.y;
  }

  if (received.action === "otherVideo") {
    myX = received.x;
    myY = received.y;
  }
}

document.querySelectorAll("button").forEach(function (button) {

  button.addEventListener("click", function () {
    userStartAudio();
    popSound.play();
  });

});

musicButton.addEventListener('click', function () {
  userStartAudio().then(function () {
    if (music.isPlaying()) {
      music.pause();
      musicButton.innerHTML = "Music ♫";
    }
    else {
      music.loop();
      musicButton.innerHTML = "Pause Music ♫";
    }
  });
});