// Handle opening of page
let pageOpened = false;

function openPage() {

    // Name verification 
    let name = document.getElementById("nameInput").value.trim().toLowerCase();
    if (name === "sage") {
        document.getElementById("openingScreen").style.display = "none";
        document.getElementById("showFlowersHere").style.display = "block";

        // Once page opens
        pageOpened = true;

        document.body.style.backgroundColor = "black";

        if (imagesLoaded === 6) {
            assembleBouquet();
        }
    }
    else {
        alert("Not quite... try out 'Sage'")
    }
}

// Bouquet animation

// Access HTML canvas and create image objects
const drawing = document.getElementById("flowerDrawing");
const drawingTools = drawing.getContext("2d");

const flowerImg1 = new Image();
const flowerImg2 = new Image();
const flowerImg3 = new Image();
const flowerImg4 = new Image();
const flowerImg5 = new Image();
const flowerImg6 = new Image();

// Converting image of flower into a 2D array of coloured ASCII characters
function convertToAscii(img, flowerWidth, flowerHeight) {
    // Resize image and extract RGBA data for pixels
    drawing.width = flowerWidth;
    drawing.height = flowerHeight;

    drawingTools.drawImage(img, 0, 0, flowerWidth, flowerHeight);

    const imageData = drawingTools.getImageData(0, 0, flowerWidth, flowerHeight);
    const pixels = imageData.data;

    const asciiFlowers = [];
    const characters = ".:-=+*#%@";

    for (let y = 0; y < imageData.height; y++) {

        const row = [];

        for (let x = 0; x < imageData.width; x++) {

            // Converting pixels into coloured ascii characters
            const index = 4 * (y * imageData.width + x);
            const red = pixels[index];
            const green = pixels[index + 1];
            const blue = pixels[index + 2];
            const alpha = pixels[index + 3];
            const brightness = (red + green + blue) / 3;
            const characterIndex = Math.floor((brightness / 255) * (characters.length - 1));
            const character = alpha < 128 ? " " : characters[characterIndex]; // Remove transparent pixels i.e. background
            const color = `rgb(${red}, ${green}, ${blue})`;

            row.push({ character: character, color: color });
        }
        asciiFlowers.push(row);
    }

    return asciiFlowers;
}

// Convert and display the flower on webpage
function displayAscii(asciiFlowers) {

    // Generating HTML to display the ASCII flower
    const asciiOutput = document.getElementById("asciiOutput");
    let htmlOutput = "";
    for (const row of asciiFlowers) {
        for (const pixel of row) {
            if (pixel.character === " ") {
                htmlOutput += " ";
            }
            else {
                htmlOutput += `<span style= "color: ${pixel.color}; opacity: ${pixel.opacity ?? 1}">${pixel.character}</span>`;
            }
        }
        htmlOutput += "\n";
    }
    asciiOutput.innerHTML = htmlOutput;
}

// Create empty grid for bouquet
function createBouquetGrid(width, height) {
    const bouquet = [];

    for (let y = 0; y < height; y++) {
        const row = [];

        for (let x = 0; x < width; x++) {
            row.push({ character: " ", color: "black" });
        }

        bouquet.push(row);
    }

    return bouquet;
}

// Place a flower at specified postition in bouquet (start positions determine top left corner of flower)
function placeFlower(bouquet, flower, startX, startY, opacity = 1) {
    for (let y = 0; y < flower.length; y++) {
        for (let x = 0; x < flower[y].length; x++) {
            if (flower[y][x].character != " ") {
                bouquet[startY + y][startX + x] = { character: flower[y][x].character, color: flower[y][x].color, opacity: opacity };
            }
        }
    }
}

// Draw curved stem using a quadratic Bezier curve
function drawStem(bouquet, startX, startY, controlX, controlY, endX, endY, growthProgress = 1) {

    // Ensure all stems start at (120,165) base of bouquet rather than end there 
    if (endX === 120 && endY === 165) {
        [startX, endX] = [endX, startX];
        [startY, endY] = [endY, startY];
    }

    const steps = 2 * Math.max(bouquet.length, bouquet[0].length);
    let previousX = startX;
    let previousY = startY;

    for (let i = 0; i <= Math.floor(steps * growthProgress); i++) {

        const t = i / steps;
        const x = Math.round((1 - t) ** 2 * startX + 2 * (1 - t) * t * controlX + t ** 2 * endX);
        const y = Math.round((1 - t) ** 2 * startY + 2 * (1 - t) * t * controlY + t ** 2 * endY);

        // Determine the tilt of the stem using derivatives to determine direction of tangent
        const derivX = 2 * (1 - t) * (controlX - startX) + 2 * t * (endX - controlX);
        const derivY = 2 * (1 - t) * (controlY - startY) + 2 * t * (endY - controlY);

        // Determine if a character should be displayed i.e. if we've entered a new character cell
        const changeX = x - previousX;
        const changeY = y - previousY;
        let stemCharacter = "|";
        if (Math.abs(derivY) < 0.5 * Math.abs(derivX)) { // Tangent primarily horizontal
            stemCharacter = "-";
        }
        else if (Math.abs(derivX) < 0.5 * Math.abs(derivY)) { // Tangent primarily vertical
            stemCharacter = "|";
        }
        else if (derivX * derivY > 0) { // Diagonal tangent with same signs
            stemCharacter = "\\";
        }
        else if (derivX * derivY < 0) { // Diagonal tangent with different signs
            stemCharacter = "/";
        }

        if (changeX !== 0 || changeY !== 0 || i == 0) {
            bouquet[y][x] = { character: stemCharacter, color: "#6b9e58" };
        }

        previousX = x;
        previousY = y;

    }
}

