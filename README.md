# A Magical Christmas for NISA

Open [index.html](index.html) directly in a browser. Select **Begin our story**, then **Open my gift**. After the greeting, choose **A Letter for You** or **Flowers for You**. Use **Back to gifts** to try the other surprise. **Explore our world** leads to the Christmas village and original flower garden. The sample letter and six reasons are original preview writing. Anyone with the frontend files can read them. Keep personal content on the server.

After you open the letter and tap the bouquet, select **One Last Surprise ❤️** from either gift or the gift menu. Growing flowers in the garden also counts. The ending continues until you choose **Replay Our Story**. Use the upper-right button to turn motion off or on. The default follows the device’s reduced-motion setting. The village supports swiping, arrow buttons and the left and right keys.

## Preview on an iPhone

Connect the phone and Windows computer to the same trusted Wi-Fi. Double-click **Preview on iPhone.cmd** in this folder. Enter the full address it prints in Safari, including the path after the port. Keep the window open while testing and close it to stop sharing. Each run creates a new local address. Anyone on the network with the link can see the preview.

This launcher uses Node.js and serves only the frontend and sample story. It does not start Express or access private data. Guest Wi-Fi networks that isolate devices can prevent the phone from reaching the computer.

## Connecting the frontend

At the time of implementation, the backend route files and content file were empty. The interface below is a proposed contract for [js/api.js](js/api.js). No backend code was changed. Serve the frontend on the same origin as Express and add `?connected` to the URL when testing on localhost. Non-loopback HTTP(S) hosts always use the connected flow.

| Request | Expected response |
| --- | --- |
| `GET /api/content` | A JSON object with a `reasons` array of six nonempty strings and a `letter` string. Newlines in the letter body are preserved. The page adds the greeting “My dearest NISA,”. |

The frontend requests the story directly. The server remains responsible for controlling access to private content. Keep the backend directory outside the static web root. The frontend uses same-origin cookies and does not persist credentials or letters to browser storage. The illustrated scenes and their public captions ship in the frontend.

## Assets

The site uses local fonts and artwork. Font licenses are in [assets/fonts](assets/fonts). [Illustration notes](ARTWORK.md) record the three background prompts. The heart, ribbon, foliage, sleigh and flowers use SVG. The [sticker illustrations](js/components/stickers.js) and [sticker styles](css/keepsakes.css) supply the bear and bunny poses, blooms, envelope and tap reactions. The sky, snow, fireflies, falling petals and the final particle heart use Canvas. No build step or external service is needed for the preview.
