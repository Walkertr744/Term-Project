
async function loadEmployees() {

    const tableBody = document.getElementById('employees-table-body');

    try {
        const response = await fetch('/api/employees');

        if (!response.ok) {
            throw new Error('Unable to load employees.');
        }

        const employees = await response.json();

        tableBody.innerHTML = '';

        employees.forEach(employee => {

            const row = document.createElement('tr');

            const values = [
                employee.employee_number,
                employee.name,
                employee.role,
                employee.can_add_jobs ? 'Yes' : 'No',
                employee.can_add_employees ? 'Yes' : 'No'
            ];

            values.forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.appendChild(cell);
            });

            tableBody.appendChild(row);

        });

        if (employees.length === 0) {
            const row = document.createElement('tr');
            const cell = document.createElement('td');
            cell.colSpan = 5;
            cell.textContent = 'No employees found.';
            row.appendChild(cell);
            tableBody.appendChild(row);
        }

    }
    catch (error) {
        console.error('Error loading employees:', error.message);
        tableBody.innerHTML = '';

        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 5;
        cell.textContent = 'Unable to load employees.';
        row.appendChild(cell);
        tableBody.appendChild(row);
    }
}

loadEmployees();


const employeeModal = document.getElementById('employee-modal');

document.getElementById('add-employee-button').addEventListener('click', function() {
    employeeModal.style.display = 'flex';
});

document.getElementById('close-employee-modal').addEventListener('click', function() {
    employeeModal.style.display = 'none';
});

document.getElementById('cancel-employee').addEventListener('click', function() {
    employeeModal.style.display = 'none';
});


document.getElementById('add-employee-form').addEventListener('submit', async function(event) {

    event.preventDefault();

    const newEmployee = {
        employee_number: document.getElementById('employee-number').value.trim(),
        name: document.getElementById('employee-name').value.trim(),
        password: document.getElementById('employee-password').value,
        role: document.getElementById('employee-role').value,
        can_add_jobs: document.getElementById('employee-can-add-jobs').checked,
        can_add_employees: document.getElementById('employee-can-add-employees').checked
    };

    if (newEmployee.can_add_employees &&
        newEmployee.role !== 'Production Manager') {
        alert('Only Production Managers can manage employees.');
        return;
    }

    try {
        const response = await fetch('/api/employees', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin',
            body: JSON.stringify(newEmployee)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || 'Unable to create employee.');
            return;
        }

        alert('Employee created successfully!');

        document.getElementById('add-employee-form').reset();
        employeeModal.style.display = 'none';

        loadEmployees();

    }
    catch (error) {
        console.error('Error creating employee:', error.message);
        alert('Unable to create employee.');
    }

});
