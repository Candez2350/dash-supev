Chart.defaults.font.family = "'Nunito Sans', sans-serif";
Chart.defaults.color = '#6B7280';
Chart.defaults.scale.grid.color = 'rgba(0,0,0,0.03)';
Chart.defaults.scale.grid.borderColor = 'transparent';

window.chartRegistry = {};

function createChartSafe(canvasId, config) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    if (window.chartRegistry[canvasId]) {
        window.chartRegistry[canvasId].destroy();
        delete window.chartRegistry[canvasId];
    }
    window.chartRegistry[canvasId] = new Chart(canvas.getContext('2d'), config);
}

function animateNumbers(containerId = null) {
    const scope = containerId ? document.getElementById(containerId) : document.querySelector('.section-content.active');
    if (!scope) return;
    const elements = scope.querySelectorAll('.hero-value, .stat-number, .kpi-value, .count-badge');
    elements.forEach(el => {
        if (el.classList.contains('animated')) return;
        const originalText = el.innerText;
        const match = originalText.match(/([^\d.,]*)([\d.,]+)([^\d.,]*)/);
        if (match) {
            const prefix = match[1]; const numberStr = match[2]; const suffix = match[3];
            let end = parseFloat(numberStr.replace(/\./g, '').replace(',', '.'));
            if (isNaN(end)) return;
            let start = 0; let duration = 1500; let startTime = null;
            function step(timestamp) {
                if (!startTime) startTime = timestamp;
                let progress = Math.min((timestamp - startTime) / duration, 1);
                progress = 1 - Math.pow(1 - progress, 3);
                let current = Math.floor(progress * (end - start) + start);
                let formatted = current.toLocaleString('pt-BR');
                if (numberStr.includes(',') && end % 1 !== 0) formatted = (start + (progress * (end - start))).toFixed(1).replace('.', ',');
                el.innerText = `${prefix}${formatted}${suffix}`;
                if (progress < 1) window.requestAnimationFrame(step);
                else { el.innerText = originalText; el.classList.add('animated'); }
            }
            window.requestAnimationFrame(step);
        }
    });
}

function showSection(sectionId) {
    document.querySelectorAll('.section-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.mobile-nav-btn').forEach(el => el.classList.remove('active'));

    const target = document.getElementById(sectionId);
    if (target) {
        target.classList.add('active');
        target.querySelectorAll('.animated').forEach(el => el.classList.remove('animated'));
        target.querySelectorAll('.animate-in').forEach(el => { el.style.animation = 'none'; el.offsetHeight; el.style.animation = null; });
    }
    
    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
        const clickedFn = event.currentTarget.getAttribute('onclick');
        if(clickedFn) document.querySelectorAll(`button[onclick="${clickedFn}"]`).forEach(btn => btn.classList.add('active'));
    }

    // CORREÇÃO CRÍTICA DE NAVEGAÇÃO
    if (sectionId === 'fortalecimento') {
        if (!document.querySelector('#fortalecimento .sub-tab-btn.active')) openSubTab('tab-atendimento');
        else setTimeout(renderFortalecimentoCharts, 50);
    }
    if (sectionId === 'conscientizacao') {
        if (!document.querySelector('#conscientizacao .sub-tab-btn.active')) openSubTab('tab-naoenao');
        else setTimeout(renderConscientizacaoCharts, 50);
    }

    const titles = {'home': 'Visão Geral', 'fortalecimento': 'Rede de Serviços', 'conscientizacao': 'Conscientização', 'serh': 'SER H', 'adm': 'Administrativo'};
    const titleEl = document.getElementById('page-title');
    if (titleEl) titleEl.innerText = titles[sectionId] || 'SUPEV';
    
    setTimeout(() => animateNumbers(), 100);
}

function openSubTab(tabId) {
    const parent = document.querySelector('.section-content.active');
    if (parent) {
        parent.querySelectorAll('.sub-tab-content').forEach(el => el.classList.remove('active'));
        parent.querySelectorAll('.sub-tab-btn').forEach(el => el.classList.remove('active'));
    }
    
    const target = document.getElementById(tabId);
    if (target) {
        target.classList.add('active');
        target.querySelectorAll('.animated').forEach(el => el.classList.remove('animated'));
        setTimeout(() => animateNumbers(tabId), 100);
    }
    
    if (event && event.currentTarget) event.currentTarget.classList.add('active');

    if (tabId === 'tab-atendimento') setTimeout(renderFortalecimentoCharts, 10);
    if (tabId === 'tab-naoenao' || tabId === 'tab-app') setTimeout(renderConscientizacaoCharts, 10);
}

