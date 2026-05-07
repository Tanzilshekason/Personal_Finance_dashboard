You are a senior QA engineer. Review the entire codebase and test each KPI listed below against the running application at `http://localhost:3000`.

 

For each KPI run the appropriate verification and respond ONLY with:
- ✅ PASS — KPI number and title
- ❌ FAIL — KPI number, title, and one line reason why it failed

At the end give a summary:
- Total passed
- Total failed
- List of failed KPI numbers only for quick reference

 

### KPIs to verify:

#### 🔐 User Management & Authentication
| 1 | User can register with email and password | Create a new account via UI; confirm success redirect/message. |
| 2 | Registered user can log in successfully | Log in with created credentials; session established. |
| 3 | Invalid login credentials are rejected with appropriate error | Attempt login with wrong password; see error message. |
| 4 | Session persists after browser restart | Close and reopen browser; user remains logged in. |
| 5 | User can log out and session is terminated | Click logout; attempt to access dashboard; redirected to login. |
| 6 | Password is stored hashed (not plaintext) | Inspect database; password column contains bcrypt hash or similar. |

 

### 💰 Transaction Management
| 7 | User can manually add income/expense transaction with date, amount, category, description | Submit transaction form; appears in ledger. |
| 8 | Amount is required and can be positive (income) or negative (expense) | Submit missing amount; validation error shown. |
| 9 | User can categorize transactions (Food, Rent, Salary, etc.) | Select category; saved correctly. |
| 10 | User can edit/delete transactions | Modify transaction, save; changes reflected. |
| 11 | Transactions displayed in reverse chronological order | Create multiple transactions; newest appears first. |
| 12 | Bulk import from CSV (optional) | Upload CSV; transactions imported. |

 

### 📊 Dashboard & Analytics
| 13 | Dashboard shows current balance, income vs expenses this month | View dashboard; calculations correct. |
| 14 | Pie chart shows spending by category | View chart; categories visualized. |
| 15 | Line chart shows income/expense trends over time | View trend chart; data plotted correctly. |
| 16 | Monthly budget setting per category | Set budget; appears in dashboard. |
| 17 | Alerts when category spending exceeds budget | Exceed budget; visual warning appears. |
| 18 | Net worth tracking (assets minus liabilities) | Enter assets/liabilities; net worth calculated. |

 

### 🏦 Account Management
| 19 | User can create multiple accounts (Cash, Bank, Credit Card) | Create account; appears in account list. |
| 20 | Transactions assigned to specific account | Assign transaction to account; balance updates. |
| 21 | Account balance calculated from transactions | View account; balance matches sum of transactions. |
| 22 | Transfer between accounts recorded as two transactions | Create transfer; both debit and credit created. |

 

### 📈 Reports & Export
| 23 | User can generate monthly expense report | Generate report; PDF/CSV with all transactions. |
| 24 | Report can be filtered by date range, category, account | Apply filters; report includes only filtered data. |
| 25 | Export all transactions as CSV | Click export; CSV file downloads. |
| 26 | Tax summary report (income vs deductible expenses) | Generate tax report; totals calculated. |


 
### 🔒 Security & Privacy
| 27 | All financial data encrypted at rest | Inspect database; sensitive fields encrypted. |
| 28 | No external financial API connections (fully self‑contained) | Verify no outgoing calls to banks/third parties. |
| 29 | Data backup/export functionality | Export all data; backup file created. |


### 📱 Responsive Design
| 30 | Dashboard charts adapt to mobile screen size | Resize to mobile; charts readable. |
| 31 | Transaction entry form mobile‑friendly | Enter transaction on mobile; form usable. |
| 32 | Touch‑friendly navigation | Tap buttons/links on mobile; they work. |


### 🐳 Docker & Deployment
| 33 | `docker-compose up` builds and starts the application without errors | Run command; observe successful container startup. |
| 34 | Application is accessible at `http://localhost:3000` | Open browser to URL; login page loads. |
| 35 | Database file persists in a Docker volume/mount | Stop and restart container; previously entered data remains. |
| 36 | All application features work inside the Docker container | Perform a smoke test (add transaction, view charts, generate report). |


### 🧪 Testing & Documentation
| 37 | Unit test exists for balance calculation | Check test suite; run tests; verify pass. |
| 38 | Unit test exists for budget alert logic | Check test suite; run tests; verify pass. |
| 39 | Unit test exists for transaction validation | Check test suite; run tests; verify pass. |
| 40 | All unit tests pass | Run test command; observe all green. |
| 41 | README.md contains clear Docker setup instructions | Read README; follow steps; app starts without guesswork. |
| 42 | API endpoints are documented (in README or separate file) | Locate documentation; contains list of endpoints and example payloads. |