// Returns the boundaries in which the bouquet lies
function findBouquetBounds(bouquet) {

    let minX = bouquet[0].length;
    let maxX = -1;
    let minY = bouquet.length;
    let maxY = -1;

    // Find the smallest rectangle that the bouquet lies within
    for (let y = 0; y < bouquet.length; y++) {
        for (let x = 0; x < bouquet[y].length; x++) {
            if (bouquet[y][x].character !== " ") {
                minX = Math.min(minX, x);
                maxX = Math.max(maxX, x);
                minY = Math.min(minY, y);
                maxY = Math.max(maxY, y);
            }
        }
    }

    return { minX, maxX, minY, maxY };
}

// Returns new 2D array cropped to the input boundaries 
function trimBouquet(bouquet, bounds) {
    const trimmedBouquet = [];

    for (let y = bounds.minY; y <= bounds.maxY; y++) {
        const row = bouquet[y].slice(bounds.minX, bounds.maxX + 1);
        trimmedBouquet.push(row);
    }

    return trimmedBouquet;
}

// Determine availiable screen space for display
function resizeBouquet() {
    const asciiOutput = document.getElementById("asciiOutput");

    // Leave room for swaying animation
    const availableWidth = window.innerWidth * 0.85;
    const availableHeight = window.innerHeight * 0.80;

    asciiOutput.style.fontSize = "10px";
    asciiOutput.style.lineHeight = "6px";

    asciiOutput.style.width = "max-content";

    const bouquetWidth = asciiOutput.scrollWidth;
    const bouquetHeight = asciiOutput.scrollHeight;

    asciiOutput.style.width = "";

    // Scale the bouquet
    const widthScale = availableWidth / bouquetWidth;
    const heightScale = availableHeight / bouquetHeight;
    const scale = Math.min(widthScale, heightScale);

    // Preserve aspect ratio
    asciiOutput.style.fontSize = `${10 * scale}px`;
    asciiOutput.style.lineHeight = `${6 * scale}px`;
}

