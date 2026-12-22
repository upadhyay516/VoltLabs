import Link from "next/link";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
  Cpu,
  CircuitBoard,
  Cable,
  LayoutGrid,
  PackageCheck,
  Wrench,
  MousePointer2,
} from "lucide-react";
import ProductCard, { Product } from "./ProductCard";
import Signal from "./Signal";
export default function Store({ products }: { products: Product[] }) {
  return (
    <>
      <section className="hero">
        <Signal />
        <div className="wrap">
          <div className="copy">
            <div className="tag">
              <i /> Electronics project kits
            </div>
            <h1>
              VoltLab
              <br />
              <em>Builds.</em>
            </h1>
            <p>
              Hand-built Arduino kits, electronics projects and components for
              students and makers in India.
            </p>
            <div className="actions">
              <Link href="/products">
                Shop builds <ArrowUpRight size={20} />
              </Link>
              <a href="#process">
                How it works <ArrowDown size={17} />
              </a>
            </div>
          </div>
        </div>
      </section>
      <div className="rail">
        <div className="wrap">
          {[
            ["All builds", "", LayoutGrid],
            ["Arduino kits", "arduino", Cpu],
            ["Non-Arduino kits", "non-arduino", CircuitBoard],
            ["Accessories", "accessory", Cable],
          ].map(([name, key, Icon]: any) => (
            <Link
              key={name}
              href={"/products" + (key ? "?category=" + key : "")}
            >
              <Icon />
              {name}
              <ArrowUpRight size={16} />
            </Link>
          ))}
        </div>
      </div>
      <section className="wrap shelf">
        <div className="row">
          <h2>
            Latest builds<span>.</span>
          </h2>
          <Link href="/products">
            View all <ArrowRight size={18} />
          </Link>
        </div>
        <div className="cards">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
      <section className="wrap shelf" id="process">
        <h2>
          How it works<span>.</span>
        </h2>
        <div className="steps">
          {[
            [
              MousePointer2,
              "Pick a build",
              "Choose a project kit or find the parts you need for your own circuit.",
            ],
            [
              Wrench,
              "We build and test",
              "Our team assembles each project by hand and checks it before packing.",
            ],
            [
              PackageCheck,
              "Track your order",
              "Follow your order from the workbench to dispatch in your account.",
            ],
          ].map(([Icon, title, body]: any, i) => (
            <article key={title}>
              <Icon /> 0{i + 1}
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