function renderFortalecimentoCharts() {
    createChartSafe('chartCeamsDetail', {
        type: 'bar',
        data: { labels: ['CIAM M. Lyra', 'CEAM Queimados', 'CIAM Baixada'], datasets: [{ label: 'Atendimentos', data: [2061, 1513, 1165], backgroundColor: ['#AB47BC', '#8E24AA', '#7B1FA2'], borderRadius: 8, barThickness: 40 }] },
        options: { responsive: true, maintainAspectRatio: false, animation: {duration: 0}, plugins: {legend: {display: false}}, scales: {y: {grid: {color: '#f5f5f5'}}, x: {grid: {display: false}}} }
    });
    createChartSafe('chartCasaLar', {
        type: 'doughnut',
        data: { labels: ['Mulheres', 'Crianças'], datasets: [{ data: [70, 78], backgroundColor: ['#D81B60', '#F06292'], borderWidth: 0, hoverOffset: 4 }] },
        options: { responsive: true, maintainAspectRatio: false, animation: {duration: 0}, cutout: '65%', plugins: {legend: {display: false}} }
    });
}

function renderConscientizacaoCharts() {
    const ctxNao = document.getElementById('chartNaoENao');
    if (ctxNao) {
        const ctx = ctxNao.getContext('2d');
        const gradient = ctx.createLinearGradient(200, 0, 0, 0); gradient.addColorStop(0, '#4A148C'); gradient.addColorStop(1, '#7B1FA2');
        createChartSafe('chartNaoENao', {
            type: 'bar',
            data: { labels: ['Carnaval (4.5M)', 'Transportes (3M)', 'Enel (3M)', 'Naturgy (1.1M)'], datasets: [{ label: 'Alcance', data: [4.5, 3.0, 3.0, 1.1], backgroundColor: gradient, borderRadius: 8, barThickness: 35 }] },
            options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: {duration: 500}, plugins: {legend: {display: false}}, scales: {x: {display: false}, y: {grid: {display: false}, ticks: {font: {weight: 'bold', size: 11}, color: '#4A148C'}}} }
        });
    }
    createChartSafe('chartAppOS', {
        type: 'doughnut',
        data: { labels: ['iOS', 'Android'], datasets: [{ data: [86300, 49864], backgroundColor: ['#4A148C', '#AB47BC'], borderWidth: 0, hoverOffset: 4 }] },
        options: { responsive: true, maintainAspectRatio: false, animation: {duration: 500}, cutout: '70%', plugins: {legend: {display: false}} }
    });
}

function renderSerHCharts() {
    createChartSafe('chartSerHMunicipios', {
        type: 'bar',
        data: { labels: ['Cabo Frio', 'Petrópolis', 'Macaé', 'Rio de Janeiro', 'Casimiro'], datasets: [{ label: 'Ações', data: [21, 9, 8, 8, 7], backgroundColor: ['#455A64', '#607D8B', '#78909C', '#90A4AE', '#B0BEC5'], borderRadius: 6, barThickness: 50 }] },
        options: { responsive: true, maintainAspectRatio: false, animation: {duration: 800}, plugins: {legend: {display: false}}, scales: {y: {beginAtZero: true, grid: {color: '#f0f0f0'}}, x: {grid: {display: false}}} }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderConscientizacaoCharts(); renderSerHCharts();
    setTimeout(() => animateNumbers(), 500);
    const track = document.querySelector('.marquee-track');
    
    if (track) {
        const totalPhotos = 5; 
        let htmlContent = '';

        for (let i = 1; i <= totalPhotos; i++) {
            // Adicionei onclick="openPhotoModal(this.src)"
            htmlContent += `<img src="foto${i}.jpeg" class="team-photo" alt="Equipe SUPEV" loading="lazy" onclick="openPhotoModal(this.src)" onerror="this.style.display='none'">`;
        }

        // Duplica para loop infinito
        track.innerHTML = htmlContent + htmlContent;
    }
}); // FIM DO DOMContentLoaded

// --- FUNÇÕES DO MODAL (Fora do DOMContentLoaded para acesso global) ---

function openPhotoModal(src) {
    const modal = document.getElementById("photo-modal");
    const modalImg = document.getElementById("modal-img");
    
    modal.style.display = "flex"; // Mostra o modal
    modalImg.src = src; // Coloca a foto clicada dentro dele
}

function closePhotoModal() {
    document.getElementById("photo-modal").style.display = "none";
}

// Fecha o modal se apertar ESC no teclado
document.addEventListener('keydown', function(event) {
    if (event.key === "Escape") {
        closePhotoModal();
    }
});