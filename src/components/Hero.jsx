import "./Hero.css";

export default function Hero() {
  return (
    <section className="hero">
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="eyebrow">AI-powered product copy</p>
          <h1 className="hero__title">
            Write it once.
            <br />
            Sell it everywhere.
          </h1>
          <p className="hero__subtitle">
            Enter the product name, key ingredients, weight, and a brief
            feature list, and ProductScribe turns them into a polished,
            SEO-friendly description — ready for your shop, your marketplace
            listing, or your next social post.
          </p>
          <div className="hero__actions">
            <a href="#start" className="btn btn-primary">
              Start writing — it's free
            </a>
            <a href="#how-it-works" className="btn btn-ghost">
              See how it works
            </a>
          </div>
        </div>

        <div className="hero__demo" aria-hidden="true">
          <div className="demo-card demo-card--raw">
            <span className="demo-card__label">Your inputs</span>
            <p className="demo-card__text">
              Cold-Pressed Mustard Oil · 1L bottle · 100% mustard seeds, no
              additives · cold-pressed, unrefined, rich aroma
            </p>
          </div>

          <div className="demo-arrow">
            <svg viewBox="0 0 24 40" width="24" height="40">
              <path
                d="M12 0v34M3 27l9 9 9-9"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="demo-card demo-card--polished">
            <span className="demo-card__label demo-card__label--accent">
              ProductScribe output
            </span>
            <h3 className="demo-card__title">Cold-Pressed Mustard Oil</h3>
            <p className="demo-card__text">
              Pressed the traditional way from 100% mustard seeds with no
              additives, this 1L bottle keeps its sharp, rich aroma and
              unrefined character intact — the way your kitchen remembers it.
            </p>
            <span className="demo-card__tag">Tone: Traditional</span>
          </div>
        </div>
      </div>
    </section>
  );
}