
const loginForm = document.getElementById('login-form');

loginForm.addEventListener('submit', async function(event) {

    event.preventDefault();

    const employeeNumber =
        document.getElementById('employee-number').value;

    const password =
        document.getElementById('password').value;

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin',
            body: JSON.stringify({
                employee_number: employeeNumber,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || 'Login failed.');
            return;
        }

        window.location.href = '/dashboard.html';

    } catch (error) {
        console.error('Login error:', error.message);
        alert('Unable to connect to the server.');
    }

});
