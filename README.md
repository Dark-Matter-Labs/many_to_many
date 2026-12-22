# Many-to-Many System

> Governance & Tools for Systems Change

[![License: CC BY-NC 4.0](https://img.shields.io/badge/License-CC%20BY--NC%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by-nc/4.0/)
[![Website](https://img.shields.io/badge/website-manytomany.systems-blue)](https://www.manytomany.systems/)

## Overview

The **Many-to-Many System** is a comprehensive framework designed to support complex collaborations tackling interconnected challenges where disrupting norms around value, ownership, and power is essential. This platform provides governance practitioners, funders, and legal professionals with tools, frameworks, and insights to structure and organize transformative collaborations.

**Live Site:** [https://www.manytomany.systems/](https://www.manytomany.systems/)

## About the Project

Solving today's complex, interconnected problems requires bringing together **many** diverse groups (public, private, civic) with **many** new perspectives, including future generations and the natural world. The Many-to-Many System focuses on unlocking the governance, organizing, legal, and learning structures of complex collaborations to enable resources, knowledge, and relationships to flow more freely.

### Core Mission

This system helps collaborations reimagine fundamental "deep codes" that shape how we work together, offering new approaches for rethinking core concepts like:

- **Value** - Multiple forms of value beyond monetary exchange
- **Power** - Balanced and distributed decision-making
- **Risk** - Collective ownership and mindful mitigation
- **Ownership** - Shared stewardship models

## Who Is This For?

### 🏛️ Governance Practitioners
Working in complex collaborations who need suitable governance and organizing structures for their work and want to disrupt traditional norms around value, ownership, risk, and power.

### 💼 Funders
Especially those seeking to disrupt these same norms or invest effectively in systemic change initiatives.

### ⚖️ Legal and Financial Professionals
Including lawyers and accountants whose expertise is vital for societal transformation, particularly around governance, legal structuring, and contracting.

## Key Features

The platform offers several interconnected resources:

### Discover the System
- Complete overview of the Many-to-Many framework
- Downloadable Field Guide for governance practitioners
- Deep dive into the core principles and deep code shifts

### Challenges
- Collaboration challenges: problem stories that link into the Many-to-Many System
- System blockers and enablers: where funding, legal and organisational conditions get fixed across a collaboration's life, who they block and who they enable

### Tools and Examples
- Library of practical tools and actionable frameworks
- Real-world examples from complex collaborations
- Resources for putting theory into practice

### Legal Architecture
- Learnings about complex collaboration legal structures
- Tools to navigate legal complexities
- Resources for innovative legal frameworks

### Learnings from the Field
- Real-world case studies
- Examples of people tackling complex, entangled challenges
- Practical insights from practitioners

### Journey and Team
- Origin story of the Many-to-Many work
- Core team and ecosystem partners
- The emergent process behind the system

## Deep Code Shifts

The Many-to-Many System explores eight fundamental deep code shifts:

1. **Many Actors** - Embracing diverse stakeholders
2. **Many Forms of Value** - Beyond monetary exchange
3. **Many Ways of Relating** - Varied collaboration models
4. **Unfurling** - Adaptive emergence over time
5. **Balanced Power** - Distributed decision-making
6. **Holistic View** - Systems-level thinking
7. **Mindful Endings** - Intentional closure processes
8. **Mission Led** - Purpose-driven structures
9. **Risk Ownership** - Collective responsibility
10. **Risk Mitigation** - Proactive harm reduction
11. **Proportionate** - Context-appropriate responses

## Technology Stack

This project is built with:

- **Framework:** [Next.js](https://nextjs.org) (App Router)
- **Content Management:** [Sanity CMS](https://www.sanity.io/)
- **Styling:** CSS Modules / Tailwind CSS [Inference]
- **Deployment:** Vercel [Inference based on Next.js setup]
- **Package Manager:** Yarn

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- Yarn package manager

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Dark-Matter-Labs/many_to_many.git
cd many_to_many
```

2. Install dependencies:
```bash
yarn install
```

3. Set up environment variables:
```bash
# Create a .env.local file with:
NEXT_PUBLIC_SANITY_PROJECT_ID=
NEXT_PUBLIC_SANITY_DATASET=
# Server only
SANITY_REVALIDATE_SECRET=   # signs the /api/revalidate webhook
SANITY_API_WRITE_TOKEN=     # saves System Blockers submissions
```

4. Run the development server:
```bash
yarn dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Project Structure

```
many_to_many/
├── app/              # Next.js app directory (routes and pages)
├── components/       # React components
├── lib/             # Shared helpers (site URL, metadata, hooks)
├── public/          # Static assets (images, videos)
├── sanity/          # Sanity CMS schema and configuration
├── .gitignore
├── .prettierignore
├── .prettierrc
├── eslint.config.mjs
├── jsconfig.json
├── llms.txt         # LLM context file
├── next.config.mjs  # Next.js configuration
├── package.json     # Project dependencies
├── postcss.config.mjs
├── sanity.cli.js    # Sanity CLI configuration
├── sanity.config.js # Sanity studio configuration
└── yarn.lock
```

## Development

### Available Scripts

```bash
# Start development server
yarn dev

# Build for production
yarn build

# Start production server
yarn start

# Run linting
yarn lint
```

### Code Style

This project uses:
- **Prettier** for code formatting
- **ESLint** for code linting
- Configuration files: `.prettierrc` and `eslint.config.mjs`

## Content Management

The project uses Sanity CMS for content management. The Sanity Studio configuration can be found in:
- `sanity.config.js` - Studio configuration
- `sanity/` - Schema definitions and custom components

## Contributing

This work is part of Dark Matter Labs' Beyond the Rules Lab. For questions, insights, or participation inquiries, please contact:

**Email:** beyondtherules@darkmatterlabs.org

**Newsletter:** [Subscribe here](https://form.typeform.com/to/jpm8rdp1)

## License

This work is licensed under the [Creative Commons Attribution-NonCommercial 4.0 International License](https://creativecommons.org/licenses/by-nc/4.0/).

### Attribution

When using this work, please attribute as follows:

"Many-to-Many System" by Dark Matter Labs, licensed under CC BY-NC 4.0. Available at https://www.manytomany.systems/

## Related Projects

This work is part of [Dark Matter Labs](https://darkmatterlabs.org/)' Beyond the Rules Lab, which explores governance innovation for systemic change.

## Learn More

- **Website:** [https://www.manytomany.systems/](https://www.manytomany.systems/)
- **Dark Matter Labs:** [https://darkmatterlabs.org/](https://darkmatterlabs.org/)
- **Newsletter:** [Subscribe for updates](https://form.typeform.com/to/jpm8rdp1)
- **Privacy Policy:** [View here](https://darkmatterlabs.org/privacy-policy)

## Resources

### Next.js Documentation
- [Next.js Documentation](https://nextjs.org/docs)
- [Learn Next.js](https://nextjs.org/learn)
- [Next.js GitHub Repository](https://github.com/vercel/next.js)

### Sanity CMS
- [Sanity Documentation](https://www.sanity.io/docs)
- [Sanity + Next.js Guide](https://www.sanity.io/guides/nextjs-app-router)

---
