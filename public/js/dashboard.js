let currentPage = 1;
let totalPages = 1;
let selectedJobId = null;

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

function openEditJob(job) {

    selectedJobId = job.id;

    // Locked fields
    document.getElementById('edit-job-number').value = job.job_number;
    document.getElementById('edit-part-number').value = job.part_number;
    document.getElementById('edit-revision').value = job.revision_level;
    document.getElementById('edit-start-date').value =
        job.start_date.split('T')[0];

    // Editable fields
    document.getElementById('edit-quantity').value = job.quantity;
    document.getElementById('edit-due-date').value =
        job.due_date.split('T')[0];
    document.getElementById('edit-status').value = job.status;
    document.getElementById('edit-hot-job-checkbox').checked = job.hot_job;

    // Show the modal
    document.getElementById('edit-job-modal').style.display = 'flex';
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
    <td>${job.start_date?.split('T')[0] || ''}</td>
    <td>${job.due_date?.split('T')[0] || ''}</td>
    <td>${job.revision_level}</td>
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
        
        row.querySelector('.edit-btn').addEventListener('click', function() {
            openEditJob(job);
        });

        row.querySelector('.delete-btn').addEventListener('click', function() {
            deleteProductionJob(job);
        });
        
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

document.getElementById('logout-button').addEventListener('click', async function(event) {

    event.preventDefault();

    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'same-origin'
        });

        if (!response.ok) {
            throw new Error('Logout failed.');
        }

        window.location.href = '/';

    } catch (error) {
        console.error('Logout error:', error.message);
        alert('Unable to log out. Please try again.');
    }

});

const addJobButton = document.getElementById('add-job-button');
const addJobModal = document.getElementById('job-modal');

addJobButton.addEventListener('click', function() {
    addJobModal.style.display = 'flex';
});

document.getElementById('close-add-job').addEventListener('click', function() {
    addJobModal.style.display = 'none';
});

document.getElementById('close-modal').addEventListener('click', function() {
    addJobModal.style.display = 'none';
});

document.getElementById('add-job-form').addEventListener('submit', async function(event) {

    event.preventDefault();

    const newJob = {
        job_number: document.getElementById('job-number').value,
        part_number: document.getElementById('part-number').value,
        quantity: Number(document.getElementById('quantity').value),
        revision_level: document.getElementById('revision').value,
        start_date: document.getElementById('start-date').value,
        due_date: document.getElementById('due-date').value,
        status: document.getElementById('job-status').value,
        hot_job: document.getElementById('hot-job').checked
    };

    try {
        const response = await fetch('/api/jobs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin',
            body: JSON.stringify(newJob)
        });

        const data = await response.json();
        console.log('POST status:', response.status);
        console.log('POST response:', data);
        
        if (!response.ok) {
            alert(data.error || 'Failed to create job.');
            return;
        }

        alert('Production job created successfully!');

        document.getElementById('add-job-form').reset();
        document.getElementById('job-modal').style.display = 'none';

        loadJobs(1);

    } catch (error) {
        console.error('Error creating job:', error.message);
        alert('Unable to create production job.');
    }
});

document.getElementById('close-edit-job').addEventListener('click', function() {
    document.getElementById('edit-job-modal').style.display = 'none';
    selectedJobId = null;
});

document.getElementById('cancel-edit-job').addEventListener('click', function() {
    document.getElementById('edit-job-modal').style.display = 'none';
    selectedJobId = null;
});


document.getElementById('edit-job-form').addEventListener('submit', async function(event) {

    event.preventDefault();

    if (selectedJobId === null) {
        return;
    }

    const updatedJob = {
        quantity: Number(document.getElementById('edit-quantity').value),
        due_date: document.getElementById('edit-due-date').value,
        status: document.getElementById('edit-status').value,
        hot_job: document.getElementById('edit-hot-job-checkbox').checked
    };

    try {
        const response = await fetch(`/api/jobs/${selectedJobId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin',
            body: JSON.stringify(updatedJob)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || 'Failed to update job.');
            return;
        }

        alert('Production job updated successfully!');

        document.getElementById('edit-job-modal').style.display = 'none';

        selectedJobId = null;

        loadJobs(currentPage);

    } catch (error) {
        console.error('Error updating job:', error.message);
        alert('Unable to update production job.');
    }
});


async function deleteProductionJob(job) {

    const confirmed = confirm(
        `Are you sure you want to permanently delete Job ${job.job_number}?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`/api/jobs/${job.id}`, {
            method: 'DELETE',
            credentials: 'same-origin'
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || 'Failed to delete job.');
            return;
        }

        alert('Production job deleted successfully!');

        loadJobs(currentPage);

    } catch (error) {
        console.error('Error deleting job:', error.message);
        alert('Unable to delete production job.');
    }
}
