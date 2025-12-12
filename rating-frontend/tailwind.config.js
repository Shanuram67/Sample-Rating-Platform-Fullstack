module.exports = {
content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
theme: {
screens: {
'sm': '640px',
'md': '768px',
// custom breakpoint for 991px as requested
'mdlg': '991px',
'lg': '1024px',
'xl': '1280px',
},
extend: {
colors: {
primary: '#010ED0', // corrected primary hex (original had letter 'O')
},
},
},
plugins: [],
};