// Call on functions to display the bouquet
function assembleBouquet() {
    const flower1 = convertToAscii(flowerImg1, 42, 42);
    const flower2 = convertToAscii(flowerImg2, 48, 48);
    const flower3 = convertToAscii(flowerImg3, 55, 55);
    const flower4 = convertToAscii(flowerImg4, 24, 20);
    const flower5 = convertToAscii(flowerImg5, 19, 19);
    const flower6 = convertToAscii(flowerImg6, 35, 35);
    const smallFlower6 = convertToAscii(flowerImg6, 23, 23);
    const smallFlower1 = convertToAscii(flowerImg1, 25, 25);
    const smallFlower5 = convertToAscii(flowerImg5, 28, 28);

    // Generates the bouquet at the specified stage of growth
    function buildBouquet(growthProgress = 1) {

        const bouquet = createBouquetGrid(260, 180);

        // Chose different growth progress values for each flower so stems grow at different speeds
        const flower1Progress = Math.min(growthProgress / 0.7, 1);
        const flower2Progress = Math.min(growthProgress / 1.0, 1);
        const flower3Progress = Math.min(growthProgress / 1.2, 1);
        const flower4Progress = Math.min(growthProgress / 0.5, 1);
        const flower5Progress = Math.min(growthProgress / 0.3, 1);
        const flower6Progress = Math.min(growthProgress / 0.8, 1);
        const smallFlower1Progress = Math.min(growthProgress / 0.4, 1);
        const smallFlower5Progress = Math.min(growthProgress / 0.2, 1);
        const smallFlower6Progress = Math.min(growthProgress / 0.6, 1);

        // Calculate flower opacity increase once stem is fully grown
        const flower1Opacity = Math.min(Math.max((growthProgress - 0.7) / 0.2, 0), 1);
        const flower2Opacity = Math.min(Math.max((growthProgress - 1.0) / 0.2, 0), 1);
        const flower3Opacity = Math.min(Math.max((growthProgress - 1.2) / 0.2, 0), 1);
        const flower4Opacity = Math.min(Math.max((growthProgress - 0.5) / 0.2, 0), 1);
        const flower5Opacity = Math.min(Math.max((growthProgress - 0.3) / 0.2, 0), 1);
        const flower6Opacity = Math.min(Math.max((growthProgress - 0.8) / 0.2, 0), 1);
        const smallFlower1Opacity = Math.min(Math.max((growthProgress - 0.4) / 0.2, 0), 1);
        const smallFlower5Opacity = Math.min(Math.max((growthProgress - 0.2) / 0.2, 0), 1);
        const smallFlower6Opacity = Math.min(Math.max((growthProgress - 0.6) / 0.2, 0), 1);


        drawStem(bouquet, 117, 45, 109, 110, 120, 165, flower1Progress);
        drawStem(bouquet, 190, 58, 144, 72, 120, 165, flower2Progress);
        drawStem(bouquet, 120, 165, 105, 0, 51, 39, flower3Progress);
        drawStem(bouquet, 41, 105, 65, 145, 120, 165, flower4Progress);
        drawStem(bouquet, 149, 62, 145, 110, 120, 165, flower5Progress);
        drawStem(bouquet, 216, 99, 205, 145, 120, 165, flower6Progress);
        drawStem(bouquet, 167, 101, 151, 143, 120, 165, smallFlower1Progress);
        drawStem(bouquet, 99, 88, 98, 130, 120, 165, smallFlower5Progress);
        drawStem(bouquet, 76, 52, 75, 119, 120, 165, smallFlower6Progress);


        // Display each flower only once it's stem has grown
        if (flower1Progress >= 1) {
            placeFlower(bouquet, flower1, 96, 21, flower1Opacity);
        }
        if (flower2Progress >= 1) {
            placeFlower(bouquet, flower2, 177, 27, flower2Opacity);
        }
        if (flower3Progress >= 1) {
            placeFlower(bouquet, flower3, 3, 39, flower3Opacity);
        }
        if (flower4Progress >= 1) {
            placeFlower(bouquet, flower4, 29, 95, flower4Opacity);
        }
        if (flower5Progress >= 1) {
            placeFlower(bouquet, flower5, 140, 52, flower5Opacity);
        }
        if (flower6Progress >= 1) {
            placeFlower(bouquet, flower6, 199, 81, flower6Opacity);
        }
        if (smallFlower1Progress >= 1) {
            placeFlower(bouquet, smallFlower1, 155, 88, smallFlower1Opacity);
        }
        if (smallFlower5Progress >= 1) {
            placeFlower(bouquet, smallFlower5, 85, 74, smallFlower5Opacity);
        }
        if (smallFlower6Progress >= 1) {
            placeFlower(bouquet, smallFlower6, 65, 40, smallFlower6Opacity);
        }

        return bouquet;
    }

    const fullBouquet = buildBouquet(1.4);
    const bounds = findBouquetBounds(fullBouquet);

    // Displays the bouquet at the specified stage of growth
    function displayFrame(growthProgress) {
        const bouquet = buildBouquet(growthProgress);
        const trimmedBouquet = trimBouquet(bouquet, bounds);
        displayAscii(trimmedBouquet);
    }

    // Set duration of growth animation on miliseconds
    const animationDuration = 4000;
    let startTime = null;

    // Calulates and displays current stage of growth
    function animateGrowth(currentTime) {

        if (startTime === null) {
            startTime = currentTime;
        }

        const elapsedTime = currentTime - startTime;
        const growthProgress = Math.min(elapsedTime / animationDuration, 1.4);

        displayFrame(growthProgress);

        if (growthProgress < 1.4) {
            requestAnimationFrame(animateGrowth);
        }
        else {
            // Have flowers sway and message apprear once bouquet is done growing
            document.getElementById("asciiOutput").classList.add("swaying");
            document.getElementById("flowerMessage").style.opacity = "1";
        }
    }

    displayFrame(0);
    resizeBouquet();
    requestAnimationFrame(animateGrowth);
}

let imagesLoaded = 0;

// Only display bouquet once all images processed
function imageLoaded() {
    imagesLoaded++;

    if (imagesLoaded === 6 && pageOpened) {
        assembleBouquet();
    }
}

flowerImg1.onload = imageLoaded;
flowerImg2.onload = imageLoaded;
flowerImg3.onload = imageLoaded;
flowerImg4.onload = imageLoaded;
flowerImg5.onload = imageLoaded;
flowerImg6.onload = imageLoaded;

flowerImg1.src = "flower1.png";
flowerImg2.src = "flower2.png";
flowerImg3.src = "flower3.png";
flowerImg4.src = "flower4.png";
flowerImg5.src = "flower5.png";
flowerImg6.src = "flower6.png";

// Resize bouquet whenever window size changes and on bouquet screen
function handleResize() {
    if (pageOpened && imagesLoaded === 6) {
        resizeBouquet();
    }
}
window.addEventListener("resize", handleResize);

