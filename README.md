# Bishop Tattoo Studio

The Bishop Tattoo Studio website includes a tattoo gallery, studio information, and a booking inquiry form with WhatsApp and Instagram options.

## Download the project on a Mac

1. Open the [GitHub repository](https://github.com/owaizsaeed/bishop-tattoo-studio) and select the `main` branch.
2. Click **Code**, then **Download ZIP**. You can also use the [direct ZIP download](https://github.com/owaizsaeed/bishop-tattoo-studio/archive/refs/heads/main.zip).
3. Open **Downloads** in Finder and double-click the ZIP to extract it. The extracted folder is usually named `bishop-tattoo-studio-main`.
4. Install the LTS version of [Node.js](https://nodejs.org/en/download) for your Mac. The installer includes npm.

## Run the site

Open **Terminal** and run these commands:

```sh
cd ~/Downloads/bishop-tattoo-studio-main
npm ci
npm run dev
```

If the extracted folder is elsewhere, type `cd ` with a trailing space, drag the folder from Finder into Terminal, and press Return. Run the npm commands from that folder.

Open the **Local** URL printed in Terminal, usually [localhost:5173](http://localhost:5173/). The booking form is at `/book/`, and Our Story is at `/about/`. Press **Control-C** in Terminal to stop the server.

## Preview a production build

From the project folder, run:

```sh
npm run build
npm run preview
```

Open the preview URL printed in Terminal, usually [localhost:4173](http://localhost:4173/). The production files are in `dist/`.
