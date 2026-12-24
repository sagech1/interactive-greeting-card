# Interactive greeting card

This project was originally designed as an interactive greeting card to send to loved ones, in which they enter their name to reveal a blooming ASCII bouquet with a message below. The version posted is my modified, recruitment-themed, edition in which recruiters enter my name to reveal the bouquet and message.

**[Live Demo](https://sagech1.github.io/interactive-greeting-card/)**

## Features

- Name verification (case-insensitive)
- Conversion of images into ASCII art (flower images in this case).
- Usage of quadratic Bézier curves to draw stems.
- Automatic resizing and recentering when window size changes.
- Staggered growth animation for stems followed by flowers fading into the screen once their respective stems have finished growing.
- Swaying motion of bouquet and message fade-in once growth animation is complete.

## Implementation

### Image-to-ASCII Conversion

The program takes an image and draws it onto a canvas. It is then converted into a 2D array of coloured ASCII characters by analyzing the RGBA values of each pixel. The RGB values determine the colour and brightness (i.e., which character represents the pixel) of each character, while the alpha value determines the transparency. Pixels with an alpha value less than 128 are represented by a space.

### Stem Generation

The program implements a function that takes as input the bouquet, the x and y coordiantes of the start, control, and end positions, and the growth progress (used in growth animation). The function uses the start, control, and end positions to parametrize a quadratic Bézier curve, and uses derivatives to approximate the angle of the tangent to determine which character (/, \, |, or -) to use to represent the stem at the given position.

### Responsive Sizing and Positioning

The program passes the full bouquet through a function that determines the minimum and maximum x and y coordinates of the non-empty characters. The bouquet is then passed through a function that croppes it to these bounds, and then a final function calculates horizontal and vertical scaling factors and scales the bouquet using the smaller of the two to preserve the aspect ratio. This final resizing function is called whenever the browser window is resized.

### Growth Animation

The program calls a function called animateGrowth() which tracks the elapsed time of the animation, and repeatedly reschedules its own execution via requestAnimationFrame(). This ensures that the bouquet is updated before each new animation frame is displayed.

The overall growth progress is calculated by taking the quotient of the elapsed time and animation duration. Then each stem has its own progress value which is calulated using the minimum of the quotient of the growth progress and an individual growth theshold, and 1, resulting in different stems completing their growth at different times, while ensuring that each stem's individual growth progress is less than or equal to 1. The parametrization of the quadratic Bézier curve in the stem generation function allows the stems to grow incrementally by multiplying the total number of steps by the growth progress of the stem.

The flowers fade in after the stems complete their growth by subtracting the growth threshold from the overall growth progress then dividing by a specific value that determines the duration of the fade, in the calculation of the flower's opacity. The calculation takes the maximum value of the new progress value and 0, to ensure a lower bound of 0, and then takes the minimum of said value and 1 to ensure an upper bound of 1. Then once the individual stem progress reaches 1, the flower is placed at the top of its stem using the placeFlower() function, taking the opacity of the flower at its current time as an input. Finally, the displayAscii() function assigns each character its calculated opacity at the given time, allowing for the fade-in effect.

### Swaying Motion and Message Display

The swaying motion is implemented using the CSS animation @keyframes to rotate the bouquet back and forth between 3 and -3 degrees. Additionally, setting the transform-origin to bottom center ensures that the rotation is about the bottom of the stems, creating a more natural motion. The message fade-in is implemented using a CSS transition, gradually increasing the opacity from 0 to 1. Finally, the message fade-in and the swaying are both triggered once the growth animation is complete.

## Artwork Sources

Original flower sources and licensing can be found in [SOURCES.md](SOURCES.md)
