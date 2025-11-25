document.addEventListener('DOMContentLoaded', () => {
    // --- 1. THEME TOGGLE LOGIC ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    // Load saved theme or default to light
    const savedTheme = localStorage.getItem('theme') || 'light';
    htmlElement.setAttribute('data-theme', savedTheme);
    updateToggleIcon(savedTheme);

    themeToggleBtn.addEventListener('click', () => {
        let currentTheme = htmlElement.getAttribute('data-theme');
        let newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateToggleIcon(newTheme);
    });

    function updateToggleIcon(theme) {
        // Change icon between Moon (dark) and Sun (light)
        themeToggleBtn.innerHTML = theme === 'dark' 
            ? '<i class="fas fa-sun"></i>' 
            : '<i class="fas fa-moon"></i>';
    }

    // --- 2. PCA DYNAMIC VISUALIZATION LOGIC ---
    const vizContainer = document.getElementById('pca-visualization');
    const runAnimationBtn = document.getElementById('run-animation-btn');
    
    // Data setup (Normalized/Scaled 2D points for visual demo)
    const pointsData = [
        { id: 'a', x: 50, y: 150 },
        { id: 'b', x: 100, y: 100 },
        { id: 'c', x: 150, y: 50 },
        { id: 'd', x: 200, y: 120 },
        { id: 'e', x: 250, y: 80 }
    ];

    // The Principal Component (PC1) - direction of max variance
    const PC1 = { x1: 20, y1: 280, x2: 280, y2: 20 }; 

    // Simplified projection calculation for visual effect
    const getProjectedCoordinates = (x, y) => {
        const midpoint = (x + y) / 2;
        return { 
            px: midpoint + 50,
            py: 300 - midpoint - 50
        };
    };

    function createVisualization(data, pcLine) {
        // Create SVG element
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute('width', '350');
        svg.setAttribute('height', '350');
        svg.setAttribute('viewBox', '0 0 350 350');
        svg.style.borderRadius = '8px';
        
        // 1. Draw the PC1 Line (Eigenvector)
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute('x1', pcLine.x1);
        line.setAttribute('y1', pcLine.y1);
        line.setAttribute('x2', pcLine.x2);
        line.setAttribute('y2', pcLine.y2);
        line.setAttribute('stroke', 'var(--primary-color)');
        line.setAttribute('stroke-width', '3');
        line.setAttribute('id', 'pc-line');
        svg.appendChild(line);

        // 2. Draw the Data Points
        data.forEach(p => {
            const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            circle.setAttribute('cx', p.x);
            circle.setAttribute('cy', p.y);
            circle.setAttribute('r', '5');
            circle.setAttribute('fill', 'var(--accent-color)');
            circle.setAttribute('id', `point-${p.id}`);
            circle.setAttribute('class', 'data-point-svg');
            svg.appendChild(circle);
        });

        vizContainer.innerHTML = ''; // Clear existing content
        vizContainer.appendChild(svg);
    }

    // Initialize the visualization on load
    createVisualization(pointsData, PC1);

    // 3. Run Animation Handler
    runAnimationBtn.addEventListener('click', () => {
        runAnimationBtn.disabled = true;
        runAnimationBtn.textContent = 'Projecting...';

        pointsData.forEach(p => {
            const circle = document.getElementById(`point-${p.id}`);
            const projected = getProjectedCoordinates(p.x, p.y);

            // Create temporary projection line
            const projLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
            projLine.setAttribute('x1', p.x);
            projLine.setAttribute('y1', p.y);
            projLine.setAttribute('x2', p.x);
            projLine.setAttribute('y2', p.y);
            projLine.setAttribute('stroke', 'var(--text-color-light)');
            projLine.setAttribute('stroke-width', '1');
            projLine.setAttribute('stroke-dasharray', '2');
            projLine.setAttribute('opacity', '0.5');
            projLine.classList.add('proj-line-temp');

            document.querySelector('#pca-visualization svg').prepend(projLine); 
            
            // Animate the circle to its projected position
            circle.style.transition = 'all 1.5s ease-in-out';
            circle.setAttribute('cx', projected.px);
            circle.setAttribute('cy', projected.py);
            circle.setAttribute('fill', 'var(--primary-color)');

            // Animate the projection line
            projLine.style.transition = 'all 1.5s ease-in-out';
            projLine.setAttribute('x2', projected.px);
            projLine.setAttribute('y2', projected.py);
        });

        // Reset state after animation finishes
        setTimeout(() => {
            document.querySelectorAll('.proj-line-temp').forEach(el => el.remove());
            
            pointsData.forEach(p => {
                const circle = document.getElementById(`point-${p.id}`);
                circle.style.transition = 'all 0.5s ease-out';
                circle.setAttribute('cx', p.x);
                circle.setAttribute('cy', p.y);
                circle.setAttribute('fill', 'var(--accent-color)');
            });

            runAnimationBtn.textContent = 'Run Projection Animation';
            runAnimationBtn.disabled = false;
        }, 3000);
    });

    // --- 3. LAYERED INFORMATION POPUP LOGIC ---

    const infoData = {
        decomposition: {
            title: "What is Decomposition?",
            content: "Decomposition, in the context of ML, means **breaking down a complex matrix or dataset into simpler components**. For PCA, it refers to decomposing the covariance matrix to find its eigenvectors and eigenvalues (the PCs)."
        },
        pca_name: {
            title: "Why is it called PCA?",
            content: "PCA stands for **Principal Component Analysis**. It's 'Principal' because it finds the directions (components) that account for the maximum variance (most importance) in the data. We prioritize these principal directions."
        },
        preprocessing: {
            title: "Why is Preprocessing Necessary?",
            content: "Preprocessing prepares raw data for analysis. For PCA, it's vital because PCA is **variance-sensitive**. If one feature (e.g., 'Salary' in the millions) has a much larger scale than another (e.g., 'Age' in the dozens), the high-scale feature will dominate the principal components. Preprocessing ensures all features contribute equally."
        },
        standard_scaler: {
            title: "Why Use StandardScaler?",
            content: "StandardScaler transforms data so it has a **mean of 0 and a standard deviation of 1 (Z-score normalization)**. This centers the data around the origin, which is crucial for PCA's mathematical model (eigen-decomposition of the covariance matrix) to work effectively."
        },
        minmax_diff: {
            title: "StandardScaler vs. MinMaxScaler",
            content: "1. **StandardScaler (Z-score):** Centers data (\u03bc=0, \u03c3=1). Useful when data follows a normal distribution or when algorithms are sensitive to feature centering (like PCA).\n\n2. **MinMaxScaler:** Scales data to a **fixed range** (e.g., 0 to 1). Useful for algorithms that don't assume a distribution or where the minimum/maximum boundary is important (like image processing)."
        }
    };

    const infoTriggers = document.querySelectorAll('.info-trigger');
    const popup = document.getElementById('info-popup');
    const popupTitle = popup.querySelector('h4');
    const popupContent = popup.querySelector('p');
    const closePopupBtn = document.getElementById('close-popup-btn');

    function showPopup(key) {
        const data = infoData[key];
        if (data) {
            popupTitle.textContent = data.title;
            popupContent.innerHTML = data.content.replace(/\n/g, '<br><br>'); 
            popup.classList.remove('info-popup-hidden');
        }
    }

    function hidePopup() {
        popup.classList.add('info-popup-hidden');
    }

    infoTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const key = trigger.getAttribute('data-key');
            showPopup(key);
        });
    });

    closePopupBtn.addEventListener('click', hidePopup);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !popup.classList.contains('info-popup-hidden')) {
            hidePopup();
        }
    });
});