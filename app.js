// NER Industry Labels - Interactive Demo
class NERDemo {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.loadExampleText();
    }

    initializeElements() {
        this.inputText = document.getElementById('inputText');
        this.analyzeBtn = document.getElementById('analyzeBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.exampleBtn = document.getElementById('exampleBtn');
        this.loading = document.getElementById('loading');
        this.results = document.getElementById('results');
        this.annotatedText = document.getElementById('annotatedText');
        this.entitySummary = document.getElementById('entitySummary');
        this.confidenceScores = document.getElementById('confidenceScores');
    }

    bindEvents() {
        this.analyzeBtn.addEventListener('click', () => this.analyzeText());
        this.clearBtn.addEventListener('click', () => this.clearResults());
        this.exampleBtn.addEventListener('click', () => this.loadExampleText());
        
        // Allow Enter key to trigger analysis
        this.inputText.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.analyzeText();
            }
        });
    }

    loadExampleText() {
        const examples = [
            "Apple Inc. is a technology company based in Cupertino, California, offering innovative products like the iPhone to enterprise customers.",
            "Microsoft Corporation, a leading software company in Seattle, provides Azure cloud services to healthcare organizations worldwide.",
            "Tesla Motors manufactures electric vehicles in Austin, Texas, targeting both consumer and commercial markets in the automotive industry.",
            "Amazon Web Services offers cloud computing solutions to startups and Fortune 500 companies across various industries including retail and finance.",
            "Google LLC, headquartered in Mountain View, develops AI products and advertising platforms for businesses in the technology sector."
        ];
        
        const randomExample = examples[Math.floor(Math.random() * examples.length)];
        this.inputText.value = randomExample;
    }

    async analyzeText() {
        const text = this.inputText.value.trim();
        
        if (!text) {
            alert('Please enter some text to analyze.');
            return;
        }

        this.showLoading();
        
        try {
            // Simulate API call with mock NER results
            const results = await this.mockNERAnalysis(text);
            this.displayResults(results);
        } catch (error) {
            console.error('Analysis error:', error);
            alert('Error analyzing text. Please try again.');
        } finally {
            this.hideLoading();
        }
    }

    async mockNERAnalysis(text) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Mock NER analysis with realistic results
        const entities = this.extractMockEntities(text);
        
        return {
            text: text,
            entities: entities,
            confidence: this.calculateOverallConfidence(entities)
        };
    }

    extractMockEntities(text) {
        const entities = [];
        
        // Define patterns for different entity types
        const patterns = {
            CUSTOMER: [
                /\b(Apple Inc\.|Microsoft Corporation|Tesla Motors|Amazon Web Services|Google LLC|IBM|Oracle|Salesforce|Adobe|Netflix|Uber|Airbnb|Spotify|Zoom|Slack|Dropbox)\b/gi,
                /\b([A-Z][a-z]+ (?:Inc\.|Corporation|Corp\.|LLC|Ltd\.|Company|Co\.))\b/g
            ],
            INDUSTRY: [
                /\b(technology|software|healthcare|finance|automotive|retail|manufacturing|telecommunications|energy|entertainment|education|consulting|logistics|aerospace|biotechnology)\b/gi,
                /\b(tech|fintech|healthtech|edtech|biotech|cleantech)\b/gi
            ],
            LABEL: [
                /\b(enterprise|startup|Fortune 500|SMB|commercial|consumer|B2B|B2C|SaaS|cloud|AI|machine learning|blockchain|IoT)\b/gi
            ],
            LOCATION: [
                /\b(Cupertino|Seattle|Austin|Mountain View|San Francisco|New York|London|Tokyo|Singapore|Berlin|Toronto|Sydney)\b/gi,
                /\b([A-Z][a-z]+,?\s+(?:California|Texas|Washington|New York|Florida|Illinois|Massachusetts))\b/g
            ],
            PRODUCT: [
                /\b(iPhone|iPad|Azure|AWS|Tesla Model [S3XY]|Office 365|Windows|macOS|Android|Chrome|Gmail|YouTube|Instagram|WhatsApp)\b/gi,
                /\b(cloud services|electric vehicles|software solutions|mobile apps|web platforms|AI products)\b/gi
            ]
        };

        // Extract entities using patterns
        Object.entries(patterns).forEach(([entityType, patternList]) => {
            patternList.forEach(pattern => {
                let match;
                while ((match = pattern.exec(text)) !== null) {
                    const entity = {
                        text: match[0],
                        label: entityType,
                        start: match.index,
                        end: match.index + match[0].length,
                        confidence: this.generateConfidence()
                    };
                    
                    // Avoid duplicates
                    if (!entities.some(e => e.text === entity.text && e.label === entity.label)) {
                        entities.push(entity);
                    }
                }
            });
        });

        return entities.sort((a, b) => a.start - b.start);
    }

    generateConfidence() {
        // Generate realistic confidence scores between 0.75 and 0.98
        return Math.round((0.75 + Math.random() * 0.23) * 100) / 100;
    }

    calculateOverallConfidence(entities) {
        if (entities.length === 0) return 0;
        const sum = entities.reduce((acc, entity) => acc + entity.confidence, 0);
        return Math.round((sum / entities.length) * 100) / 100;
    }

    displayResults(results) {
        this.results.classList.remove('hidden');
        
        // Display annotated text
        this.displayAnnotatedText(results.text, results.entities);
        
        // Display entity summary
        this.displayEntitySummary(results.entities);
        
        // Display confidence scores
        this.displayConfidenceScores(results.entities, results.confidence);
    }

    displayAnnotatedText(text, entities) {
        let annotatedHTML = '';
        let lastIndex = 0;

        entities.forEach(entity => {
            // Add text before entity
            annotatedHTML += this.escapeHtml(text.substring(lastIndex, entity.start));
            
            // Add highlighted entity
            const entityClass = `entity-${entity.label.toLowerCase()}`;
            annotatedHTML += `<span class="${entityClass} border-2 rounded px-2 py-1 font-semibold" title="${entity.label} (${(entity.confidence * 100).toFixed(1)}%)">${this.escapeHtml(entity.text)}</span>`;
            
            lastIndex = entity.end;
        });

        // Add remaining text
        annotatedHTML += this.escapeHtml(text.substring(lastIndex));
        
        this.annotatedText.innerHTML = annotatedHTML;
    }

    displayEntitySummary(entities) {
        const entityGroups = {};
        
        entities.forEach(entity => {
            if (!entityGroups[entity.label]) {
                entityGroups[entity.label] = [];
            }
            entityGroups[entity.label].push(entity);
        });

        let summaryHTML = '';
        
        Object.entries(entityGroups).forEach(([label, entityList]) => {
            const entityClass = `entity-${label.toLowerCase()}`;
            const icon = this.getEntityIcon(label);
            
            summaryHTML += `
                <div class="${entityClass} border-2 rounded-lg p-4">
                    <div class="flex items-center mb-2">
                        <i class="${icon} text-lg mr-2"></i>
                        <h5 class="font-semibold">${label}</h5>
                        <span class="ml-auto bg-white rounded-full px-2 py-1 text-sm font-medium">${entityList.length}</span>
                    </div>
                    <div class="space-y-1">
                        ${entityList.map(entity => `
                            <div class="text-sm">
                                <span class="font-medium">${this.escapeHtml(entity.text)}</span>
                                <span class="text-gray-600 ml-2">${(entity.confidence * 100).toFixed(1)}%</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        });

        this.entitySummary.innerHTML = summaryHTML;
    }

    displayConfidenceScores(entities, overallConfidence) {
        let scoresHTML = `
            <div class="bg-gray-100 rounded-lg p-3 mb-3">
                <div class="flex justify-between items-center">
                    <span class="font-medium">Overall Confidence</span>
                    <span class="font-bold text-lg">${(overallConfidence * 100).toFixed(1)}%</span>
                </div>
                <div class="w-full bg-gray-300 rounded-full h-2 mt-2">
                    <div class="bg-green-500 h-2 rounded-full" style="width: ${overallConfidence * 100}%"></div>
                </div>
            </div>
        `;

        entities.forEach(entity => {
            const confidence = entity.confidence * 100;
            const colorClass = confidence >= 90 ? 'bg-green-500' : confidence >= 75 ? 'bg-yellow-500' : 'bg-red-500';
            
            scoresHTML += `
                <div class="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
                    <div class="flex items-center">
                        <span class="entity-${entity.label.toLowerCase()} border rounded px-2 py-1 text-xs font-medium mr-3">${entity.label}</span>
                        <span class="text-sm">${this.escapeHtml(entity.text)}</span>
                    </div>
                    <div class="flex items-center">
                        <div class="w-20 bg-gray-300 rounded-full h-2 mr-3">
                            <div class="${colorClass} h-2 rounded-full" style="width: ${confidence}%"></div>
                        </div>
                        <span class="text-sm font-medium w-12 text-right">${confidence.toFixed(1)}%</span>
                    </div>
                </div>
            `;
        });

        this.confidenceScores.innerHTML = scoresHTML;
    }

    getEntityIcon(label) {
        const icons = {
            CUSTOMER: 'fas fa-building',
            INDUSTRY: 'fas fa-industry',
            LABEL: 'fas fa-tag',
            LOCATION: 'fas fa-map-marker-alt',
            PRODUCT: 'fas fa-box'
        };
        return icons[label] || 'fas fa-question';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showLoading() {
        this.loading.classList.remove('hidden');
        this.results.classList.add('hidden');
        this.analyzeBtn.disabled = true;
        this.analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Analyzing...';
    }

    hideLoading() {
        this.loading.classList.add('hidden');
        this.analyzeBtn.disabled = false;
        this.analyzeBtn.innerHTML = '<i class="fas fa-search mr-2"></i>Analyze Text';
    }

    clearResults() {
        this.inputText.value = '';
        this.results.classList.add('hidden');
        this.loading.classList.add('hidden');
    }
}

// Initialize the demo when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new NERDemo();
});
