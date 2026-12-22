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
import { Bench, initial } from "./Bench";
import Signal from "./Signal";
import Assembly, { Signature } from "./Assembly";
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
              <Link href="/playground">
                Try the lab <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
      <a href="#assembly" className="storylink">
        <ArrowDown size={15} /> Scroll to assemble
      </a>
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
      <Assembly />
      <section className="wrap shelf" id="builds">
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
      <section className="wrap labfeature">
        <div>
          <div className="tag">
            <i /> Live playground
          </div>
          <h2>
            See the circuit
            <br />
            in action<span>.</span>
          </h2>
          <p>
            Change a resistor, trace an echo or watch a robot follow a track.
            Try six experiments in your browser.
          </p>
          <div className="actions">
            <Link href="/playground">
              Open playground <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
        <Link
          className="previewtrack"
          href="/playground?mode=Robot"
          aria-label="Try line following"
        >
          <Bench e={{ ...initial, mode: "Robot" }} />
          <span>04 / LINE FOLLOWER ↗</span>
        </Link>
      </section>
      <section className="wrap shelf" id="process">
        <h2>
          How it works<span>.</span>
        </h2>
        <div className="steps">
          <div className="trace" aria-hidden />
        </div>
        <div className="steps real">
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
      <Signature />
      <section className="wrap brief">
        <h2>
          Have your own idea<span>?</span>
        </h2>
        <Link href="/builder">
          Plan a custom build <ArrowUpRight />
        </Link>
      </section>
    </>
  );
}
