/**
 * Print-out generator for Many-to-Many "Learnings from the Field".
 * Produces self-contained, brand-aligned A4-portrait HTML files (one per piece)
 * which are then converted to PDF by Google Chrome (headless) in build.sh.
 *
 * Content sources:
 *  - Case studies      -> Sanity CMS (printouts/case_studies.json, fetched live)
 *  - Reflection stories -> app/(front-end)/journey/reflections/data.js (imported)
 *  - Top tips / insights -> authored below from the live JSX pages
 *
 * Brand tokens are taken verbatim from app/(front-end)/globals.css so the
 * print versions match the live site.
 */
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(process.cwd());
const OUT = join(ROOT, 'printouts', 'html');
mkdirSync(OUT, { recursive: true });

const SITE = 'manytomany.systems';
// Same licence as the site footer (components/Footer.jsx)
const LICENCE = {
  text: 'Dark Matter Labs’ Beyond the Rules Lab · Creative Commons BY-NC 4.0',
  url: 'https://creativecommons.org/licenses/by-nc/4.0/',
};

// ---------------------------------------------------------------------------
// Brand tokens (from globals.css @theme)
// ---------------------------------------------------------------------------
const C = {
  blue: '#005fff', // --color-blue-800
  blueMid: '#2f7cff', // --color-blue-300
  darkBlue: '#054abf', // --color-dark-blue
  orange: '#fa691a', // --color-orange-800
  grey: '#5a5a5a', // --color-grey-600
  yellow: '#FFE091',
  cream: '#FFF4D6',
  mint: '#F3FBFA',
  paleYellow: '#FFFAEC',
};

// ---------------------------------------------------------------------------
// HTML helpers
// ---------------------------------------------------------------------------
const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

