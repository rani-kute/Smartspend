# SmartSpend – Smart Expense Manager

SmartSpend is a full-stack expense management web application built using Python, Django, HTML, CSS, and JavaScript.

## Features

- User Registration and Login
- Secure Token-Based Authentication
- Add, Edit, and Delete Transactions
- Income and Expense Tracking
- Dashboard with Financial Summary
- Monthly Budget Planner
- Category-wise Expense Analytics
- Monthly Expense Charts
- Rule-Based Smart Spending Suggestions
- Responsive Design for Mobile, Tablet, and Desktop

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript
- Chart.js

**Backend**
- Python
- Django
- Django REST Framework
- SQLite
- Token Authentication

## Project Structure

```text
SmartSpend/
├── config/
├── expenses/
├── frontend/
│   ├── css/
│   ├── js/
│   └── assests/
├── venv/
├── .gitignore
├── manage.py
└── README.md
```

## How to Run Locally

1. Clone the repository.
2. Create and activate a virtual environment.
3. Install dependencies:

```bash
pip install django djangorestframework django-cors-headers
```

4. Run migrations:

```bash
python manage.py migrate
```

5. Start the Django server:

```bash
python manage.py runserver
```

6. Open the frontend using VS Code Live Server.

## Smart Suggestions

SmartSpend provides rule-based spending insights using monthly expense and budget data. It helps users understand their spending patterns and manage their budgets.

## Project Status

Developed as a Full Stack Web Development Project.