import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

const newerArticleUrls = [
  'https://medium.com/@erdncyz/chatgpt-art%C4%B1k-bilgisayar%C4%B1n%C4%B1-senin-yerine-kullan%C4%B1yor-skydive-m%C4%B1-gemini-agent-m%C4%B1-5d85a469cbcd',
  'https://medium.com/@erdncyz/t%C3%BCbi%CC%87tak-bi%CC%87lgeyi-ekran-kart%C4%B1-olmayan-bilgisayar%C4%B1mda-kurdum-ad%C4%B1m-ad%C4%B1m-rehber-c88adcabd22e',
  'https://medium.com/@erdncyz/ajan-ekrana-bakmay%C4%B1-b%C4%B1raks%C4%B1n-cli-anything-ile-her-yaz%C4%B1l%C4%B1ma-bir-komut-sat%C4%B1r%C4%B1-1dbd5a3e3b4a',
  'https://medium.com/@erdncyz/gpt-6-2-astra-ve-sol-geldi-codexte-ger%C3%A7ekten-fark-var-m%C4%B1-8537903a8837',
  'https://medium.com/@erdncyz/hangi-yapay-zek%C3%A2-modelini-kullanmal%C4%B1y%C4%B1m-bu-soruya-cevap-veren-bir-site-geli%C5%9Ftirdim-7ed0d5367960',
  'https://medium.com/@erdncyz/kodlama-ajan%C4%B1n-frontendi-neden-h%C3%A2l%C3%A2-eski-usul-yaz%C4%B1yor-261c39d2d43f',
];

const earlierArticleUrls = [
  'https://medium.com/@erdncyz/cloudflare-security-audit-skill-kodlama-ajan%C4%B1n%C4%B1-kan%C4%B1t-isteyen-bir-g%C3%BCvenlik-denet%C3%A7isine-%C3%A7evirmek-fa242e9f96e2',
  'https://medium.com/@erdncyz/colibri-ile-kendi-makinenizde-y%C3%BCz-milyarlarca-parametrelik-moe-%C3%A7al%C4%B1%C5%9Ft%C4%B1rmak-d9b5a7f6f25c',
  'https://medium.com/@erdncyz/s%C4%B1f%C4%B1rdan-de%C4%9Fil-mevcut-kod-taban%C4%B1nda-ajanla-performans-iyile%C5%9Ftirmesi-yapt%C4%B1rmak-347411942447',
  'https://medium.com/@erdncyz/vibe-coding-ile-s%C4%B1f%C4%B1rdan-proje-senior-geli%C5%9Ftirici-gibi-kurgulanm%C4%B1%C5%9F-bir-repo-i%CC%87%C3%A7in-ad%C4%B1m-ad%C4%B1m-rehber-67f590089adf',
  'https://medium.com/@erdncyz/paketi-import-etmeden-bile-%C3%A7al%C4%B1%C5%9Fan-zararl%C4%B1-litellm-olay%C4%B1-ve-geli%C5%9Ftirici-makinesindeki-ai-e6d225b782de',
  'https://medium.com/@erdncyz/agent-skills-art%C4%B1k-a%C3%A7%C4%B1k-standart-ekibin-bilgisini-skill-olarak-paketlemek-025097791952',
];

const articleUrls = [...newerArticleUrls, ...earlierArticleUrls];

function blogSection() {
  const start = html.indexOf('id="blog"');
  const end = html.indexOf('id="contact"');
  assert.ok(start > 0 && end > start);
  return html.slice(start, end);
}

test('analytics tag is not requested until acceptance', () => {
  assert.equal(html.includes('<script async src="https://www.googletagmanager.com'), false);
  assert.equal((html.match(/www\.googletagmanager\.com/g) || []).length, 1);
  assert.equal((html.match(/google-analytics\.com/g) || []).length, 0);
  const accept = html.slice(html.indexOf('function acceptCookies'), html.indexOf('function declineCookies'));
  const decline = html.slice(html.indexOf('function declineCookies'), html.indexOf("getElementById('cookie-accept')"));
  assert.match(accept, /loadAnalytics\(\)/);
  assert.equal(decline.includes('loadAnalytics'), false);
  const branch = html.slice(html.indexOf("if (consent === 'true')"), html.indexOf('showCookieBanner();'));
  assert.match(branch, /consent === 'true'[\s\S]*loadAnalytics\(\)/);
  assert.match(branch, /consent === 'false'\) \{\s*hideCookieBanner\(\);\s*\}/);
  assert.equal(branch.includes("consent === 'false'") && branch.split("consent === 'false'")[1].includes('loadAnalytics'), false);
});

test('cookie banner stays in document flow and its actions are buttons', () => {
  assert.match(html, /id="cookieBanner" hidden class="cookie-banner"/);
  assert.equal(html.includes('fixed bottom-0'), false);
  assert.match(html, /id="cookie-accept"[\s\S]*type="button"|type="button" id="cookie-accept"/);
  assert.match(html, /<button type="button" id="cookie-accept"/);
  assert.match(html, /<button type="button" id="cookie-reject"/);
});

