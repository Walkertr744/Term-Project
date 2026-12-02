let currentPage = 1;
let totalPages = 1;

function calculatePriority(job) {

    if (job.hot_job) {
        return '🔥 HOT';
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(job.due_date);
    dueDate.setHours(0, 0, 0, 0);

    const daysRemaining = Math.ceil(
        (dueDate - today) / (1000 * 60 * 60 * 24)
    );

    if (daysRemaining <= 3) {
        return 'Critical';
    }
    else if (daysRemaining <= 7) {
        return 'High';
    }
    else if (daysRemaining <= 14) {
        return 'Medium';
    }
    else {
        return 'Low';
    }
}

function displayJobs(jobs) {

    const tableBody = document.getElementById('jobs-table-body');

    tableBody.innerHTML = '';

    jobs.forEach(job => {

        const priority = calculatePriority(job);

        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${job.job_number}</td>
            <td>${job.part_number}</td>
            <td>${job.quantity}</td>
            <td>${job.revision_level}</td>
            <td>${job.start_date?.split('T')[0] || ''}</td>
            <td>${job.due_date?.split('T')[0] || ''}</td>
            <td>
                <span class="priority-badge ${priority.toLowerCase()}">
                    ${priority}
                </span>
            </td>
            <td>
                <span class="status-badge ${job.status.toLowerCase().replaceAll(' ', '-')}">
                ${job.status}
                </span>
            </td>
            <td>
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </td>
        `;

        tableBody.appendChild(row);

    });
}

document.getElementById('previous-page').addEventListener('click', () => {

    if (currentPage > 1) {
        loadJobs(currentPage - 1);
    }

});

document.getElementById('next-page').addEventListener('click', () => {

    if (currentPage < totalPages) {
        loadJobs(currentPage + 1);
    }

});

async function loadJobs(page = 1) {
    try {
        const response = await fetch(`/api/jobs?page=${page}`);

        if (!response.ok) {
            throw new Error('Failed to load jobs');
        }

        const data = await response.json();

        displayJobs(data.jobs);

        currentPage = data.currentPage;
        totalPages = data.totalPages;

        document.getElementById('page-info').textContent =`Page ${currentPage} of ${totalPages}`;

        document.getElementById('previous-page').disabled = currentPage === 1;

        document.getElementById('next-page').disabled = currentPage >= totalPages;
        } 
        
        catch (error) {
            console.error('Error loading jobs:', error.message);
        }
    }

loadJobs();