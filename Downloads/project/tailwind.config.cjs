/** @type {import('tailwindcss').Config} */
    module.exports = {
      darkMode: ["class"],
      content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./App.tsx"
      ],
      theme: {
        extend: {
          colors: {
            border: 'hsl(var(--border))',
            input: 'hsl(var(--input))',
            ring: 'hsl(var(--ring))',
            background: 'hsl(var(--background))',
            foreground: 'hsl(var(--foreground))',
            primary: {
              DEFAULT: '#1A2E35', // Deep Slate Teal
              foreground: '#FFFFFF'
            },
            secondary: {
              DEFAULT: '#F4F7F6', // Soft Mint Gray
              foreground: '#1A2E35'
            },
            accent: {
              DEFAULT: '#D4AF37', // Gold accent
              foreground: '#FFFFFF'
            },
            muted: {
              DEFAULT: '#F1F5F9',
              foreground: '#64748B'
            }
          },
          fontFamily: {
            sans: ['Inter', 'sans-serif'],
            serif: ['Lora', 'serif'],
          },
          borderRadius: {
            '3xl': '1.5rem',
            '4xl': '2rem',
            '5xl': '2.5rem',
          }
        }
      },
      plugins: [require("tailwindcss-animate")],
    };