test('sections stay visible without JS and hash targets are not hidden', () => {
  assert.match(html, /\.reveal \{\s*opacity: 1;/);
  assert.match(html, /html\.motion-ok \.reveal \{\s*opacity: 0;/);
  assert.match(html, /html\.motion-ok :target \.reveal/);
  assert.match(html, /prefers-reduced-motion: reduce/);
  assert.match(html, /html\.motion-ok \.reveal \{ opacity: 1 !important;/);
  assert.match(html, /revealHashTarget/);
});

test('blog cards keep the earlier Medium articles and prepend posts after 7 Nov 2026', () => {
  const blog = blogSection();
  const hrefs = [...blog.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
  const cards = hrefs.filter(href => href !== 'https://medium.com/@erdncyz');
  assert.deepEqual(cards, articleUrls);
  assert.equal(new Set(cards).size, cards.length);
  assert.equal(blog.includes('fa242e9f96e2'), true);
  assert.equal(blog.includes('d9b5a7f6f25c'), true);
  assert.equal(blog.includes('5d85a469cbcd'), true);
  assert.equal(blog.includes('c88adcabd22e'), true);
  assert.equal(blog.includes('1dbd5a3e3b4a'), true);
  assert.equal(blog.includes('Swift Mimarisi'), false);
  assert.equal(blog.includes('Appium 3.0'), false);
  assert.match(blog, /data-en="Recent articles on AI-assisted development and coding agents\."/);
  assert.match(blog, /data-tr="Yapay zeka destekli geliştirme ve kodlama ajanları üzerine son yazılar\."/);
  assert.match(blog, /data-en="Read article"/);
  assert.match(blog, /data-tr="Yazıyı oku"/);
});

test('low-risk accessibility hooks are present', () => {
  assert.match(html, /<a class="skip-link" href="#main">/);
  assert.match(html, /<main id="main">/);
  assert.match(html, /id="mobile-menu-label"/);
  assert.match(html, /aria-expanded/);
  assert.match(html, /Menüyü kapat/);
  assert.match(html, /Close main menu/);
  for (const label of ['LinkedIn profile', 'GitHub profile', 'Instagram profile', 'Medium profile', 'X profile']) {
    assert.equal(html.split(label).length - 1 >= 2, true, label);
  }
});

test('profile matches the sourced LinkedIn fields and owner employment correction', () => {
  const experience = html.slice(html.indexOf('id="experience"'), html.indexOf('id="education"'));
  const duties = experience.split('id="experience-duties"')[1].split('</ul>')[0];
  assert.equal(duties.split('<li').length - 1, 10);
  assert.equal((experience.match(/<h3[^>]*>Software Test Automation Engineer<\/h3>/g) || []).length, 1);
  assert.equal(html.includes('Mobile Application Developer'), false);
  assert.equal(html.includes('Jun 2025'), false);
  assert.equal(html.includes('Haz 2025'), false);
  assert.equal(html.includes('>Ongoing<'), false);
  assert.equal(html.includes('Devam Ediyor'), false);
  assert.equal(html.includes('currently pursuing'), false);
  assert.equal(html.includes('id="certs"'), false);
  assert.equal(html.includes('Mindset Institute'), false);
  assert.equal(html.includes('Completed Certifications'), false);
  assert.equal(html.includes('w-[90%]'), false);
  assert.match(html, /id="digiturk-tenure"[^>]*data-tr="Tam zamanlı · Mart 2022’den beri"/);
  assert.match(html, /data-en="Full-time · Since March 2022"/);
  assert.match(experience, /Mar 2022 - Present/);
  assert.match(experience, /<\/i> Digiturk</);
  for (const range of ['2018 – Jan 2026', 'Sep 2022 – Sep 2026', '2014 – 2016', 'Jun 2020 – Jun 2022']) {
    assert.equal(html.includes(range), true, range);
  }
  assert.equal(html.includes('graduated'), false);
  assert.equal(html.split('id="education-list"')[1].split('</div>')[0].split('<article').length - 1, 4);
  assert.equal(html.split('id="volunteer-list"')[1].split('</ul>')[0].split('<li').length - 1, 3);
  assert.match(html, /METU Interview Days/);
  assert.match(html, /METU R&D Society/);
  assert.match(html, /METU Robotics Society/);
  assert.match(html, /id="language-en"[^>]*data-en="English — Professional working proficiency"/);
  assert.equal(html.includes('Native'), false);
  const skills = [...html.split('id="skill-list"')[1].split('</ul>')[0].matchAll(/<li\b[^>]*>(.*?)<\/li>/gs)];
  assert.equal(skills.length, 41);
  const rendered = skills.map(item => item[1].replace(/<[^>]+>/g, '').trim());
  assert.equal(rendered[0], 'Karate');
  assert.equal(rendered[6], 'Load Testing');
  assert.equal(rendered[29], 'İnternational Software Testers Qualification Board');
  assert.equal(rendered[40], 'Postman API');
  assert.equal(new Set(rendered).size, 41);
  for (const href of ['#experience', '#education', '#volunteer', '#skills', '#ios-apps', '#projects', '#blog', '#hobbies']) {
    assert.equal(html.includes(`href="${href}"`), true, href);
  }
  assert.match(html, /id="hobbies"/);
  assert.match(html, /data-en="Rowing"/);
  assert.match(html, /data-en="Photography"/);
  assert.match(html, /data-en="3D Printing & Model Painting"/);
  assert.equal(html.includes('href="#certs"'), false);
  assert.match(html, /id="ios-apps"/);
  assert.match(html, /id="blog"/);
  assert.match(readme, /since March 2022/);
  assert.match(readme, /İnternational Software Testers Qualification Board/);
  assert.equal(readme.includes('Mindset Institute'), false);
  assert.equal(readme.includes('4 years 11 months'), false);
});

test('identity links and unrelated claims stay in place', () => {
  assert.match(html, /https:\/\/www\.linkedin\.com\/in\/erdinç-yılmaz-b07582152\//);
  assert.match(html, /https:\/\/github\.com\/AppiumTestDistribution\/appium-device-farm/);
  assert.equal(html.includes('https://github.com/erdncyz/appium-device-farm'), false);
  assert.match(html, /https:\/\/apps\.apple\.com\/tr\/app\/yol-maliyetin\/id6804384620/);
  assert.match(html, /https:\/\/apps\.apple\.com\/ae\/app\/id6763359497/);
  assert.equal(html.includes('rel="canonical"'), false);
  assert.equal(html.includes('netlify.toml'), false);
});

test('live Medium RSS matches the newest blog cards, and older cards stay on the page', async () => {
  const response = await fetch('https://medium.com/feed/@erdncyz', {
    headers: { 'user-agent': 'portfolio-guards' },
  });
  assert.equal(response.ok, true);
  const xml = await response.text();
  const links = [...xml.matchAll(/<link>(.*?)<\/link>/g)]
    .map(match => match[1].split('?')[0])
    .filter(link => link.includes('/@erdncyz/') && !link.endsWith('/@erdncyz'));
  assert.deepEqual(links.slice(0, 10), articleUrls.slice(0, 10));
  const blog = blogSection();
  for (const url of earlierArticleUrls) assert.equal(blog.includes(url), true, url);
});

test('December 2026 additions are present and protected sections stay', () => {
  assert.match(html, /https:\/\/github\.com\/erdncyz\/mercury-ai-bench/);
  assert.match(html, /https:\/\/mercury-ai-bench\.netlify\.app\//);
  assert.match(html, /https:\/\/github\.com\/erdncyz\/lexa-learning/);
  assert.match(html, /https:\/\/github\.com\/erdncyz\/mercury-ai-analysis/);
  assert.match(html, /https:\/\/github\.com\/erdncyz\/cucumber-playwright/);
  assert.match(html, /Mercury Load Test/);
  assert.match(html, /id="oss-contributions"/);
  for (const pull of [
    'https://github.com/appium/appium-ios/pull/275',
    'https://github.com/appium/appium-ios/pull/294',
    'https://github.com/appium/appium-xcuitest-driver/pull/3173',
    'https://github.com/appium/appium-ios/pull/301',
    'https://github.com/appium/appium-xcuitest-driver/pull/3203',
    'https://github.com/appium/appium/pull/23336',
  ]) {
    assert.equal(html.includes(pull), true, pull);
  }
  const openBadges = html.split('id="oss-contributions"')[1].split('</ul>')[0];
  assert.equal((openBadges.match(/data-en="Open"/g) || []).length, 3);
  assert.equal((openBadges.match(/data-en="Merged"/g) || []).length, 3);
  assert.match(html, /iPhone Duo/);
  assert.match(html, /WebRTC\/H\.264/);
  assert.match(html, /releases\/tag\/v0\.15\.0/);
  assert.match(html, /data-en="View All 76\+ Repositories"/);
  assert.match(html, /Aero Guard<\/h3>\s*<span class="text-xs text-gray-400">v1\.9\.1/);
  assert.match(html, /Mamba Snake<\/h3>\s*<span class="text-xs text-gray-400">v1\.4/);
  assert.match(html, /Aura Tuner<\/h3>\s*<span class="text-xs text-gray-400">v1\.6/);
  assert.match(html, /Yol Maliyetin<\/h3>\s*<span class="text-xs text-gray-400">v1\.3/);
  const aero = html.split('>AeroGuard<')[1].slice(0, 400);
  assert.match(aero, /fa-star"><\/i> 2</);
  const ios = html.slice(html.indexOf('id="ios-apps"'), html.indexOf('id="projects"'));
  assert.equal(ios.includes('lexa-learning'), false);
  assert.equal(ios.includes('Lexa Learning'), false);
  assert.match(html, /id="hobbies"/);
  assert.match(html, /id="cookieBanner"/);
  assert.match(html, /id="education-list"/);
  assert.match(html, /id="experience"/);
  assert.match(html, /id="skill-list"/);
  assert.match(html, /id="volunteer-list"/);
  assert.equal(html.includes('aysu-boztepe-portfolio'), false);
});
