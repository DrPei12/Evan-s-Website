# Evan Portfolio

A modern, responsive personal portfolio website built with Next.js 14, Tailwind CSS, and Framer Motion.

## Features

- 🎨 Modern, minimalist design with dark mode support
- 📱 Fully responsive (mobile-first approach)
- ✨ Smooth animations with Framer Motion
- 🌓 Dark/light mode toggle with system preference detection
- 📊 Project showcase with filtering
- 📝 Blog section with article previews
- 📧 Functional contact form
- 🚀 Deployed on Vercel

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Language:** TypeScript
- **Deployment:** Vercel

## Getting Started

### Prerequisites

- Node.js 18.x or later
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/evan-portfolio.git
cd evan-portfolio
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
evan-portfolio/
├── public/
│   └── images/          # Project screenshots and images
├── src/
│   ├── app/
│   │   ├── about/       # About page
│   │   ├── blog/        # Blog page
│   │   ├── contact/     # Contact page
│   │   ├── projects/    # Projects page
│   │   ├── globals.css  # Global styles
│   │   ├── layout.tsx   # Root layout
│   │   └── page.tsx     # Home page
│   └── components/
│       ├── Footer.tsx   # Footer component
│       ├── Hero.tsx     # Hero section
│       ├── Navbar.tsx   # Navigation bar
│       ├── ProjectCard.tsx  # Project card component
│       └── ThemeProvider.tsx # Theme context provider
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── next.config.mjs
```

## Customization

### Update Personal Information

1. Edit `src/app/page.tsx` for home page content
2. Edit `src/app/about/page.tsx` for about page content
3. Edit `src/app/projects/page.tsx` for projects data
4. Edit `src/components/Navbar.tsx` for navigation links

### Add Your Projects

Update the projects array in `src/app/projects/page.tsx` with your own projects:

```typescript
const projects = [
  {
    id: 1,
    title: 'Your Project',
    description: 'Project description',
    image: '/images/your-project.png',
    tags: ['React', 'TypeScript'],
    githubUrl: 'https://github.com/yourusername/project',
    demoUrl: 'https://your-project.demo.com',
  },
]
```

### Update Theme Colors

Edit `tailwind.config.js` to customize colors:

```javascript
theme: {
  extend: {
    colors: {
      accent: {
        500: '#your-color', // Change the accent color
      },
    },
  },
}
```

## Deployment

This project is ready to deploy on [Vercel](https://vercel.com).

1. Push your code to GitHub
2. Import the repository in Vercel
3. Vercel will automatically detect Next.js and configure the build settings
4. Your site will be live at `https://your-project.vercel.app`

## License

MIT License - feel free to use this template for your own portfolio!

## Author

**Evan**
- GitHub: [@yourusername](https://github.com/yourusername)
- Twitter: [@yourusername](https://twitter.com/yourusername)
- Email: hello@evan.dev
