# All Market — Frontend

All Market is a multi-vendor e-commerce marketplace designed to connect independent sellers with everyday shoppers across Nigeria. The frontend provides a responsive shopping experience, dedicated dashboards for buyers and sellers, and a super administrator interface for marketplace moderation and management.

The application is built with React, Vite, Redux Toolkit, Tailwind CSS and Axios. It communicates with a Node.js/Express REST API backed by MongoDB. Product images are processed and stored in Cloudinary by the backend.

> **Project status:** Core features have been implemented and tested locally. Production deployment and live verification are in progress. Online payments are intentionally not integrated yet; cash on delivery is currently supported.

## Features

### Buyers

- Browse approved products and individual seller storefronts without signing in.
- Search, filter and sort products by category, price and rating.
- Register, sign in and access a personalized buyer dashboard.
- Add products to the shopping cart or wishlist.
- Choose delivery locations and dates during checkout.
- Place cash-on-delivery orders and track their progress.
- Confirm receipt of orders or report delivery issues.
- Write, edit and manage reviews for products from completed orders.
- Receive notifications and manage account settings.

### Sellers

- Register as a seller and create a public storefront with a unique URL.
- Configure delivery states, fees and available delivery days.
- Create and edit products with up to five images per listing.
- Track product approval, rejection and suspension statuses.
- Manage customer orders, rejection reasons and delivery progress.
- View product performance, units sold, completed order value and customer ratings.
- Receive order, review and product moderation notifications.

### Super administrators

- View platform analytics and marketplace statistics.
- Approve, reject or suspend product listings.
- View users, suspend accounts or reactivate them.
- Monitor marketplace orders and resolve delivery disputes.
- Receive notifications about pending products and order disputes.

### Shared functionality

- Responsive layouts for mobile, tablet and desktop.
- Light and dark themes with a saved user preference.
- Reusable navigation, footer, product and notification components.
- Role-based routes, loading indicators, validation and error states.
- Nigerian naira (NGN) price formatting.

## Technology stack

| Technology | Purpose |
| --- | --- |
| React | Component-based user interface |
| Vite | Development server and production build tooling |
| React Router | Client-side routing and protected pages |
| Redux Toolkit | Authentication and shared application state |
| Axios | REST API requests and access-token refresh handling |
| Tailwind CSS | Responsive styling and dark mode |
| Lucide React | Interface icons |
| Node.js and Express | Backend REST API |
| MongoDB and Mongoose | User, product, shop, cart and order data |
| Cloudinary | Persistent product image storage |

## Getting started

### Prerequisites

- Node.js and npm installed (a recent LTS release compatible with both projects is recommended).
- The All Market backend running and connected to MongoDB.
- Backend Cloudinary configuration for uploading new product images.

### Install dependencies

From the repository root:

```bash
cd client
npm install
```

If a committed package lockfile is available, `npm ci` can be used for reproducible installations.

### Configure the frontend

Create a `.env.local` file in the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Only public configuration belongs in Vite environment variables. Never put JWT secrets, MongoDB connection strings or Cloudinary API secrets in the frontend environment.

### Start the development server

In the backend directory, start the API using its development script:

```bash
cd server
npm install
npm run dev
```

In a separate terminal, from the repository root:

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser (or the URL printed by Vite). The development API is expected at `http://localhost:5000/api`.

### Build the frontend

```bash
npm run build
```

The Vite build is generated in `dist/`. To inspect the production build locally, run `npm run preview` if that script is defined in the frontend package.json.

## Frontend structure

A high-level overview of the frontend organization:

```text
client/
├── src/
│   ├── app/               # Redux store configuration
│   ├── assets/            # Static images and project assets
│   ├── components/        # Shared UI and protected routes
│   ├── context/           # Theme context
│   ├── features/          # Redux slices for application features
│   ├── hooks/             # Reusable React hooks
│   ├── pages/             # Public and buyer pages
│   │   ├── seller/        # Seller dashboard and management pages
│   │   ├── admin/         # Administrator pages
│   │   └── shop/          # Public seller storefront pages
│   ├── services/          # Axios API clients and service functions
│   ├── utils/             # Shared helpers such as image URL handling
│   ├── App.jsx            # Application routes and initialization
│   ├── index.css          # Global styles
│   └── main.jsx           # React entry point
├── package.json
├── package-lock.json
├── vercel.json            # Deployment rewrites (when configured)
└── README.md
```

