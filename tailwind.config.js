/* Gera css/tailwind.css a partir das classes usadas no app.
   Rode depois de mudar classes no HTML ou nos arquivos .js:  npm run css */
module.exports = {
  content: ['./index.html', './js/**/*.js', './data/**/*.js'],
  theme: {
    extend: {
      colors: {
        cream: 'rgb(var(--bg-cream-rgb, 250 247 240) / <alpha-value>)',
        paper: 'rgb(var(--bg-paper-rgb, 255 255 255) / <alpha-value>)',
        sand: 'rgb(var(--border-sand-rgb, 230 222 200) / <alpha-value>)',
        ink: 'rgb(var(--text-ink-rgb, 35 31 29) / <alpha-value>)',
        muted: 'rgb(var(--text-muted-rgb, 110 101 95) / <alpha-value>)',
        terracotta: 'rgb(var(--accent-primary-rgb, 184 93 67) / <alpha-value>)',
        olive: '#6B8258',
        slateBlue: '#56748E',
        ochre: '#C59348',
        plum: '#8A5A7A'
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace']
      }
    }
  }
};
