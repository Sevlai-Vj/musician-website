# Nona Kast, Five Hours Awake

A website for a musician who does not exist. Five songs on one cassette: turn it, press play, scroll to open it and follow the tape down the page.

Built with Next.js, React and Three.js. The cassette is drawn in code, there is no 3D model file.

## Start

```
npm install
npm run dev
```

Then open http://localhost:3000.

`npm run lint`, `npm run typecheck` and `npm test` check the code.

## Where things are

- `components/Cassette.tsx` and `lib/shapes.ts`: the cassette and its parts
- `components/PageTape.tsx`: the tape that runs down the page. It follows the `.knot` elements in each section, and their places are in `app/globals.css`
- `components/usePlayer.ts`: play, pause, change song, volume
- `lib/songs.ts` and `lib/nona.ts`: colours and all texts

## Cloudflare Pages

1. In Cloudflare, open Workers & Pages, create a Pages project and connect this repository.
2. Build command: `npx next build`
3. Output folder: `out`
4. Set the environment variable `NODE_VERSION` to `24`.

There is no server part, `out` holds plain files.

## Credits

Nona Kast, her life, her concerts and her address are invented. The photos were made with AI.

The music was written in code. The recorded instruments come from VCSL and VSCO-2-CE, both free under CC0.

## License

MIT, see [LICENSE](LICENSE).
