
<div align="center">

# 🛒 ShopCore

A MERN e-commerce project with a storefront and an admin dashboard.

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Redux](https://img.shields.io/badge/Redux-764ABC?style=flat-square&logo=redux&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white)
![Razorpay](https://img.shields.io/badge/Razorpay-02042B?style=flat-square&logo=razorpay&logoColor=white)

---

**[Overview](#-overview) · [Features](#-key-features) · [Tech Stack](#-technology-stack) · [Architecture](#-system-architecture) · [Installation](#-getting-started) · [API](#-api-overview)**

</div>

---

## 📖 Overview

The storefront includes a searchable product catalog, cart, wishlist, checkout, and order tracking. The admin dashboard handles products, stock, coupons, orders, customers, and reviews.

The React frontend calls an Express API backed by MongoDB. ShopCore uses Cloudinary for catalog images, Razorpay for online payments, and SMTP for account emails.
---

## Preview

**Storefront**

![ShopCore storefront with featured photography and category links](docs/screenshots/storefront.webp)

**Admin dashboard (sample data)**

![ShopCore admin dashboard showing totals, recent orders, and the latest products](docs/screenshots/admin-dashboard.webp)

## ✨ Key Features

### 🛍️ Customer Experience

| Feature | Description |
| :--- | :--- |
| 🔐 Authentication | User registration, login, and account access |
| 👤 User Profile | View account details and change your password |
| 🔍 Product Discovery | Browse and explore available products |
| 🏷️ Product Categories | Organized product catalog |
| 🛒 Shopping Cart | Add, update, and remove cart items |
| ❤️ Wishlist | Save favorite products for future purchases |
| 📍 Address Management | Manage shipping and delivery addresses |
| 🎟️ Coupons | Apply promotional discounts during checkout |
| 💳 Online Payments | Razorpay payment gateway integration |
| 📦 Order Management | Place orders and access order history |
| ⭐ Reviews & Ratings | Product feedback and rating functionality |
| 📱 Responsive Design | Optimized experience across device sizes |

### 🛡️ Administration & Store Management

| Feature | Description |
| :--- | :--- |
| 🔑 Admin Authorization | Role-based access to administrative operations |
| 📦 Product Management | Create, update, and delete products |
| 🗂️ Category Management | Organize and maintain product categories |
| 📊 Inventory Management | Manage product stock and availability |
| 🖼️ Media Management | Upload and manage product images |
| 🎫 Coupon Management | Manage promotional offers and discounts |
| 🚚 Order Administration | Manage customer orders and order status |

---

## 🛠 Technology Stack

<table>
<tr>
<td valign="top" width="50%">

### Frontend

- React.js
- Vite
- JavaScript (ES6+)
- Tailwind CSS
- Redux
- REST API Integration

</td>
<td valign="top" width="50%">

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- RESTful API Architecture

</td>
</tr>

<tr>
<td valign="top" width="50%">

### Third-Party Services

- MongoDB Atlas
- Cloudinary
- Razorpay
- Nodemailer

</td>
<td valign="top" width="50%">

### Development Tools

- Git & GitHub
- Visual Studio Code
- npm
- Environment Variables
- API Testing Tools

</td>
</tr>
</table>

---

## 🏗 System Architecture

ShopCore follows a client-server architecture with a modular backend and dedicated external service integrations.

```mermaid
flowchart TD
    A["Customer / Administrator"] --> B["React + Vite Frontend"]
    B <-->|REST API / JSON| C["Node.js + Express.js"]
    C --> D["Authentication & Middleware"]
    D --> E["Routes & Controllers"]
    E --> F["Business Logic & Services"]
    F --> G[("MongoDB Atlas")]
    F --> H["Cloudinary"]
    F --> I["Razorpay"]
    F --> J["Email Service"]

    style A fill:#6366f1,color:#fff,stroke:#6366f1
    style B fill:#0891b2,color:#fff,stroke:#0891b2
    style C fill:#16a34a,color:#fff,stroke:#16a34a
    style G fill:#15803d,color:#fff,stroke:#15803d
    style H fill:#4f46e5,color:#fff,stroke:#4f46e5
    style I fill:#2563eb,color:#fff,stroke:#2563eb
```

### Architecture Highlights

- **Presentation Layer:** Responsive React-based user interface.
- **API Layer:** RESTful endpoints for client-server communication.
- **Middleware Layer:** Authentication, authorization, and request processing.
- **Business Logic Layer:** Product, cart, payment, and order operations.
- **Data Layer:** MongoDB collections managed through Mongoose.
- **Integration Layer:** External services for payments, media, and email.

---

## 📂 Project Structure

The following represents the conceptual organization of the application.

```text
ShopCore/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── store/
│   │   ├── utils/
│   │   └── admin/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🔄 Application Workflow

```mermaid
flowchart LR
    A["Browse Products"] --> B["Product Details"]
    B --> C["Add to Cart"]
    C --> D["Checkout"]
    D --> E["Shipping Address"]
    E --> F["Apply Coupon"]
    F --> G["Payment"]
    G --> H["Order Confirmation"]

    style A fill:#6366f1,color:#fff
    style G fill:#2563eb,color:#fff
    style H fill:#16a34a,color:#fff
```

---

## 💳 Payment Integration

ShopCore integrates **Razorpay** to support online payment processing.

```mermaid
sequenceDiagram
    actor Customer
    participant Frontend
    participant Backend
    participant Razorpay
    participant Database

    Customer->>Frontend: Proceed to checkout
    Frontend->>Backend: Request payment order
    Backend->>Razorpay: Create payment order
    Razorpay-->>Backend: Return payment order ID
    Backend-->>Frontend: Return checkout details
    Frontend->>Razorpay: Open payment checkout
    Customer->>Razorpay: Complete payment
    Razorpay-->>Frontend: Payment response
    Frontend->>Backend: Submit payment details
    Backend->>Backend: Verify payment signature
    Backend->>Database: Update verified order status
    Backend-->>Frontend: Order confirmation
```

The backend verifies authorization before reserving stock and confirming capture. Cash on delivery is also available.

---

## 🗄️ Database Design

ShopCore organizes application data around the following core entities.

| Entity | Responsibility |
| :--- | :--- |
| User | Customer accounts and authentication |
| Product | Product information, pricing, and inventory |
| Category | Product classification |
| Cart | Customer shopping cart |
| Wishlist | Saved products |
| Address | Customer shipping information |
| Coupon | Promotional discounts |
| Order | Order information and fulfillment status |
| Review | Product ratings and customer feedback |

### Entity Relationships

```mermaid
erDiagram
    USER ||--o{ ADDRESS : manages
    USER ||--o{ ORDER : places
    USER ||--o{ REVIEW : writes
    USER ||--o| CART : owns
    USER ||--o| WISHLIST : maintains
    CATEGORY ||--o{ PRODUCT : contains
    PRODUCT ||--o{ REVIEW : receives
    CART }o--o{ PRODUCT : contains
    WISHLIST }o--o{ PRODUCT : saves
    ORDER }o--o{ PRODUCT : includes
    COUPON o|--o{ ORDER : discounts
```

---

## 🚀 Getting Started

Use Node.js 24, npm, and a MongoDB replica set. You can use MongoDB Atlas or initialize a single-member replica set locally. Checkout, order cancellation, and review moderation use database transactions.

### 1. Install dependencies

From the repository root, run both commands.

```bash
npm --prefix backend ci
npm --prefix frontend ci
```

### 2. Configure the backend

Copy [`backend/.env.example`](backend/.env.example) to `backend/.env`. Set `MONGO_URI` and generate a unique `JWT_SECRET`. Keep `CLIENT_URL` aligned with the frontend address.

For local MongoDB, create a dedicated data directory. The repository ignores the example directory below. Start MongoDB in one terminal, then initialize the replica set with MongoDB Shell in a second terminal.

```bash
mkdir mongo-data
mongod --dbpath mongo-data --bind_ip 127.0.0.1 --replSet rs0
mongosh --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"127.0.0.1:27017"}]})'
```

Start the backend in its own terminal.

```bash
npm --prefix backend run dev
```

### 3. Start the frontend

The frontend uses `http://localhost:5000/api` by default. To use another API address, copy [`frontend/.env.example`](frontend/.env.example) to `frontend/.env` and set `VITE_API_URL`.

```bash
npm --prefix frontend run dev
```

### 4. Access the application

| Service | Local URL |
| :--- | :--- |
| Storefront | `http://localhost:5173` |
| Admin dashboard | `http://localhost:5173/admin` |
| API health check | `http://localhost:5000/api/health` |

To create an admin, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your terminal and run `node backend/scripts/createAdmin.js` from the repository root. An existing account with that email keeps its current password.

### Optional integrations

- Configure Cloudinary to upload product and category images.
- Configure SMTP to deliver verification and password-reset emails.
- For Razorpay, use test credentials and enable manual capture. ShopCore reserves stock before capturing payment. Configure `RAZORPAY_WEBHOOK_SECRET` and route `payment.authorized`, `payment.captured`, `payment.failed`, and `refund.processed` to `POST /api/checkout/payments/webhook`.

> [!IMPORTANT]
> Keep database credentials, JWT secrets, payment secrets, and private API keys in local environment files or your host's secret settings. The example environment files are safe to commit.

---


## 🔌 API Overview

The backend is organized around RESTful API modules.

| API Module | Responsibility | Access |
| :--- | :--- | :--- |
| Authentication | Registration and login | Public |
| Users | Account and profile management | Authenticated |
| Products | Product catalog and management | Public / Admin |
| Categories | Product categorization | Public / Admin |
| Cart | Shopping cart operations | Authenticated |
| Wishlist | Saved product management | Authenticated |
| Addresses | Shipping address management | Authenticated |
| Coupons | Discount validation and management | Customer / Admin |
| Payments | Payment creation and verification | Authenticated |
| Orders | Order placement and administration | Customer / Admin |
| Reviews | Product feedback and ratings | Public / Customer |

### HTTP Methods

| Method | Operation |
| :--- | :--- |
| `GET` | Retrieve resources |
| `POST` | Create resources |
| `PUT` | Replace or update resources |
| `PATCH` | Partially update resources |
| `DELETE` | Remove resources |

Refer to the backend route files for exact endpoints, request parameters, and response formats.

---

## 🔐 Security & Engineering Practices

ShopCore is designed around the following security and maintainability principles:

- JWT-based authentication.
- Role-based access control.
- Protected administrative operations.
- Environment-based secret management.
- Server-side request validation.
- Centralized error handling.
- Server-side payment verification.
- Separation of concerns.
- Modular controllers, routes, and services.
- Reusable frontend components.

---

## 🧪 Testing Strategy

```bash
npm --prefix backend test
npm --prefix frontend run lint
npm --prefix frontend run build
```

To run the API integration suite, set `SHOPCORE_TEST_MONGO_URI` to a local replica-set URI such as `mongodb://127.0.0.1:27017/shopcore_test?replicaSet=rs0`, then run `npm --prefix backend run test:integration`. The suite uses a randomly named database, removes it on exit, and mocks Razorpay, Cloudinary, and SMTP.

The checks cover authentication, wishlist and cart operations, checkout totals, order retries and cancellation, payment recovery, admin permissions, review moderation, and external service integration.

---


## ☁️ Deployment

ShopCore can be deployed using the following cloud infrastructure.

| Component | Platform |
| :--- | :--- |
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Media Storage | Cloudinary |
| Payment Gateway | Razorpay |

A public launch also requires live-provider checks for payments, image uploads, and email. Post-delivery returns and refunds remain open.

---

## 🗺️ Future Enhancements

- [ ] Advanced product search and filtering
- [ ] Enhanced admin analytics dashboard
- [ ] Automated inventory alerts
- [ ] Product recommendation system
- [ ] Advanced SKU and product variant management
- [ ] Invoice generation
- [ ] Expand automated test coverage
- [ ] CI/CD pipeline
- [ ] Performance optimization and caching
- [ ] Enhanced accessibility

---

## 💡 What I Learned

Building ShopCore provided practical experience in:

- Developing full-stack applications using the MERN stack.
- Designing modular RESTful APIs.
- Modeling relational data concepts in MongoDB.
- Implementing authentication and authorization.
- Managing application state and reusable UI components.
- Integrating external payment and cloud storage services.
- Handling asynchronous operations and application errors.
- Managing environment configurations and deployment workflows.
- Using Git and GitHub for version control.

---

## 🤝 Contributing

Suggestions, improvements, and constructive feedback are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a pull request.

```bash
git checkout -b feature/your-feature
git commit -m "feat: add new functionality"
git push origin feature/your-feature
```

---

## Photo credits

The built-in storefront photographs are available under the [Unsplash License](https://unsplash.com/license).

- [Annie Spratt](https://unsplash.com/photos/a-desk-with-a-lamp-books-and-papers-on-it-1Tp_uIGDiDk) for the storefront hero.
- [Katya Azimova](https://unsplash.com/photos/stack-of-folded-cozy-sweaters-in-neutral-colors-05O5v_aBkO0) for fashion.
- [Aaron Burden](https://unsplash.com/photos/an-open-book-rests-on-a-wooden-surface-ww4zVgcOdJY) for books.
- [David Kristianto](https://unsplash.com/photos/floor-lamp-and-tan-leather-armchair-Um_dxFm30Ro) for furniture.
- [Shawn Rain](https://unsplash.com/photos/a-cell-phone-on-a-table-gl5ZWaEWC3I) for mobile.
- [Creatopy](https://unsplash.com/photos/a-pair-of-white-headphones-sitting-on-top-of-a-table-eI4dUz-AjuA) for electronics.

The Fraunces display font includes its [SIL Open Font License](frontend/public/fonts/OFL-Fraunces.txt).

---

## 👨‍💻 Developer

<div align="center">

### Abhishek Kumar Yadav

**Full-Stack Development Enthusiast | MERN Stack | Software Development**

Passionate about building practical, scalable, and user-focused web applications while continuously improving software engineering skills.

</div>
