# omerbaddour.github.io

My personal website: a painted 3D room you can walk around. Knock on the door at https://omerbaddour.github.io

## How it is built

Plain JavaScript and [three.js](https://threejs.org/), with no build step. GitHub Pages serves this repository as it is.

- `index.html`: the front page
- `room/`: the room, its contents and its sounds
- `images/`: the tab icon and the picture shown when the link is shared

To run it locally, serve this folder and open http://127.0.0.1:8765:

```
python3 -m http.server 8765
```

## Credits

- Paintings: Claude Monet, public domain
- Recorded sounds: [Kenney](https://kenney.nl/) (CC0) and "Book paper pages assorted" from pdsounds.org (public domain)
- Math in the essays: [KaTeX](https://katex.org/)
- Donut photo: [Elisa Kerschbaumer](https://unsplash.com/photos/930meLGrSEg) on Unsplash
- Cross-serial dependencies diagram: [Christian Nassif-Haynes](https://commons.wikimedia.org/w/index.php?curid=28274222), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- Figures in the music essay: [Musical Composition with Stochastic Context-Free Grammars](https://hal.inria.fr/hal-01257155/document), Salim Perchy and Gerardo Sarria