## Application routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/shop` | Public | Marketplace and product discovery |
| `/product/:id` | Public | Product details |
| `/shops/:slug` | Public | Individual seller storefront |
| `/login` | Public | Sign in |
| `/register` | Public | Buyer or seller registration |
| `/dashboard` | Buyer | Buyer dashboard |
| `/dashboard/orders` | Buyer | Order history and delivery confirmation |
| `/dashboard/wishlist` | Buyer | Saved products |
| `/cart` | Buyer | Shopping cart |
| `/checkout` | Buyer | Cash-on-delivery checkout |
| `/seller` | Seller | Seller dashboard |
| `/seller/setup` | Seller | Shop creation and setup |
| `/seller/products` | Seller | Product management |
| `/seller/products/new` | Seller | Create a product |
| `/seller/products/:id/edit` | Seller | Edit a product |
| `/seller/orders` | Seller | Customer order management |
| `/seller/analytics` | Seller | Business analytics |
| `/seller/settings` | Seller | Seller settings |
| `/admin` | Super admin | Administration dashboard |
| `/admin/products` | Super admin | Product moderation |
| `/admin/orders` | Super admin | Orders and dispute management |
| `/admin/users` | Super admin | User management |
| `/notifications` | Authenticated users | Notifications |
| `/settings` | Authenticated users | Account settings |

## Authentication and authorization

The frontend uses JWT access tokens and HTTP-only refresh-token cookies, with Redux Toolkit managing authentication state.

- Access tokens are kept in memory and attached to API requests as bearer tokens.
- Axios uses credential-enabled requests and a shared refresh operation to recover from expired access tokens.
- Protected routes restrict access according to the authenticated user's role: `buyer`, `seller` or `super_admin`.
- Public registration is limited to buyer and seller accounts. Super administrator accounts are provisioned separately on the backend.
- Server-side authorization remains the source of truth; frontend route guards are not a substitute for backend access control.

## Order lifecycle

1. A buyer places an order and selects an available delivery date.
2. The seller accepts or rejects the order.
3. Accepted orders move through processing and out-for-delivery stages.
4. The seller marks the order as delivered; it awaits buyer confirmation.
5. The buyer confirms receipt to complete the order, or reports a delivery issue.
6. Completed orders are eligible for verified buyer reviews. Reported disputes can be reviewed and resolved by the administrator.

Orders containing products from multiple sellers are grouped into separate seller orders at checkout. Cash-on-delivery orders are not automatically treated as verified online payments.

## Product image handling

Product listing images are validated and optimized by the backend using Multer and Sharp. New uploads are stored in Cloudinary, and the frontend receives their HTTPS URLs. The shared image URL helper also supports legacy local uploads during development.

## Deployment

The intended deployment architecture uses Vercel for the React frontend, Render for the Express API, MongoDB Atlas for the database and Cloudinary for product images.

### Vercel build settings

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Root directory | `client` (when using the combined repository) |
| Build command | `npm run build` |
| Output directory | `dist` |
| Production API URL | `/api` |

Example `client/vercel.json` with a same-origin API proxy and SPA route fallback:

```json
{
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://YOUR-BACKEND.onrender.com/api/:path*"
    },
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

Replace the placeholder with the deployed Render hostname, configure `VITE_API_URL=/api` on Vercel, and set the corresponding allowed frontend origin on the backend. The proxy is intended to support same-origin refresh-cookie requests. Verify login, session restoration, route refreshes and image loading after deployment.

## Manual testing

Before opening the application to real customers, verify:

- [ ] Buyer and seller registration, login, logout and token refresh.
- [ ] Role-based access and data isolation between accounts.
- [ ] Product creation, Cloudinary uploads and administrator moderation.
- [ ] Marketplace search, filters, cart and wishlist persistence.
- [ ] Delivery-date selection, checkout and stock availability.
- [ ] Seller fulfilment, buyer confirmation, disputes and reviews.
- [ ] Notifications, account settings and password changes.
- [ ] Responsive layout, dark mode and production route refreshes.
- [ ] Production authentication, API responses and image availability.

## Future work

- Online payment gateway integration and verified payment processing.
- Payment launch email notifications for consenting waitlist subscribers.
- Password recovery and additional account security measures.
- Continued improvements to administrative audit logging, order exception handling and deployment monitoring.

