class PhilosophyTimeline {
    constructor() {
        this.writings = [];
        this.dictionary = [];
        this.currentResults = [];
        this.currentConcepts = [];
        this.selectedTags = new Set();
        this.allTags = new Set();
        this.allAuthors = new Set();
        
        this.initializeElements();
        this.bindEvents();
        this.loadData();
    }

    initializeElements() {
        this.startYearInput = document.getElementById('start-year');
        this.endYearInput = document.getElementById('end-year');
        this.keywordInput = document.getElementById('keyword-search');
        this.searchBtn = document.getElementById('search-btn');
        this.randomBtn = document.getElementById('random-btn');
        this.clearBtn = document.getElementById('clear-btn');
        this.advancedBtn = document.getElementById('advanced-search-btn');
        
        this.timeline = document.getElementById('timeline');
        this.infoPanel = document.getElementById('info-panel');
        this.infoText = document.getElementById('info-text');
        this.closeInfoBtn = document.getElementById('close-info');
        this.worksCount = document.getElementById('works-count');
        this.conceptsCount = document.getElementById('concepts-count');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        
        this.tagCheckboxes = document.getElementById('tag-checkboxes');
        this.searchSuggestions = document.getElementById('search-suggestions');
        
        // Modal elements
        this.modal = document.getElementById('advanced-modal');
        this.modalClose = document.querySelector('.modal-close');
        this.applyAdvanced = document.getElementById('apply-advanced');
        this.resetAdvanced = document.getElementById('reset-advanced');
    }

    bindEvents() {
        this.searchBtn.addEventListener('click', () => this.performSearch());
        this.randomBtn.addEventListener('click', () => this.showRandomTitle());
        this.clearBtn.addEventListener('click', () => this.clearAll());
        this.advancedBtn.addEventListener('click', () => this.openAdvancedModal());
        
        this.keywordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.performSearch();
        });
        
        this.keywordInput.addEventListener('input', (e) => this.showSearchSuggestions(e.target.value));
        
        this.closeInfoBtn.addEventListener('click', () => this.closeInfoPanel());
        
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.applyQuickFilter(e.target.dataset.period));
        });

        // Modal events
        this.modalClose.addEventListener('click', () => this.closeAdvancedModal());
        this.applyAdvanced.addEventListener('click', () => this.applyAdvancedSearch());
        this.resetAdvanced.addEventListener('click', () => this.resetAdvancedSearch());
        
        // Close modal when clicking outside
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) this.closeAdvancedModal();
        });

        // Close suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-input-wrapper')) {
                this.searchSuggestions.style.display = 'none';
            }
            
            if (this.infoPanel.classList.contains('open') && 
                !this.infoPanel.contains(e.target) && 
                !e.target.closest('.timeline-content')) {
                this.closeInfoPanel();
            }
        });
		
		document.getElementById('tag-header').addEventListener('click', () => {
			const content = document.getElementById('tag-checkboxes');
			const icon = document.querySelector('.toggle-icon');
    
			content.classList.toggle('collapsed');
			icon.classList.toggle('rotated');
		});

    }

    async loadData() {
        try {
            const [writingsResponse, dictionaryResponse] = await Promise.all([
                fetch('./data/writings.json'),
                fetch('./data/dictionary.json')
            ]);
            
            this.writings = await writingsResponse.json();
            this.dictionary = await dictionaryResponse.json();
            
            this.extractAllTags();
            this.extractAllAuthors();
            this.createTagFilters();
            this.performSearch();
        } catch (error) {
            console.error('Error loading data:', error);
            this.showNoResults('Error loading data. Please check that the JSON files are available.');
        }
    }

    extractAllTags() {
        this.writings.forEach(writing => {
            writing.Tags.forEach(tag => this.allTags.add(tag));
        });
    }

    extractAllAuthors() {
        this.writings.forEach(writing => {
            this.allAuthors.add(writing.Author);
        });
    }

    createTagFilters() {
        const sortedTags = Array.from(this.allTags).sort();
        this.tagCheckboxes.innerHTML = '';
        
        sortedTags.forEach(tag => {
            const label = document.createElement('label');
            label.className = 'tag-checkbox';
            label.innerHTML = `
                <input type="checkbox" value="${tag}">
                <span>${tag}</span>
            `;
            
            const checkbox = label.querySelector('input');
            checkbox.addEventListener('change', (e) => {
                if (e.target.checked) {
                    this.selectedTags.add(tag);
                    label.classList.add('active');
                } else {
                    this.selectedTags.delete(tag);
                    label.classList.remove('active');
                }
                this.performSearch();
            });
            
            this.tagCheckboxes.appendChild(label);
        });
     }

    showSearchSuggestions(query) {
        if (query.length < 2) {
            this.searchSuggestions.style.display = 'none';
            return;
        }

        const suggestions = [];
        const queryLower = query.toLowerCase();
        
        // Search in titles, authors, and tags
        this.writings.forEach(writing => {
            if (writing.Title.toLowerCase().includes(queryLower)) {
                suggestions.push(writing.Title);
            }
            if (writing.Author.toLowerCase().includes(queryLower)) {
                suggestions.push(writing.Author);
            }
            writing.Tags.forEach(tag => {
                if (tag.toLowerCase().includes(queryLower)) {
                    suggestions.push(tag);
                }
            });
        });

        // Remove duplicates and limit
        const uniqueSuggestions = [...new Set(suggestions)].slice(0, 5);
        
        if (uniqueSuggestions.length > 0) {
            this.searchSuggestions.innerHTML = uniqueSuggestions
                .map(suggestion => `<div class="suggestion-item">${suggestion}</div>`)
                .join('');
            
            this.searchSuggestions.style.display = 'block';
            
            // Add click handlers
            this.searchSuggestions.querySelectorAll('.suggestion-item').forEach(item => {
                item.addEventListener('click', () => {
                    this.keywordInput.value = item.textContent;
                    this.searchSuggestions.style.display = 'none';
                    this.performSearch();
                });
            });
        } else {
            this.searchSuggestions.style.display = 'none';
        }
    }

