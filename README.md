# Vivek Patel · Portfolio

![Desktop preview of the portfolio](preview.jpg)

A static portfolio covering IT operations, cybersecurity, analytics and troubleshooting. The home page links to working examples, diagnostic notes and regression tests.

## Why this design

My GitHub profile had a strong F1 project, but the support and security work was harder to inspect. This site puts each project behind a specific question. The filter lets someone move directly to an area of interest. Each case includes a limitation or a failure I can reproduce.

The green surface is an original mathematical illustration drawn locally. It is decorative and represents no measured data. No external fonts, credentials, third-party scripts, cookies or tracking are required.

## Run locally

Open index.html directly or start a local web server from this folder.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ and use the Work navigation link.

## Acceptance checks

- At 320, 390, 768, 820, 1080 and 1440 pixels the document width matched the viewport in Chromium.
- All work shows five entries. Security shows one, Operations shows two and Analytics shows two. Returning to All work restores five.
- The storage demo reports Review at 14.999 and Within policy at 15. Negative values and 101 are rejected.
- The project links and text remain available without JavaScript. Filters and the live calculator use JavaScript.
- Physical devices and assistive technology still merit hands-on testing.

## Hosting

[Visit the portfolio](https://vivekp088.github.io/) · GitHub Pages serves the root of main. F1 Race Intelligence runs from its own project repository.

[GitHub profile](https://github.com/Vivekp088)
