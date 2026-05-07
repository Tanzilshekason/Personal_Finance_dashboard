# Personal Finance Dashboard

A full-stack personal finance management application built with Django REST Framework backend and React/TypeScript frontend, following strict Test-Driven Development (TDD) methodology.

## 🚀 Features

### MVP Features (Implemented)
- **User Authentication**: Registration, login, logout with JWT tokens
- **Account Management**: Create, read, update, delete financial accounts
- **Transaction Management**: Record income and expenses with categories
- **Fund Transfers**: Transfer money between accounts
- **Dashboard**: Financial summary, category spending charts, income/expense trends
- **Budget Management**: Set monthly budgets with alert notifications
- **Reports**: Net worth calculation, financial reports, tax summaries
- **Data Export/Import**: CSV export/import for transactions
- **Responsive UI**: Mobile-friendly interface with Tailwind CSS

### Technology Stack

#### Backend
- **Framework**: Django 5.0 + Django REST Framework
- **Database**: MySQL
- **Authentication**: JWT with SimpleJWT (token blacklisting)
- **Testing**: pytest with comprehensive test coverage
- **API Documentation**: OpenAPI/Swagger (via DRF Spectacular)

#### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Query for server state
- **Routing**: React Router DOM
- **Charts**: Recharts for data visualization
- **HTTP Client**: Axios with interceptors

#### DevOps
- **Containerization**: Docker & Docker Compose
- **Database**: MySQL 8.0
- **Reverse Proxy**: Nginx (production)

## 📁 Project Structure

```
Finance_dashboard/
├── Ai-agents/                    # Project documentation and specifications
│   ├── prd.md                    # Product Requirements Document
│   ├── project-scope.md          # Project scope and boundaries
│   ├── features.md               # Feature specifications
│   ├── tdd.md                    # TDD test specifications
│   ├── execution-plan.md         # Development execution plan
│   ├── api-endpoints.md          # Complete API documentation
│   └── personas/                 # AI persona definitions
├── backend/                      # Django backend
│   ├── finance_dashboard/        # Django project
│   ├── apps/                     # Modular Django apps
│   │   ├── auth/                 # Authentication app
│   │   ├── accounts/             # Account management
│   │   ├── transactions/         # Transaction management
│   │   ├── dashboard/            # Dashboard and charts
│   │   ├── budgets/              # Budget management
│   │   └── reports/              # Reports and exports
│   ├── conftest.py               # pytest configuration
│   └── manage.py                 # Django management script
├── frontend/                     # React frontend
│   ├── src/
│   │   ├── components/           # Reusable components
│   │   ├── pages/                # Page components
│   │   ├── services/             # API service layer
│   │   ├── hooks/                # Custom React hooks
│   │   ├── types/                # TypeScript definitions
│   │   └── tests/                # Frontend tests
│   ├── package.json              # Frontend dependencies
│   └── vite.config.ts            # Vite configuration
├── docker-compose.yml            # Docker Compose configuration
├── Dockerfile                    # Backend Dockerfile
├── Dockerfile.frontend           # Frontend Dockerfile
├── nginx/                        # Nginx configuration
├── .env.example                  # Environment variables template
└── README.md                     # This file
```

## 🛠️ Installation & Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- MySQL 8.0+
- Docker & Docker Compose (optional)

### Local Development Setup

#### 1. Clone the repository
```bash
git clone <repository-url>
cd Finance_dashboard
```

#### 2. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run development server
python manage.py runserver
```

#### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

#### 4. Database Setup
```sql
-- Create MySQL database
CREATE DATABASE finance_dashboard CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Docker Setup (Recommended)
```bash
# Copy environment file
cp .env.example .env

# Build and start containers
docker-compose up --build

# The application will be available at:
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# Admin panel: http://localhost:8000/admin
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm test
```

### Test Coverage
- Backend: 95%+ test coverage (pytest)
- Frontend: Component testing with Vitest
- TDD Methodology: All features developed using RED-GREEN-REFACTOR cycle

## 📡 API Documentation

Complete API documentation is available at:
- Swagger UI: `http://localhost:8000/api/schema/swagger-ui/`
- ReDoc: `http://localhost:8000/api/schema/redoc/`

For detailed endpoint documentation, see [Ai-agents/api-endpoints.md](Ai-agents/api-endpoints.md)

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
DEBUG=True
SECRET_KEY=your-secret-key-here
DATABASE_URL=mysql://user:password@localhost:3306/finance_dashboard
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

#### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:8000
```

## 🐳 Docker Deployment

### Production Deployment
```bash
# Build and deploy
docker-compose -f docker-compose.prod.yml up --build -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Stop services
docker-compose -f docker-compose.prod.yml down
```

### Docker Services
- **backend**: Django application (port 8000)
- **frontend**: React application (port 3000)
- **db**: MySQL database (port 3306)
- **nginx**: Reverse proxy (port 80)

## 📊 Database Schema

### Core Models
- **User**: Custom user model with email authentication
- **Account**: Financial accounts (CASH, BANK, CREDIT)
- **Transaction**: Income/expense transactions with categories
- **Budget**: Monthly budgets per category
- **AssetLiability**: Assets and liabilities for net worth calculation

### Relationships
- User has many Accounts
- Account has many Transactions
- User has many Budgets (monthly)
- User has many Assets/Liabilities

## 🔐 Security Features

- JWT authentication with token blacklisting
- Password hashing with bcrypt
- CSRF protection
- CORS configuration
- SQL injection prevention (ORM)
- XSS protection
- Rate limiting
- Secure headers

## 📈 Performance Optimizations

- Database indexing on frequently queried fields
- Query optimization with select_related and prefetch_related
- Pagination for large datasets
- Caching for dashboard data
- Frontend code splitting
- Image optimization

## 🚢 Deployment

### Heroku
```bash
# Backend deployment
heroku create finance-dashboard-api
heroku addons:create cleardb:ignite
git push heroku main

# Frontend deployment (Netlify/Vercel)
npm run build
# Deploy build/ directory
```

### AWS (ECS/EKS)
- Containerized deployment with ECS
- RDS for MySQL database
- S3 for static files
- CloudFront for CDN

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TDD methodology (write tests first)
- Maintain 90%+ test coverage
- Use TypeScript for frontend code
- Follow Django best practices
- Write comprehensive documentation

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Django REST Framework team
- React and Vite teams
- Tailwind CSS for utility-first styling
- Recharts for charting library
- All open-source contributors

## 📞 Support

For support, please:
1. Check the [documentation](Ai-agents/)
2. Open an issue on GitHub
3. Contact the development team

---

**Built with using TDD methodology**