showRandomTitle() {
    if (this.writings.length === 0) return;
    
    // Clear all filters first
    this.clearAll();
    
    // Pick a random writing
    const randomWriting = this.writings[Math.floor(Math.random() * this.writings.length)];
    
    // Set search to show only this title
    this.keywordInput.value = randomWriting.Title;
    
    // Perform search to display only this title
    this.performSearch();
    
    // Show the info panel for this title
    setTimeout(() => {
        this.showInfo(randomWriting);
    }, 100);
}

    clearAll() {
        // Clear all inputs and filters
        this.startYearInput.value = -600;
        this.endYearInput.value = 2030;
        this.keywordInput.value = '';
        
        // Clear tag selections
        this.selectedTags.clear();
        document.querySelectorAll('.tag-checkbox').forEach(label => {
            label.classList.remove('active');
            label.querySelector('input').checked = false;
        });
        
        // Clear period filter selections
        this.filterBtns.forEach(btn => btn.classList.remove('active'));
        
        // Hide suggestions
        this.searchSuggestions.style.display = 'none';
        
        // Close info panel
        this.closeInfoPanel();
        
        // Perform search to show all results
        this.performSearch();
    }

    openAdvancedModal() {
        this.modal.style.display = 'block';
    }

    closeAdvancedModal() {
        this.modal.style.display = 'none';
    }

