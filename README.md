# Philosophy Timeline Explorer

An interactive web application for exploring the evolution of philosophical thought through time. Discover major philosophical works, concepts, and thinkers from ancient times to the present day.

## Features

### Timeline Exploration
- **Interactive Timeline**: Browse philosophical works chronologically from 600 BCE to 2030 CE
- **Time Period Filters**: Quick filters for Ancient, Medieval, Renaissance, Enlightenment, Modern, and Contemporary periods
- **Custom Date Ranges**: Set specific start and end years for focused exploration

### Search & Discovery
- **Keyword Search**: Search across titles, authors, tags, and content with auto-suggestions
- **Advanced Search**: Filter by specific criteria including title, author, summary, and date exclusions
- **Tag-Based Filtering**: Explore works by philosophical movements, themes, and concepts
- **Random Discovery**: Find random philosophical works to expand your knowledge

### Rich Content
- **250+ Philosophical Works**: Curated collection of essential texts from major philosophers
- **Comprehensive Summaries**: Accessible descriptions written for students and curious minds
- **Philosophical Concepts**: Integrated dictionary of key philosophical terms and ideas
- **Author & Movement Tags**: Organized by schools of thought, time periods, and themes

### User Experience
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Detailed Work Information**: Click any work to see full details and related concepts
- **Interactive Statistics**: Live count of filtered works and related concepts
- **Modern UI**: Clean, intuitive interface with smooth animations

### Prerequisites
- A modern web browser
- Local web server (for development) or web hosting

### Installation

1. Clone the repository:
```bash
git clone https://github.com/jd-jones-ases/philosophy-timeline.git
cd philosophy-timeline
```

2. Serve the files using a local web server:
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server

# Using PHP
php -S localhost:8000
```

3. Open your browser and navigate to `http://localhost:8000`

### File Structure
```
philosophy-timeline/
├── index.html              # Main HTML file
├── styles.css              # CSS styles
├── script.js               # JavaScript functionality
├── data/
│   ├── writings.json       # Philosophical works database
│   └── dictionary.json     # Philosophical concepts dictionary
├── README.md
└── LICENSE
```

## Contributing

Contributions are welcome! Here are some ways you can help:

- **Add New Works**: Suggest additional philosophical texts to include
- **Improve Summaries**: Enhance existing descriptions for clarity and accuracy
- **Fix Issues**: Report bugs or submit fixes
- **Enhance Features**: Propose new functionality or UI improvements

Please feel free to open issues or submit pull requests.

## Educational Use

This project is designed for:
- **Students**: High school and college students studying philosophy
- **Educators**: Teachers looking for interactive educational tools
- **Self-Learners**: Anyone interested in exploring philosophical thought
- **Researchers**: Quick reference for philosophical works and concepts

## Technical Details

- **Frontend Only**: Pure HTML, CSS, and JavaScript - no backend required
- **Responsive Design**: Works on all device sizes
- **Modern Browser Support**: Uses ES6+ features
- **JSON Data**: Easy to extend and modify content
- **Performance Optimized**: Efficient filtering and search algorithms

## Disclaimer

This timeline includes AI-generated content and summaries. While efforts have been made to ensure accuracy, please verify information for academic or professional use. The summaries are designed to be accessible introductions rather than comprehensive scholarly analyses.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Author

**JD Jones** - [GitHub](https://github.com/jd-jones-ases)

## Support

If you find this project useful, consider:
- ⭐ Starring the repository on GitHub
- 🐛 Reporting bugs or requesting features
- 💝 [Supporting the project](https://paypal.me/jdjonestexas)