// Set up dimensions and margins
const margin = { top: 20, right: 30, bottom: 40, left: 60 };
const colors = {
    accent: '#38bdf8',
    secondary: '#94a3b8',
    success: '#4ade80',
    danger: '#f87171',
    neutral: '#64748b',
    smoker: '#f87171',
    nonSmoker: '#4ade80',
    male: '#60a5fa',
    female: '#f472b6'
};

// Load data
// Parse embedded data
const data = d3.csvParse(csvData);

// Convert numeric formats
data.forEach(d => {
    d.age = +d.age;
    d.bmi = +d.bmi;
    d.children = +d.children;
    d.charges = +d.charges;
});

initDashboard(data);

function initDashboard(data) {
    renderKPIs(data);
    renderScatterPlot(data);
    renderRegionChart(data);
    renderAgeChart(data);
    renderSexChart(data);
    renderSmokerChart(data);

    animateEntrance();
}

function animateEntrance() {
    // Animate Cards Staggered
    anime({
        targets: '.card',
        opacity: [0, 1],
        translateY: [20, 0],
        delay: anime.stagger(100),
        duration: 800,
        easing: 'easeOutQuad'
    });
}

function renderKPIs(data) {
    const totalPatients = data.length;
    const avgCharge = d3.mean(data, d => d.charges);
    const smokerCount = data.filter(d => d.smoker === 'yes').length;
    const smokerPct = (smokerCount / totalPatients) * 100;
    const avgBMI = d3.mean(data, d => d.bmi);

    animateValue('#kpi-patients .value', 0, totalPatients, 0);
    animateValue('#kpi-avg-charge .value', 0, avgCharge, 1, '$');
    animateValue('#kpi-smokers .value', 0, smokerPct, 1, '%', true);
    animateValue('#kpi-avg-bmi .value', 0, avgBMI, 1);
}

function animateValue(selector, start, end, decimals = 0, prefix = '', suffix = false) {
    const obj = { val: start };
    anime({
        targets: obj,
        val: end,
        easing: 'easeOutExpo',
        duration: 2000,
        update: function () {
            let formatted;
            if (prefix === '$') {
                formatted = d3.format('$,.0f')(obj.val);
            } else if (suffix) {
                formatted = d3.format('.1f')(obj.val) + '%';
            } else {
                formatted = d3.format(`,.${decimals}f`)(obj.val);
            }
            document.querySelector(selector).innerHTML = formatted;
        }
    });
}

function renderScatterPlot(data) {
    const container = document.getElementById('scatter-plot');
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;

    const svg = d3.select('#scatter-plot')
        .append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Add scales
    const x = d3.scaleLinear()
        .domain([d3.min(data, d => d.bmi) - 1, d3.max(data, d => d.bmi) + 1])
        .range([0, width]);

    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.charges)])
        .range([height, 0]);

    // Add axes
    svg.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(x))
        .attr('class', 'axis')
        .style('color', colors.secondary);

    svg.append('g')
        .call(d3.axisLeft(y).tickFormat(d3.format('$~s')))
        .attr('class', 'axis')
        .style('color', colors.secondary);

    // Tooltip
    const tooltip = d3.select('body').append('div').attr('class', 'tooltip');

    // Add dots
    svg.append('g')
        .selectAll('circle')
        .data(data)
        .join('circle')
        .attr('cx', d => x(d.bmi))
        .attr('cy', d => y(d.charges))
        .attr('r', 4)
        .style('fill', d => d.smoker === 'yes' ? colors.smoker : colors.nonSmoker)
        .style('opacity', 0.7)
        .on('mouseover', (event, d) => {
            tooltip.style('opacity', 1)
                .html(`
                    <strong>BMI:</strong> ${d.bmi}<br>
                    <strong>Charges:</strong> ${d3.format('$,.2f')(d.charges)}<br>
                    <strong>Age:</strong> ${d.age}<br>
                    <strong>Smoker:</strong> ${d.smoker}
                `)
                .style('left', (event.pageX + 10) + 'px')
                .style('top', (event.pageY - 28) + 'px');
            d3.select(event.currentTarget).attr('r', 7).style('opacity', 1);
        })
        .on('mouseout', (event) => {
            tooltip.style('opacity', 0);
            d3.select(event.currentTarget).attr('r', 4).style('opacity', 0.7);
        });

    // Add Legend
    const legend = d3.select('#scatter-legend');
    legend.html(`
        <div class="legend-item"><span class="legend-color" style="background:${colors.smoker}"></span>Smoker</div>
        <div class="legend-item"><span class="legend-color" style="background:${colors.nonSmoker}"></span>Non-Smoker</div>
    `);

    // Animation via AnimeJS
    anime({
        targets: '#scatter-plot circle',
        r: [0, 4],
        opacity: [0, 0.7],
        delay: anime.stagger(1), // fast stagger
        easing: 'easeOutQuad',
        duration: 800
    });
}

