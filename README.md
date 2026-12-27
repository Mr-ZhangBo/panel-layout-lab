# Panel Layout Lab

A browser-based contact sheet calculator for portrait series and carousel proofs. Open `index.html` in a modern browser. It works offline. No dependencies, accounts, photos or API access are required.

## Using the calculator

1. Choose three rows of 3 + 2 + 2, a large cover with two rows of three, or a 2 × 2 proof.
2. Set the size of the entire sheet in pixels. The margin surrounds the sheet. Gutters separate adjacent frames.
3. Select a frame number in the table to inspect the position and size of a centred 9∶16 image. The dashed fit guides are optional.
4. Save a transparent SVG outline or a CSV of both outer bounds and inner fits. The preview's fill colours, frame numbers and paper illustrations are deliberately omitted from the guides.

For a 1080 × 1920 three-row sheet with 36 px margins and 18 px gutters, the top row starts at (36, 36), (378, 36) and (720, 36). Each frame is 324 × 604. Lower rows begin at Y = 658 and 1280. Their frames are 495 px wide.

Rectangles start at a top-left pixel. Right and bottom edges are exclusive. Cumulative integer rounding avoids a stray final pixel. A one-pixel track can only approximate a 9∶16 fit. Dimensions describe intended guides, not detected subjects. The calculator does not crop or process media.

## Development

Run `node test.cjs` with Node.js 20 or newer. The tests cover three layouts, 12,600 canvas and spacing combinations, invalid values, and both export formats.

Deploy only `index.html`, `styles.css`, `layout.js` and `app.js`. No environment configuration or build tools are needed. The only external destinations are two contextual links to the author's CreateForge AI tools. Following them is optional. There are no tracking scripts, remote fonts or third-party imports.

Developed with AI assistance.
