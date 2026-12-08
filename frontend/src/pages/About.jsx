import { Link } from "react-router-dom";
import dashboardPreview from "../assets/shopcore-admin-preview.webp";
import useDocumentTitle from "../hooks/useDocumentTitle";

const features = [
  {
    title: "Storefront",
    description: "Search the catalog, browse by category, read reviews, and save favorites to a wishlist.",
  },
  {
    title: "Checkout and orders",
    description: "Manage delivery addresses, apply coupons, pay with Razorpay, and follow order updates from your account.",
  },
  {
    title: "Store management",
    description: "Manage products, stock, categories, coupons, orders, and reviews through a role-based admin dashboard.",
  },
];

export default function About() {
  useDocumentTitle("About the author and ShopCore");

  return (
    <article className="about-page" aria-labelledby="about-author">
      <header className="about-hero surface">
        <div className="about-hero-copy">
          <p className="about-kicker">About the author</p>
          <h1 id="about-author">Abhishek Kumar Yadav</h1>
          <p className="about-lead">
            I’m a Computer Science and Engineering undergraduate at BBDITM, Lucknow, and an aspiring full-stack software developer. I built ShopCore to make online commerce easier for customers and small businesses.
          </p>
          <div className="about-actions">
            <a href="#about-shopcore" className="button button-primary">Read the project story <span aria-hidden="true">↓</span></a>
            <Link to="/products" className="button">Explore the store <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <figure className="about-preview">
          <img
            src={dashboardPreview}
            width="1440"
            height="650"
            alt="ShopCore admin dashboard showing product and order totals, recent orders, and stock status"
          />
          <figcaption>ShopCore admin dashboard <span>Sample data</span></figcaption>
        </figure>
      </header>

      <div className="about-story">
        <section className="about-prose" aria-labelledby="about-shopcore">
          <h2 id="about-shopcore" className="about-heading">Why I built ShopCore</h2>
          <p>
            For a small business, updating stock, processing orders, and keeping track of customers can mean switching between several tools. ShopCore brings those tasks together in one admin dashboard and gives customers a storefront where they can browse, buy, and track their orders.
          </p>
          <p>
            I wanted hands-on experience taking a full-stack application from design to deployment. Building ShopCore taught me how to design REST APIs, model data in MongoDB, control access by role, and connect services for payments, product images, and account emails.
          </p>
        </section>

        <section className="about-stack surface panel" aria-labelledby="about-stack">
          <h2 id="about-stack" className="section-title">Technology stack</h2>
          <dl>
            <div><dt>Frontend</dt><dd>React, Vite, Redux, Tailwind CSS</dd></div>
            <div><dt>API and database</dt><dd>Node.js, Express, MongoDB</dd></div>
            <div><dt>Payments and media</dt><dd>Razorpay, Cloudinary</dd></div>
          </dl>
        </section>
      </div>

      <section aria-labelledby="about-features">
        <h2 id="about-features" className="about-heading">What ShopCore does</h2>
        <ul className="about-features">
          {features.map(({ title, description }) => (
            <li className="surface panel" key={title}>
              <h3 className="section-title">{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="about-story">
        <section className="about-prose" aria-labelledby="about-roadmap">
          <h2 id="about-roadmap" className="about-heading">What I’d build next</h2>
          <p>My goal is to make ShopCore more useful as a store grows. I’d start with features that help owners make decisions and save time.</p>
          <ul className="about-roadmap">
            <li>Sales and inventory analytics for store owners</li>
            <li>Automatic low-stock alerts</li>
            <li>Personalized product recommendations</li>
          </ul>
        </section>

        <div className="about-philosophy">
          <h2 className="about-kicker">My philosophy</h2>
          <blockquote>
            Technology is not just about writing code; it is about solving problems, creating value, and making everyday experiences better.
          </blockquote>
        </div>
      </div>
    </article>
  );
}
