/** @type {import('tailwindcss').Config} */
module.exports = {
  future: {
    hoverOnlyWhenSupported: true,
  },
  darkMode: 'class',
  content: [
    "./src/**/*.{html,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Google Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        ticker: { to: { transform: 'translateX(-50%)' } },
      },
      animation: {
        ticker: 'ticker 30s linear infinite',
      },
      colors: {
        gblue: { DEFAULT: '#4285F4', strong: '#1A73E8', soft: '#8AB4F8' },
        gred: '#EA4335',
        gyellow: '#FBBC04',
        ggreen: '#34A853',
        ink: { DEFAULT: '#202124', surface: '#303134', text: '#E8EAED', muted: '#9AA0A6' },
        paper: { DEFAULT: '#FFFFFF', surface: '#F8F9FA', muted: '#5F6368' },
			'primary-light': '#F7F8FC',
			'secondary-light': '#FFFFFF',
			'ternary-light': '#f6f7f8',

			'primary-dark': '#0D2438',
			'secondary-dark': '#102D44',
			'ternary-dark': '#1E3851',
		},	
		container: {
			padding: {
				DEFAULT: '1rem',
				sm: '2rem',
				lg: '5rem',
				xl: '6rem',
				'2xl': '8rem',
			},
		},
    },
  },
  plugins: [],
}
