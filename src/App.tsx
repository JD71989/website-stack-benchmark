import "./App.css";

function App() {
  return (
    <main>
      <section className="hero">
        <nav>
          <strong>GARDEN SANCTUARY</strong>
          <a href="#contact">Book a consultation</a>
        </nav>

        <div className="hero-content">
          <p className="eyebrow">PRIVATE WELLNESS · UK</p>

          <h1>
            Your garden.
            <br />
            Your sanctuary.
          </h1>

          <p className="hero-text">
            Transform your outdoor space into a private wellness retreat
            with sauna, cold plunge and beautifully considered outdoor living.
          </p>

          <a className="button" href="#contact">
            Explore your sanctuary
          </a>
        </div>
      </section>

      <section className="intro">
        <p className="eyebrow">THE IDEA</p>
        <h2>
          A better way to
          <br />
          use your garden.
        </h2>

        <p>
          Premium outdoor wellness spaces designed around your home,
          your lifestyle and the way you want to feel.
        </p>
      </section>

      <section className="packages">
        <p className="eyebrow">THE COLLECTION</p>
        <h2>Choose your sanctuary.</h2>

        <div className="cards">
          <article>
            <span>01</span>
            <h3>Essential</h3>
            <strong>From £24,995</strong>
            <p>Sauna, cold plunge and beautifully finished decking.</p>
          </article>

          <article className="featured">
            <span>02 · MOST POPULAR</span>
            <h3>Signature</h3>
            <strong>From £34,995</strong>
            <p>
              A complete garden wellness environment with premium
              materials, lighting and outdoor shower.
            </p>
          </article>

          <article>
            <span>03</span>
            <h3>Bespoke</h3>
            <strong>By consultation</strong>
            <p>
              A completely tailored wellness environment designed for
              your garden.
            </p>
          </article>
        </div>
      </section>

      <section className="process">
        <p className="eyebrow">THE PROCESS</p>
        <h2>
          From first conversation
          <br />
          to first plunge.
        </h2>

        <div className="steps">
          <div>
            <span>01</span>
            <h3>Consultation</h3>
            <p>Tell us about your garden and what you want to create.</p>
          </div>

          <div>
            <span>02</span>
            <h3>Design</h3>
            <p>We develop the right configuration for your space.</p>
          </div>

          <div>
            <span>03</span>
            <h3>Installation</h3>
            <p>Your sanctuary is supplied, installed and finished.</p>
          </div>
        </div>
      </section>

      <section className="contact" id="contact">
        <p className="eyebrow">READY WHEN YOU ARE</p>

        <h2>
          Your garden could
          <br />
          feel very different.
        </h2>

        <p>Start with a conversation about what's possible.</p>

        <a className="button light" href="mailto:hello@gardensanctuary.co.uk">
          Start your consultation
        </a>
      </section>

      <footer>
        <strong>GARDEN SANCTUARY</strong>
        <span>Premium private garden wellness.</span>
      </footer>
    </main>
  );
}

export default App;