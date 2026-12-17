/** VARGAZ – Tailwind derleme ayarı.
 * Sayfalara yeni sınıf eklendiğinde CSS'i yeniden derleyin:
 *   npx tailwindcss@3.4.17 -c tailwind/tailwind.config.js -i tailwind/girdi.css -o assets/site.css --minify
 */
module.exports = {
  content: ['./**/*.html', './assets/**/*.js', '!./node_modules/**', '!./admin/**'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'] },
      colors: { brand: { blue: '#3b66c4', red: '#e11d48', yellow: '#eab308', dark: '#0f172a' } }
    }
  }
};