function renderRegionChart(data) {
    const container = document.getElementById('region-chart');
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;

    const svg = d3.select('#region-chart')
        .append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Initial Data Processing
    let regionGroups = d3.groups(data, d => d.region);

    // Setup Scales
    const x = d3.scaleBand()
        .range([0, width])
        .padding(0.2);

    const y = d3.scaleLinear()
        .range([height, 0]);

    const xAxis = svg.append('g')
        .attr('transform', `translate(0,${height})`)
        .attr('class', 'axis');

    const yAxis = svg.append('g')
        .attr('class', 'axis');

    function update(type) {
        // Process Data
        let chartData = regionGroups.map(group => {
            return {
                region: group[0],
                value: type === 'average'
                    ? d3.mean(group[1], d => d.charges)
                    : d3.sum(group[1], d => d.charges)
            };
        });

        // Update Domains
        x.domain(chartData.map(d => d.region));
        y.domain([0, d3.max(chartData, d => d.value)]);

        // Update Axes
        xAxis.transition().duration(1000).call(d3.axisBottom(x));
        yAxis.transition().duration(1000).call(d3.axisLeft(y).tickFormat(d3.format('$~s')));

        // Bind Data
        const bars = svg.selectAll('rect')
            .data(chartData);

        bars.enter()
            .append('rect')
            .merge(bars)
            .transition()
            .duration(1000)
            .attr('x', d => x(d.region))
            .attr('y', d => y(d.value))
            .attr('width', x.bandwidth())
            .attr('height', d => height - y(d.value))
            .attr('fill', colors.accent);

        bars.exit().remove();
    }

    // Initial Render
    update('total');

    // Controls
    document.querySelectorAll('#region-container button').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('#region-container button').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            update(e.target.dataset.view);
        });
    });
}

function renderAgeChart(data) {
    const container = document.getElementById('age-chart');
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;

    const svg = d3.select('#age-chart')
        .append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
        .domain([d3.min(data, d => d.age), d3.max(data, d => d.age)])
        .range([0, width]);

    const histogram = d3.bin()
        .value(d => d.age)
        .domain(x.domain())
        .thresholds(x.ticks(10));

    const bins = histogram(data);

    const y = d3.scaleLinear()
        .range([height, 0])
        .domain([0, d3.max(bins, d => d.length)]);

    svg.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(x))
        .attr('class', 'axis');

    svg.append('g')
        .call(d3.axisLeft(y))
        .attr('class', 'axis');

    // Area generator for smooth curve
    const area = d3.area()
        .x(d => x((d.x0 + d.x1) / 2))
        .y0(height)
        .y1(d => y(d.length))
        .curve(d3.curveCatmullRom);

    svg.append('path')
        .datum(bins)
        .attr('fill', colors.accent)
        .attr('fill-opacity', 0.3)
        .attr('stroke', colors.accent)
        .attr('stroke-width', 2)
        .attr('d', area)
        .attr('id', 'age-area-path');

    // Animate path with AnimeJS
    const path = document.querySelector('#age-area-path');
    if (path) {
        const length = path.getTotalLength();
        // Clear previous dasharray/offset to animate
        d3.select('#age-area-path')
            .attr('stroke-dasharray', length)
            .attr('stroke-dashoffset', length)
            .transition()
            .duration(2000)
            .ease(d3.easeCubicOut)
            .attr('stroke-dashoffset', 0);
    }
}

function renderSexChart(data) {
    // Simple bar chart for Average Charges by Sex
    const container = document.getElementById('sex-container');
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;

    const svg = d3.select('#sex-chart')
        .append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    const sexGroups = d3.groups(data, d => d.sex);
    const chartData = sexGroups.map(group => ({
        sex: group[0],
        value: d3.mean(group[1], d => d.charges)
    }));

    const x = d3.scaleBand()
        .range([0, width])
        .domain(chartData.map(d => d.sex))
        .padding(0.4);

    const y = d3.scaleLinear()
        .domain([0, d3.max(chartData, d => d.value)])
        .range([height, 0]);

    svg.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(x))
        .attr('class', 'axis')
        .selectAll('text')
        .style('text-transform', 'capitalize');

    svg.append('g')
        .call(d3.axisLeft(y).tickFormat(d3.format('$~s')))
        .attr('class', 'axis');

    svg.selectAll('rect')
        .data(chartData)
        .enter()
        .append('rect')
        .attr('x', d => x(d.sex))
        .attr('y', height) // start at bottom
        .attr('width', x.bandwidth())
        .attr('height', 0) // start with height 0
        .attr('fill', d => d.sex === 'male' ? colors.male : colors.female)
        .attr('rx', 4)
        .transition()
        .duration(1000)
        .attr('y', d => y(d.value))
        .attr('height', d => height - y(d.value));
}

function renderSmokerChart(data) {
    const container = document.getElementById('smoker-chart');
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;

    const svg = d3.select('#smoker-chart')
        .append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    const smokerGroups = d3.groups(data, d => d.smoker);
    const chartData = smokerGroups.map(group => ({
        smoker: group[0] === 'yes' ? 'Smoker' : 'Non-Smoker',
        value: d3.mean(group[1], d => d.charges),
        color: group[0] === 'yes' ? colors.smoker : colors.nonSmoker
    }));

    // Horizontal Bar Chart
    const y = d3.scaleBand()
        .range([0, height])
        .domain(chartData.map(d => d.smoker))
        .padding(0.4);

    const x = d3.scaleLinear()
        .domain([0, d3.max(chartData, d => d.value)])
        .range([0, width]);

    svg.append('g')
        .call(d3.axisLeft(y))
        .attr('class', 'axis');

    svg.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(x).ticks(5).tickFormat(d3.format('$~s')))
        .attr('class', 'axis');

    svg.selectAll('rect')
        .data(chartData)
        .enter()
        .append('rect')
        .attr('y', d => y(d.smoker))
        .attr('x', 0)
        .attr('height', y.bandwidth())
        .attr('width', 0)
        .attr('fill', d => d.color)
        .attr('rx', 4)
        .transition()
        .duration(1000)
        .delay(200)
        .attr('width', d => x(d.value));
}
