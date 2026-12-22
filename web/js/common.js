import { renderChrome, fmt, COL, svg, text, scale, hBars, clear, hover } from './kit.js';

export const REPO = 'https://github.com/sanh2o/ellora-kailasa-quarry-audit';
export const loadData = async () => (await fetch('data/study.json')).json();

export function chrome(active) {
  renderChrome({
    brandMain: 'Ellora Kailasa', brandSub: '· Quarry Audit', repo: REPO, active,
    tabs: [['index', 'index.html', 'Findings'], ['calc', 'calculator.html', 'Calculator'], ['methods', 'methods.html', 'Methods &amp; sources']],
    footerHtml: `Part of <a href="https://sanh2o.github.io/">sanh2o / ANS</a>. Version 2, corrected. Every number comes from <a href="${REPO}/blob/main/web/js/model.js">one model file</a>. Code MIT, text and data CC BY 4.0. 3D scan by GSXNet, CC BY 4.0.`,
  });
}
export { fmt, COL, svg, text, scale, hBars, clear, hover };
