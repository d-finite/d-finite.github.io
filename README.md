# d-finite.github.io

Personal academic homepage built with static HTML and CSS for GitHub Pages.

Organization logos use the [Naive AI brand lockup](https://naive.ai/assets/brand/naive-lockup.svg)
and the [Wuji Technology logo from the supplied reference homepage](https://knightnemo.github.io/assets/img/wuji.svg).

Research links use local brand SVGs and `github-stars.js`. A Code link with
`data-github-repo="owner/repository"` loads its star count from GitHub's public API.
Counts are cached for 15 minutes and refreshed while the page is visible. If a
request fails, the last cached count stays visible; without a cache, the link
remains `Code`. No API token or build step is needed.

OpenWAM's authors, links, and overview figure come from its [official project page](https://openwam-official.github.io/).
Its hover figure, `images/works/openwam/infra.png`, is rendered from the supplied `infra.pdf`.
GroundingPI's authors, links, and architecture figure come from its [official project page](https://groundingpi.github.io/).
Its teaser is rendered from `figures/teaser.pdf` in the [arXiv v1 source](https://arxiv.org/src/2609.39601v1), matching Figure 1 on the paper's first page.
Its author-role symbols are mapped to this homepage's legend († corresponding author, ‡ project lead).
The arXiv mark comes from [Simple Icons](https://github.com/simple-icons/simple-icons/blob/develop/icons/arxiv.svg),
the GitHub mark from [GitHub Octicons](https://github.com/primer/octicons/blob/main/icons/mark-github-16.svg),
and the Hugging Face logo from its [brand assets](https://huggingface.co/brand).
The Project Page globe uses the original color asset from
[Microsoft Fluent UI System Icons](https://github.com/microsoft/fluentui-system-icons/blob/main/assets/Globe/SVG/ic_fluent_globe_24_color.svg)
under the [MIT license](assets/files/icon/fluent-LICENSE.txt).

Paper figures, the portrait and the PKU seal are served as WebP copies sized for the page
(paper figures 720 px wide, portrait 480 px); the original PNG/JPG files are kept as sources.
`images/social-card.png` is the 1200 × 630 link-preview image, rendered from an HTML layout
of the header (name, keyword cloud, portrait) with headless Chrome. `404.html` reuses the
favicon's world-and-orbit motif and uses absolute URLs, since GitHub Pages serves it for any
missing path.

`play.js` adds the optional layer on top of the static page: a night side behind the switch
under the index (day is the default; the choice is kept in `localStorage`), the keyword cloud
as a map (each word's `data-kw-key` matches the `data-kw` lists on the works and internships,
so adding a paper means adding its keys), and the amber agent that drifts on the portrait's
orbit and turns towards the pointer.
