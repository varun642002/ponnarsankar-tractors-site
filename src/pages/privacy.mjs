import { business } from '../data.mjs';
import { esc, pageHead, shell } from '../layout.mjs';
import { localBusiness, breadcrumbSchema } from '../components.mjs';

/* --------------------------------------------------------------- privacy */

/* Meta asks for this page's address before the PST Post Scheduler app can go
 * live. Keep it true: if the enquiry form, the tap counts in functions/api or
 * the app start to keep anything new, this page and its date change too. */
const sections = [
  ['When you contact us', [
    'Our enquiry form asks for your name, phone number, branch, machine and message. The form does not send these to our website. It opens WhatsApp with your message written out, and we receive it only if you press send there. WhatsApp handles the message under its own privacy policy.',
    'When you call, message or visit us, we use the details you give us to answer you, quote, sell, deliver and service machines and parts, and keep the records the law requires.',
  ]],
  ['When you use the website', [
    'We count taps on the Call, WhatsApp and enquiry buttons as daily totals. We record which button and which page, not who tapped it or anything typed.',
    'We do not use advertising trackers on the website.',
    'Cloudflare hosts the website and processes technical details such as your IP address to deliver pages and keep the site secure.',
    'Videos are played from YouTube. When you play one, YouTube (Google) may collect information under its own privacy policy.',
  ]],
  ['PST Post Scheduler app', [
    'Only our business uses this app. It publishes photos, videos and captions to our own Facebook Page and Instagram account.',
    'It stores our Page access token, the captions and media links of our posts, their planned times and their status. This is kept on Google Cloud.',
    'It shows the follower, like and comment totals for our own accounts, and saves the follower totals each day.',
    'It does not collect or store information about people who follow, like, comment on or message our accounts. The public cannot log in to it.',
  ]],
  ['Sharing', [
    'We do not sell personal information. We share it only when needed to serve you, such as with a manufacturer for a warranty, or when the law requires it.',
  ]],
  ['How long we keep it', [
    'We keep your details for as long as we need them to serve you or as the law requires.',
  ]],
  ['See, correct or delete your information', [
    'Call or WhatsApp us on +91 90423 50451 or +91 94434 24552, Monday to Saturday, 9:00 AM to 7:00 PM. Tell us your name, your phone number and what you want us to do.',
    'We will delete your information unless the law requires us to keep it.',
  ]],
  ['Changes', [
    'If this policy changes, we will update this page and the date at the top.',
  ]],
];

export function privacyPage() {
  const body = `${pageHead(0, {
    title: 'Privacy policy',
    lede: 'What we collect, why, and how to have it deleted. Last updated 2 January 2027.',
    crumbs: [{ label: 'Home', href: 'index.html' }, { label: 'Privacy policy' }],
    cls: 'a-head',
  })}

<div class="home">
<section class="h-band">
  <div class="wrap privacy">
    <p>This policy is from ${esc(business.name)}, Paramathi Velur, Namakkal, Tamil Nadu 638182. It covers this website and the PST Post Scheduler app, which we use to post to our own Facebook Page and Instagram account.</p>
    ${sections.map(([title, paras]) => `<h2>${esc(title)}</h2>
    ${paras.map((t) => `<p>${esc(t)}</p>`).join('\n    ')}`).join('\n    ')}
  </div>
</section>
</div>`;

  return shell({
    current: 'privacy',
    title: 'Privacy Policy | Ponnar Sankar Tractor Spares',
    description:
      'What Ponnar Sankar Tractor Spares collects when you call, send a WhatsApp enquiry or use this website, how it is used, and how to ask us to delete it.',
    jsonLd: [localBusiness, breadcrumbSchema([{ label: 'Home', href: 'index.html' }, { label: 'Privacy policy' }])],
    body,
  });
}