// Relative to printouts/html, so the pages work in any copy of the repo.
const publicUrl = (path) => encodeURI('../../public/' + path.replace(/^\//, ''));

// ---------------------------------------------------------------------------
// Portable Text -> HTML (for Sanity case studies)
// ---------------------------------------------------------------------------
// Decorator marks we render. Colour decorators (e.g. "white") are intentionally
// ignored so text stays legible on white paper.
const DECOR = {
  strong: ['<strong>', '</strong>'],
  em: ['<em>', '</em>'],
  underline: ['<u>', '</u>'],
  'strike-through': ['<s>', '</s>'],
};

function spanHtml(span, markDefs) {
  let text = esc(span.text || '');
  if (!text) return '';
  const marks = span.marks || [];
  let openLink = '';
  let closeLink = '';
  let wrappers = [];
  for (const m of marks) {
    if (DECOR[m]) {
      wrappers.push(DECOR[m]);
    } else {
      const def = markDefs.find((d) => d._key === m);
      if (def && def._type === 'link' && def.href) {
        openLink = `<a href="${esc(def.href)}">`;
        closeLink = '</a>';
      }
      // unknown marks (colours etc.) ignored
    }
  }
  let inner = wrappers.map((w) => w[0]).join('') + text + wrappers.map((w) => w[1]).reverse().join('');
  return openLink + inner + closeLink;
}

function blockChildrenHtml(block) {
  const defs = block.markDefs || [];
  return (block.children || []).map((c) => spanHtml(c, defs)).join('');
}

function portableTextToHtml(blocks) {
  if (!Array.isArray(blocks)) return '';
  const out = [];
  let listType = null; // 'ul' | 'ol'
  const closeList = () => {
    if (listType) {
      out.push(`</${listType}>`);
      listType = null;
    }
  };
  for (const block of blocks) {
    if (block._type !== 'block') continue;
    const inner = blockChildrenHtml(block);
    if (block.listItem) {
      const want = block.listItem === 'number' ? 'ol' : 'ul';
      if (listType !== want) {
        closeList();
        out.push(`<${want}>`);
        listType = want;
      }
      out.push(`<li>${inner}</li>`);
      continue;
    }
    closeList();
    const style = block.style || 'normal';
    if (style === 'blockquote') {
      out.push(`<blockquote class="pt-quote">${inner}</blockquote>`);
    } else if (/^h[1-6]$/.test(style)) {
      out.push(`<h3>${inner}</h3>`);
    } else {
      if (inner.trim()) out.push(`<p>${inner}</p>`);
    }
  }
  closeList();
  return out.join('\n');
}

// ---------------------------------------------------------------------------
// Reflection rendering
// ---------------------------------------------------------------------------
function renderParagraph(p) {
  if (typeof p === 'string') return `<p>${esc(p)}</p>`;
  if (p.pullQuote) return `<blockquote class="pull">${esc(p.text)}</blockquote>`;
  if (p.interviewer) return `<p class="interviewer">${esc(p.text)}</p>`;
  if (p.links && p.links.length) {
    let t = esc(p.text);
    for (const l of p.links) {
      t = t.replace(esc(l.text), `<a href="${esc(l.href)}">${esc(l.text)}</a>`);
    }
    return `<p>${t}</p>`;
  }
  return `<p>${esc(p.text || '')}</p>`;
}

function renderReflectionBody(content) {
  const out = [];
  for (const item of content) {
    if (item.type === 'intro') {
      out.push(`<div class="intro">${item.paragraphs.map(renderParagraph).join('\n')}</div>`);
    } else if (item.type === 'qa') {
      out.push('<div class="qa">');
      out.push(`<p class="question">${esc(item.question)}</p>`);
      out.push(item.paragraphs.map(renderParagraph).join('\n'));
      out.push('</div>');
    } else if (item.type === 'image') {
      out.push(
        `<figure class="inline-img"><img src="${publicUrl(item.src)}" alt="${esc(item.alt || '')}" />` +
          (item.credit ? `<figcaption>Photo: ${esc(item.credit)}</figcaption>` : '') +
          `</figure>`,
      );
    }
  }
  return out.join('\n');
}

// ---------------------------------------------------------------------------
// Page template
// ---------------------------------------------------------------------------
function page({ eyebrow, title, subtitle, bandColor = C.yellow, bodyHtml, sourceUrl }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  @page {
    size: A4 portrait;
    margin: 14mm 17mm 12mm 17mm;
  }
  * { box-sizing: border-box; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body {
    font-family: 'Golos Text', system-ui, -apple-system, sans-serif;
    color: ${C.grey};
    font-size: 10.8pt;
    line-height: 1.55;
    margin: 0;
  }
  a { color: ${C.blue}; text-decoration: underline; text-underline-offset: 2px; }

  /* Running header on every page */
  .wordmark {
    font-size: 9pt;
    color: ${C.blue};
    letter-spacing: .01em;
    margin: 0 0 14px 0;
    display: flex; justify-content: space-between; align-items: baseline;
    border-bottom: 1.5px solid ${C.blue};
    padding-bottom: 7px;
  }
  .wordmark .name { font-weight: 600; }
  .wordmark .name b { color: ${C.orange}; font-weight: 600; }
  .wordmark .sec { color: ${C.grey}; font-size: 8pt; text-transform: uppercase; letter-spacing: .08em; }

  /* Title band */
  .band {
    background: ${bandColor};
    border-radius: 14px;
    padding: 22px 24px;
    margin: 0 0 22px 0;
    break-inside: avoid;
  }
  .band .eyebrow {
    font-size: 8.5pt; text-transform: uppercase; letter-spacing: .12em;
    color: ${C.darkBlue}; font-weight: 600; margin: 0 0 8px 0;
  }
  .band h1 {
    font-size: 19pt; line-height: 1.2; color: ${C.blue};
    margin: 0; font-weight: 600;
  }
  .band .subtitle { margin: 10px 0 0 0; color: ${C.grey}; font-size: 11pt; }

  h2 {
    font-size: 14pt; color: ${C.blue}; font-weight: 600;
    margin: 24px 0 8px 0; break-after: avoid; line-height: 1.25;
  }
  h3 {
    font-size: 11.5pt; color: ${C.blue}; font-weight: 600;
    margin: 16px 0 6px 0; break-after: avoid;
  }
  p { margin: 0 0 10px 0; }
  strong, b { font-weight: 600; color: #3a3a3a; }
  ul, ol { margin: 6px 0 12px 0; padding-left: 20px; }
  li { margin: 0 0 7px 0; }

  blockquote.pull, blockquote.pt-quote {
    color: ${C.orange};
    font-style: italic;
    font-size: 12.5pt;
    line-height: 1.4;
    border-left: 3px solid ${C.orange};
    padding: 2px 0 2px 16px;
    margin: 14px 0;
    break-inside: avoid;
  }
  .lead { font-size: 11.5pt; color: ${C.grey}; }

  /* Reflections */
  .portrait { float: right; width: 33%; margin: 0 0 14px 18px; break-inside: avoid; }
  .portrait img { width: 100%; border-radius: 12px; display: block; }
  .portrait figcaption { font-size: 8pt; color: ${C.grey}; margin-top: 5px; text-align: right; }
  .intro p { font-size: 11.5pt; }
  .qa { break-inside: avoid-column; }
  .qa .question { font-weight: 600; color: ${C.darkBlue}; margin-top: 16px; }
  .qa .interviewer { font-style: italic; color: ${C.blueMid}; }
  figure.inline-img { margin: 16px 0; break-inside: avoid; clear: both; }
  figure.inline-img img { width: 100%; border-radius: 12px; display: block; }
  figure.inline-img figcaption { font-size: 8pt; color: ${C.grey}; margin-top: 5px; }
  .outro { font-style: italic; color: ${C.darkBlue}; margin-top: 18px; }

  /* Tips */
  .blurb { background: ${C.cream}; border-radius: 12px; padding: 16px 18px; margin: 0 0 18px 0; break-inside: avoid; }
  .blurb p { margin: 0; }
  .tip { break-inside: avoid; margin-bottom: 6px; }
  .remember { background: ${C.yellow}; border-radius: 12px; padding: 18px 20px; margin-top: 22px; break-inside: avoid; }
  .remember h2 { margin-top: 0; }

  /* Case study context callout */
  .context { background: ${C.mint}; border-radius: 12px; padding: 16px 18px; margin: 0 0 20px 0; }
  .context p:last-child { margin-bottom: 0; }

  footer {
    margin-top: 26px; padding-top: 8px; border-top: 1px solid #ddd;
    font-size: 8pt; color: ${C.grey}; display: flex; justify-content: space-between;
  }
  footer a { color: inherit; text-decoration: none; }
</style>
</head>
<body>
  <div class="wordmark">
    <span class="name">Many<b>-to-</b>Many System</span>
    <span class="sec">Learnings from the Field</span>
  </div>
  <div class="band" style="background:${bandColor}">
    ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}
    <h1>${esc(title)}</h1>
    ${subtitle ? `<p class="subtitle">${esc(subtitle)}</p>` : ''}
  </div>
  ${bodyHtml}
  <footer>
    <a href="${LICENCE.url}">${esc(LICENCE.text)}</a>
    <span>${sourceUrl ? esc(sourceUrl) : ''}</span>
  </footer>
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// Authored tips content (faithful to the live JSX pages)
// ---------------------------------------------------------------------------
const TIPS = [
  {
    slug: 'tips-governance-practitioners',
    title: 'Top Tips for Complex Governance Practitioners and Process Stewards',
    audience:
      'Governance practitioners and Process Stewards support a group of people to navigate complexity, difference and uncertainty together, towards a mission that requires collaboration across many different actors. You are building and testing structures to organise, make decisions and learn together. Your work is emotional, political and often invisible — and yet, without it, distributed governance doesn’t stick.',
    tips: [
      {
        h: '1. Start with relationships',
        quotes: ['“You couldn’t design this from the start. It’s had to come out of conversation and relationship.” — Leah Black, RFF'],
        body: 'It can be tempting to jump into designing roles or decision-making processes, but the strongest foundations are relational. Focus on <b>building enough trust for hard conversations, and shape context-specific structures rooted in those relationships.</b> Where you’ve inherited problematic structures, focus on building relational capacity in the system before interrogating and redesigning them. You might start with roles and processes that are ‘good enough for now’; be prepared to revisit these when people are ready to go deeper.',
        bullets: [
          'In his work at POP, Matt Bell describes the importance of building relationships before scaling any formal decision-making, drawing inspiration from The Community Weaving Handbook and Network Weaver to centre relationships and belonging.',
          'Leah at the Regenerative Futures Fund talks about letting structures emerge through relationships, not assumption, and how trust needs to build in multiple directions — not just between “community” and “funder”, but across the entire system.',
          'Kathleen Kelly at Local Motion shared about using coaching tools to establish emotional safety early, and how often her role has been about holding space for discomfort, uncertainty, and reimagining what’s possible.',
          'James Lock reflected on the River Don project and how they chose to keep it informal, allowing relationships to lead and avoiding premature legalisation of roles and ownership.',
        ],
      },
      {
        h: '2. Hold space for conflict, don’t avoid it',
        quotes: ['“Name and practise for conflict early. Conflict is normal, but it’s important to be prepared to hold it.” — Kathleen Kelly'],
        body: 'Stewards sometimes feel they need to “keep things harmonious” — but there will always be tension and conflict in complex collaborations, and it can be generative, creative and serve to deepen relationships. What matters is having protocols, language and <b>practices to navigate tension before it becomes rupture, and processes for repair where rupture is unavoidable.</b>',
        bullets: [
          'Local Motion co-developed designed alliances and used Deep Democracy practices in each of the 6 places to prepare them to hold tensions generatively and move towards decisions with an awareness of the resistance involved.',
          'Opus highlighted the need for emotional literacy and the capacity to stay with uncertainty.',
          'The Regenerative Futures Fund made space for values-driven disagreement as part of their co-design process, which led to fresh insights that could inform the design.',
        ],
      },
      {
        h: '3. Build learning into the system from the start',
        quotes: ['“The learning is not an output — it is the work.” — James Lock, Opus'],
        body: 'Complex collaboration is about learning from feedback and then changing from that awareness. Learning <i>is</i> the work. Bake reflection, feedback and documentation into the process from the beginning so that adaptation becomes part of governance. Set aside resources for the time and space needed to make sense across the system.',
        bullets: [
          'James Lock (Opus) stressed that learning infrastructure (check-ins, transparent documentation, reflexivity) is core to sustaining collaboration. Opus make learning and meta-reflection part of the design, not an afterthought.',
          'POP used iterative sensemaking and open learning spaces to share insights as they emerged.',
          'LocalMotion co-designed their learning approach with local communities and funders.',
          'Annette Dhami described a risk of centralising learning and design into the steward’s role — over-centralisation here can accidentally incapacitate the group later on.',
        ],
      },
      {
        h: '4. Practise and iterate',
        quotes: ['“Start small and manageable, then grow.” — Matt Bell, POP', '“You can’t just spec it. You have to live it.” — James Lock, Opus'],
        body: 'Don’t wait until everything is figured out. Start with “just enough” governance or structure and iterate. Try things in low-stakes ways — <b>learning by doing is how this work grows</b>. Collaborators need just enough scaffolding to orient and feel protected, without over-designing governance too early.',
        bullets: [
          'Kathleen Kelly (Local Motion) described the art of creating “gentle slopes” — not overwhelming people with structure but offering enough to support practice.',
          'POP used contracts carefully, only where necessary to protect relationships without undermining them.',
        ],
      },
      {
        h: '5. Make the invisible visible',
        quotes: ['“Much of the work was invisible: building alignment with funders, calming anxieties, and pacing the project to protect relationships.” — Leah Black, RFF'],
        body: 'Much of the work that sustains collaboration is hidden — emotional labour, informal care, political negotiation, and cultural weaving. This happens at multiple levels; a steward may work with a funder’s trustees, CEO, directors and staff teams. Stewards play a vital role in surfacing, valuing and naming this invisible work so that it can be recognised, shared and supported.',
        bullets: [
          'Leah Black (RFF) spoke about the invisible labour of building alignment with funders, calming anxieties, and pacing the project to protect relationships.',
          'Kathleen Kelly (Local Motion) described holding emotional safety and supporting people through discomfort as central but often unseen parts of her role.',
          'POP highlighted that the relational glue is exhausting to hold when it goes unacknowledged or unsupported.',
        ],
      },
    ],
    remember: {
      h: 'And remember… Don’t do it alone.',
      body: 'Nearly every steward interviewed talked about the loneliness of their role. Wherever possible, find others doing similar work to decompress, get perspective, and share resources. Even better, build this kind of peer support into your structure from the start. You don’t have to hold it all — in fact, trying to do so can reproduce problematic power dynamics. Be transparent about your limits and create conditions for others to step in.',
    },
  },
  {
    slug: 'tips-funders',
    title: 'Top Tips for Funders',
    audience:
      'Funders are in a position to unlock resources, shift power, and change how risk ripples through the system. Traditional approaches to funding often repeat patterns you want to move away from, towards more collaboration, trust and emergence.',
    tips: [
      {
        h: '1. Fund the conditions, not just the outputs',
        quotes: ['“Hold your nerve and allow time for the work to unfold.” — Leah Black, RFF'],
        body: 'Complex collaboration needs time, care and trust. It is often slow, iterative, and relational. Funders can enable processes that take time to unfold, not just deliverables — and support the invisible labour and relational work as an essential part of the enabling conditions for complex collaboration.',
        bullets: [
          'RFF funders committed flexible, long-term resourcing that enabled deep relationship-building.',
          'The Local Motion funders committed to deeper relationships and ten years of funding, including a two-year development commitment to enable local places to develop their own plans and invest in their learning and capabilities.',
          'POP showed how experimentation and reflection required patient rhythms and longer-term resourcing.',
          'Lankelly Chase, with its key partners in place-based work, invested in relationships that go beyond funding — experimenting with principle-led infrastructure and governance: collective ways of holding money, making decisions, collaborating, and building solidarity through networks.',
        ],
      },
      {
        h: '2. You’re more than your money',
        quotes: ['“It’s amazing what happens when you open the conversation about ‘more than money’ and what people with power and influence can enable and unlock.” — Leah Black, RFF'],
        body: 'Rather than sitting outside the system, consider how you can <b>show up as a participant in the learning</b>. This doesn’t mean overriding others’ agency, but being open, responsive and transparent. It’s about being real about what you can offer that might go beyond the financial resource you put in.',
        bullets: [
          'In RFF, funders participated in co-design sessions with residents — and in the enabling Board.',
          'In Local Motion, they tapped into funder networks and existing wider funder support offers to build capacity in each of the places.',
          'POP called for funders to “amplify patterns that already exist” rather than impose new ones.',
        ],
      },
      {
        h: '3. Be ready to let go of the original plan',
        quotes: ['“You need to surrender into co-design with an open mind.” — Kathleen Kelly'],
        body: 'Emergent collaboration requires <b>adaptable goals</b>. As new people, perspectives and priorities emerge, the mission may evolve. That’s not failure — it’s how this work needs to happen. Rigid contracts and reporting systems can choke collaboration. Funders can support light and flexible infrastructure that protects relationships while leaving room for emergence.',
        bullets: [
          'POP used fiscal hosting platform Open Collective to decentralise funding while minimising contractual burden.',
          'In RFF, the focus areas shifted through collaboration with the funders and residents panel, to focus more on racial justice.',
          'Opus shifted governance decisions based on what the group could hold relationally.',
        ],
      },
      {
        h: '4. Share power in practice, not just principle',
        quotes: ['“We’re never going to change systems if the people who hold resources, power and influence aren’t committed to enabling change themselves.” — Leah Black, RFF'],
        body: 'In the RFF, funders joined the Oversight and Enabling Board and allowed residents to lead allocation decisions. The ecosystem agreement emerged through dialogue, not predefined structure.',
        bullets: [
          'Local Motion brought funders directly into the collaborative process to create two-way accountability, and funders offered access to their capability-building programmes.',
          'At POP, they linked funding to belonging, not bureaucracy — centring belonging before formal systems created stronger long-term outcomes.',
          'Sometimes less is more. Lisa Clarke described how funders can unblock things by suspending some of their system conditions, around contracting for example.',
        ],
      },
      {
        h: '5. Resource capability, not just capacity',
        quotes: ['“The capability building is as important as the resource — it’s what makes the collaboration possible.” — Kathleen Kelly, Local Motion'],
        body: 'People don’t just need more staff or hours — they need support to practise new kinds of work. What’s often missing is the capability (the skills, confidence and literacy) that enable groups to collaborate well. Fund coaching, peer learning, facilitation and the <b>development of new capabilities</b> across your ecosystem alongside providing resources for delivery.',
        bullets: [
          'Local Motion invested in a <b>learning academy and bespoke support</b> to grow collaborative skills, confidence and network leadership.',
          'Kathleen Kelly described how coaching practice and training in Co-Resolve Deep Democracy built the <b>emotional literacy and facilitative capability</b> needed for partners to stay with discomfort and tension in decision-making.',
          'Leah Black (RFF) emphasised that residents and funders alike needed <b>support to learn new governance and systems tools</b>, not just funding to ‘be at the table’.',
          'Lisa Clarke suggested experiential learning is key, along with a <b>sense of playfulness</b> — ideally alongside people who have already been through the complexity and come out the other side.',
        ],
      },
    ],
    remember: {
      h: 'And remember… Internal systems matter.',
      body: 'Even the most relational, forward-thinking funder can be held back by internal reporting, procurement, and governance rules. Be transparent about what can and can’t flex, and look for places where <b>your own ways of thinking and working need shifting</b>. “We’ll never change systems if people who hold resources, power and influence aren’t committed to enabling change themselves.” — Leah Black, RFF',
    },
  },
  {
    slug: 'insights-roles-accountabilities',
    title: 'Insights on Roles & Accountabilities',
    audience:
      'The Many-to-Many System was co-developed with experienced practitioners already navigating complex governance. This page gathers reflections from a sub-group of practitioners focusing specifically on how they approached roles and accountability in their different contexts. They can be read alongside the Role Cards Example from the Proof of Possibility.',
    sections: [
      {
        h: 'Roles and accountabilities',
        quote: '“M2M roles are not job descriptions — they’re living agreements. The work is to keep them alive.”',
        intro: 'While many collaboration practices apply when working with roles and accountabilities, Many-to-Many contexts bring specific qualities and challenges:',
        bullets: [
          '<b>High complexity and emergence</b> — multiple organisations, cultures, and incentives mean roles can’t be set once and for all. Clarity must be continually re-generated.',
          '<b>Fluid roles</b> — people move between roles as capacity, focus, and energy shift. This requires ‘just enough’ scaffolding: enough structure to orient, not enough to stifle.',
          '<b>Visibility and shared awareness</b> — without explicit visibility, accountabilities blur, risks stay hidden, and invisible labour grows.',
          '<b>Co-responsibility</b> — accountability is built by actively stepping into shared responsibility for the outcomes of the whole, not just one’s part.',
          '<b>Capacity constraints</b> — co-governance takes time and attention. Recognising capacity as a live, changing factor (not a static input) is essential.',
        ],
      },
      {
        h: 'Common pitfalls',
        quote: '“When orchestration, sensemaking, and documentation aren’t distributed, the initiator becomes a bottleneck — and burnout becomes a risk.”',
        intro: 'We noticed certain patterns when exploring roles and accountabilities that can become missteps or pitfalls, and risk the collaboration failing as a result:',
        bullets: [
          '<b>Fragility through over-dependence on initiators</b> — the system never transitions to shared responsibility, and there is an ‘agency vacuum’ when the initiator steps away or changes role.',
          '<b>Illusion of flatness</b> — mistaking distributed governance for “everyone in every decision”, which slows and over-complicates decision-making to the point of inertia.',
          '<b>Underestimating and undervaluing the overhead</b> — neglecting the 20–30% of time and budget needed for governance, alignment, and reflection.',
          '<b>Invisible care work</b> — relational and emotional labour often goes unseen and unsupported, risking extraction from those who play those roles.',
          '<b>Lack of fluidity in practice</b> — people get stuck in roles and power pools around specific people, building overreliance on them.',
          '<b>Low collective capacity</b> — when too many participants bring low or scattered attention, shared accountability erodes.',
        ],
      },
      {
        h: 'Tactics from practitioners',
        quote: '“Describe what is known, build the relationships to act when it’s not, and create rhythms to keep both alive.”',
        intro: 'These are not prescriptions but patterns — things practitioners have found useful to keep roles alive, visible, and adaptive over time. Working with roles in complex collaborations is less about finding the perfect structure, and more about cultivating living systems of visibility, responsiveness, and care.',
        subs: [
          {
            h: '1. Lay strong foundations',
            body: 'Invest early in relational infrastructure and shared culture: on a foundation of strong relationships, roles become clearer, visibility is easier, and fluidity between roles is enabled. Building trust up front is key.',
            bullets: [
              '<b>Assess “ripeness”</b> — be real about the readiness of individuals and organisations to work with uncertainty, power-sharing, and emergence. Work through scenarios together to surface assumptions about values and deep codes.',
              '<b>Use group charters and user manuals</b> to make culture and ways-of-working expectations explicit.',
              '<b>Budget generously</b> (for example ~20%) for alignment, learning, and governance rhythms — and factor in relationship- and capacity-building time in the set-up phase (such as a “Year 0”). Invest in capabilities like feedback skills, peer coaching, consent decision-making and deep democracy.',
            ],
          },
          {
            h: '2. Make roles visible',
            body: '“Visibility is an act of care — it makes contribution, power, and responsibility legible.”',
            bullets: [
              'Map assets, roles, accountabilities, and capacity using visual tools (e.g. Miro, Maptio, Mural or Kumu). Visualise how things are (existing power dynamics) versus where you want to get to.',
              'Include both task-based roles and inner roles (e.g. “governance custodian”, “connector”, “sensemaker”, “care steward”, even “voice of nature”). This brings shared language to role fluidity and makes unseen work visible.',
              'Keep documentation alive. It helps for someone to hold a “role of looking after the roles” (an enabler, system orchestrator, steward, or coordinator), with rhythms to refresh the shared picture of who is holding what.',
            ],
          },
          {
            h: '3. Scaffold for fluidity',
            body: '',
            bullets: [
              'Accept that roles will change. Integrate a “good enough patchwork” of structures that can evolve, e.g. a regular rhythm to review and update roles (monthly or quarterly) to avoid constant churn.',
              'Embed development, handover and onboarding pathways from the start. Support people to grow in roles and hand them over when needed.',
              'Use regular retrospectives, critique and feedback sessions to support each other’s work, surface tensions and re-align (e.g. the 6-weekly “Power Up” sessions in some Huddles, where everyone shares and gets feedback).',
            ],
          },
          {
            h: '4. Build co-responsibility',
            body: '',
            bullets: [
              'Encourage stepping into leadership as a practice of care, not control. Create regular moments for people to take more responsibility (e.g. rotating facilitation).',
              'Create distributed sensemaking spaces — moments for alignment, cross-pollination and folding in learning to decide when to adapt.',
              'Celebrate when people play their roles well. Celebration is a vital part of governance — “parties are governance too!”',
              'Explore equity of reciprocity — ensuring contributions and compensation feel fair, even if not equal.',
            ],
          },
          {
            h: '5. Attend to live capacity',
            body: '',
            bullets: [
              'Treat capacity as a changing landscape. Check in regularly on energy, attention, and bandwidth, and give people opportunities to step out and in.',
              'Use lightweight tools (e.g. intranets, Slack check-ins, or timesheets) to sense where energy is flowing or thin.',
              'Be explicit about what kind of capacity is needed — emotional, relational, or technical — and redistribute accordingly.',
            ],
          },
        ],
      },
      {
        h: 'Open questions',
        quote: '“The work of governance is not a distraction from the mission — it’s part of how the mission lives.”',
        intro: 'These are some of the live questions practitioners continue to explore, as an invitation to ongoing enquiry:',
        bullets: [
          'What does healthy hierarchy look like in a many-to-many context?',
          'How do we continue to hold people accountable to shared culture, not just contracts?',
          'How can we make “looking after the collaboration” itself feel meaningful, not administrative?',
          'How do we continue to surface and work with risk in an ongoing way?',
          'How do we navigate conflict and care across organisational boundaries?',
          'What new or different tools might help visualise and track fluid roles in live complex collaborations?',
        ],
      },
    ],
  },
];

function renderTipsBlurb(audience) {
  return `<div class="blurb"><p>${audience}</p></div>`;
}

function renderTips(doc) {
  const parts = [renderTipsBlurb(doc.audience)];
  if (doc.tips) {
    for (const t of doc.tips) {
      parts.push('<div class="tip">');
      parts.push(`<h2>${esc(t.h)}</h2>`);
      for (const q of t.quotes || []) parts.push(`<blockquote class="pull">${esc(q)}</blockquote>`);
      if (t.body) parts.push(`<p>${t.body}</p>`);
      if (t.bullets) parts.push(`<ul>${t.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`);
      parts.push('</div>');
    }
    if (doc.remember) {
      parts.push(`<div class="remember"><h2>${esc(doc.remember.h)}</h2><p>${doc.remember.body}</p></div>`);
    }
  }
  if (doc.sections) {
    for (const s of doc.sections) {
      parts.push(`<h2>${esc(s.h)}</h2>`);
      if (s.quote) parts.push(`<blockquote class="pull">${esc(s.quote)}</blockquote>`);
      if (s.intro) parts.push(`<p>${esc(s.intro)}</p>`);
      if (s.bullets) parts.push(`<ul>${s.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`);
      if (s.subs) {
        for (const sub of s.subs) {
          parts.push(`<h3>${esc(sub.h)}</h3>`);
          if (sub.body) parts.push(`<p>${sub.body}</p>`);
          if (sub.bullets) parts.push(`<ul>${sub.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`);
        }
      }
    }
  }
  return parts.join('\n');
}

// ---------------------------------------------------------------------------
// Build everything
// ---------------------------------------------------------------------------
const written = [];
function emit(slug, html) {
  const f = join(OUT, slug + '.html');
  writeFileSync(f, html);
  written.push(slug);
}

// 1. Case studies (from Sanity)
const caseData = JSON.parse(readFileSync(join(ROOT, 'printouts', 'case_studies.json'), 'utf8')).result;
let csIndex = 0;
for (const cs of caseData) {
  csIndex++;
  // title like "Case Study 1: Plymouth Octopus Project (POP)" -> split
  const m = cs.title.match(/^Case Study\s*\d+:\s*(.*)$/);
  const cleanTitle = m ? m[1] : cs.title;
  const body = [];
  if (cs.context && cs.context.length) {
    body.push(`<div class="context">${portableTextToHtml(cs.context)}</div>`);
  }
  for (const sec of cs.sections || []) {
    if (sec.title) body.push(`<h2>${esc(sec.title)}</h2>`);
    body.push(portableTextToHtml(sec.body || []));
  }
  emit(
    `case-study-${csIndex}-${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
    page({
      eyebrow: `Case Study ${csIndex} · Complex Collaboration in Practice`,
      title: cleanTitle,
      bandColor: C.mint,
      bodyHtml: body.join('\n'),
      sourceUrl: `${SITE}/learnings-from-the-field#case-studies`,
    }),
  );
}

// 2. Tips & insights
for (const doc of TIPS) {
  emit(
    doc.slug,
    page({
      eyebrow: 'Tips & Insights from the Field',
      title: doc.title,
      bandColor: C.paleYellow,
      bodyHtml: renderTips(doc),
      sourceUrl: `${SITE}/learnings-from-the-field#top-tips`,
    }),
  );
}

// 3. Reflection stories
const refMod = await import(pathToFileURL(join(ROOT, 'app/(front-end)/journey/reflections/data.js')).href);
for (const r of refMod.reflections) {
  const portrait = r.portrait
    ? `<figure class="portrait"><img src="${publicUrl(r.portrait)}" alt="${esc(r.author)}" />` +
      (r.portraitCredit ? `<figcaption>Photo: ${esc(r.portraitCredit)}</figcaption>` : '') +
      `</figure>`
    : '';
  const body =
    portrait +
    renderReflectionBody(r.content) +
    (r.outro ? `<p class="outro">${esc(r.outro)}</p>` : '');
  emit(
    `reflection-${r.slug}`,
    page({
      eyebrow: 'Reflections from the Network',
      title: r.title.replace(/^[“"]|[”"]$/g, ''),
      subtitle: r.subtitle,
      bandColor: C.cream,
      bodyHtml: body,
      sourceUrl: `${SITE}/journey/how-system`,
    }),
  );
}

console.log(`Wrote ${written.length} HTML files:`);
written.forEach((w) => console.log('  ' + w + '.html'));