applyAdvancedSearch() {
    const title = document.getElementById('adv-title').value;
    const author = document.getElementById('adv-author').value;
    const summary = document.getElementById('adv-summary').value;
    const excludeBefore = document.getElementById('adv-exclude-before').value;
    const excludeAfter = document.getElementById('adv-exclude-after').value;
    
    // Apply filters to main search - combine title and author into keywords
    const searchTerms = [title, author].filter(term => term.trim()).join(' ');
    if (searchTerms) this.keywordInput.value = searchTerms;
    
    // Store advanced filters for use in performSearch
    this.advancedFilters = {
        title: title.toLowerCase(),
        author: author.toLowerCase(), 
        summary: summary.toLowerCase(),
        excludeBefore: excludeBefore ? parseInt(excludeBefore) : null,
        excludeAfter: excludeAfter ? parseInt(excludeAfter) : null
    };
    
    this.closeAdvancedModal();
    this.performSearch();
}

    resetAdvancedSearch() {
        document.getElementById('adv-title').value = '';
        document.getElementById('adv-author').value = '';
        document.getElementById('adv-summary').value = '';
        document.getElementById('adv-exclude-before').value = '';
        document.getElementById('adv-exclude-after').value = '';
        this.advancedFilters = null;
    }

    performSearch() {
        const startYear = parseInt(this.startYearInput.value);
        const endYear = parseInt(this.endYearInput.value);
        const keywords = this.keywordInput.value.toLowerCase().trim();

        if (startYear > endYear) {
            alert('Start year must be less than or equal to end year');
            return;
        }

        let filteredWritings = this.writings.filter(writing => {
            return writing.Date >= startYear && writing.Date <= endYear;
        });

        // Apply keyword filter
        if (keywords) {
            const keywordArray = keywords.split(/\s+/);
            filteredWritings = filteredWritings.filter(writing => {
                const searchText = `${writing.Author} ${writing.Title} ${writing.Tags.join(' ')} ${writing.Summary}`.toLowerCase();
                return keywordArray.some(keyword => searchText.includes(keyword));
            });
        }

        // Apply tag filters
        if (this.selectedTags.size > 0) {
            filteredWritings = filteredWritings.filter(writing => 
                writing.Tags.some(tag => this.selectedTags.has(tag))
            );
        }

        // Apply advanced filters
        if (this.advancedFilters) {
            filteredWritings = filteredWritings.filter(writing => {
                const filters = this.advancedFilters;
                
                if (filters.title && !writing.Title.toLowerCase().includes(filters.title)) {
                    return false;
                }
                if (filters.author && !writing.Author.toLowerCase().includes(filters.author)) {
                    return false;
                }
                if (filters.summary && !writing.Summary.toLowerCase().includes(filters.summary)) {
                    return false;
                }
                if (filters.excludeBefore && writing.Date < filters.excludeBefore) {
                    return false;
                }
                if (filters.excludeAfter && writing.Date > filters.excludeAfter) {
                    return false;
                }
                
                return true;
            });
        }

        filteredWritings.sort((a, b) => a.Date - b.Date);

        this.currentResults = filteredWritings;
        this.findRelatedConcepts(keywords);
        this.renderTimeline();
        this.updateStats();
    }

    findRelatedConcepts(keywords) {
        if (!keywords) {
            this.currentConcepts = [];
            return;
        }

        const keywordArray = keywords.toLowerCase().split(/\s+/);
        
        this.currentConcepts = this.dictionary.filter(concept => {
            const searchText = `${concept.Term} ${concept.Definition} ${concept.Examples.join(' ')}`.toLowerCase();
            return keywordArray.some(keyword => searchText.includes(keyword));
        });

        const authorsInResults = [...new Set(this.currentResults.map(w => w.Author))];
        const conceptsByAuthor = this.dictionary.filter(concept => {
            return concept.Examples.some(example => 
                authorsInResults.some(author => author.includes(example) || example.includes(author))
            );
        });

        const allConcepts = [...this.currentConcepts, ...conceptsByAuthor];
        this.currentConcepts = allConcepts.filter((concept, index, self) => 
            index === self.findIndex(c => c.Term === concept.Term)
        );
    }

    renderTimeline() {
        if (this.currentResults.length === 0) {
            this.showNoResults();
            return;
        }

        this.timeline.innerHTML = '';

        this.currentResults.forEach((writing, index) => {
            const timelineItem = this.createTimelineItem(writing, index);
            this.timeline.appendChild(timelineItem);
        });
    }

    createTimelineItem(writing, index) {
        const item = document.createElement('div');
        item.className = 'timeline-item';
        item.style.animationDelay = `${index * 0.1}s`;

        const content = document.createElement('div');
        content.className = 'timeline-content';
        
        content.innerHTML = `
            <div class="timeline-year">${this.formatYear(writing.Date)}</div>
            <div class="timeline-title">${writing.Title}</div>
            <div class="timeline-author">by ${writing.Author}</div>
            <div class="timeline-summary">${writing.Summary}</div>
            <div class="timeline-tags">
                ${writing.Tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
        `;

        content.addEventListener('click', () => this.showInfo(writing));
        
        item.appendChild(content);
        return item;
    }

    formatYear(year) {
        if (year < 0) {
            return `${Math.abs(year)} BCE`;
        }
        return `${year} CE`;
    }

    showInfo(writing) {
        let infoHtml = `
            <h2>${writing.Title}</h2>
            <h3>by ${writing.Author} (${this.formatYear(writing.Date)})</h3>
            <p><strong>Summary:</strong> ${writing.Summary}</p>
            <div class="timeline-tags" style="margin: 20px 0;">
                ${writing.Tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
        `;

        const relatedConcepts = this.getRelatedConceptsForWriting(writing);
        if (relatedConcepts.length > 0) {
            infoHtml += '<h3>Related Philosophical Concepts:</h3>';
            relatedConcepts.forEach(concept => {
                infoHtml += `
                    <div class="concept-card">
                        <div class="concept-title">${concept.Term}</div>
                        <div class="concept-definition">${concept.Definition}</div>
                        <div class="concept-examples"><strong>Notable Philosophers:</strong> ${concept.Examples.join(', ')}</div>
                    </div>
                `;
            });
        }

        this.infoText.innerHTML = infoHtml;
        this.infoPanel.classList.add('open');
    }

    getRelatedConceptsForWriting(writing) {
        const author = writing.Author;
        const tags = writing.Tags.map(tag => tag.toLowerCase());
        const titleWords = writing.Title.toLowerCase().split(' ');
        
        return this.dictionary.filter(concept => {
            const authorMatch = concept.Examples.some(example => 
                author.includes(example) || example.includes(author)
            );
            
            const tagMatch = tags.some(tag => 
                concept.Term.toLowerCase().includes(tag) || 
                concept.Definition.toLowerCase().includes(tag)
            );
            
            const titleMatch = titleWords.some(word => 
                concept.Term.toLowerCase().includes(word)
            );
            
            return authorMatch || tagMatch || titleMatch;
        }).slice(0, 5);
    }

    closeInfoPanel() {
        this.infoPanel.classList.remove('open');
    }

    showNoResults(message = null) {
        this.timeline.innerHTML = `
            <div class="no-results">
                <h3>No Results Found</h3>
                <p>${message || 'Try adjusting your search criteria or time range.'}</p>
            </div>
        `;
    }

    updateStats() {
        this.animateNumber(this.worksCount, this.currentResults.length);
        this.animateNumber(this.conceptsCount, this.currentConcepts.length);
    }

    animateNumber(element, targetNumber) {
        const startNumber = 0;
        const duration = 1000;
        const startTime = performance.now();
        
        const updateNumber = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const currentNumber = Math.floor(startNumber + (targetNumber - startNumber) * progress);
            
            element.textContent = currentNumber;
            
            if (progress < 1) {
                requestAnimationFrame(updateNumber);
            }
        };
        
        requestAnimationFrame(updateNumber);
    }

    applyQuickFilter(period) {
        const clickedButton = event.target;
        
        if (clickedButton.classList.contains('active')) {
            clickedButton.classList.remove('active');
            this.startYearInput.value = -600;
            this.endYearInput.value = 2025;
            this.performSearch();
            return;
        }
        
        this.filterBtns.forEach(btn => btn.classList.remove('active'));
        clickedButton.classList.add('active');
        
        const periods = {
            ancient: { start: -600, end: 500 },
            medieval: { start: 500, end: 1400 },
            renaissance: { start: 1400, end: 1650 },
            enlightenment: { start: 1650, end: 1800 },
            modern: { start: 1800, end: 1950 },
            contemporary: { start: 1950, end: 2030 }
        };

        const selectedPeriod = periods[period];
        if (selectedPeriod) {
            this.startYearInput.value = selectedPeriod.start;
            this.endYearInput.value = selectedPeriod.end;
            this.performSearch();
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new PhilosophyTimeline();
});
