module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",  // adjust paths based on your project structure
    "./pages/**/*.{js,ts,jsx,tsx}",
  ],
  plugins: [
    require('tw-animate-css'),  // Make sure this is included if you use tw-animate-css
  ],
}