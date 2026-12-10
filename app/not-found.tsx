import { Nav } from "@/components/Nav";

export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="main" className="wrap hero">
        <p className="eyebrow mono">404</p>
        <h1 style={{ fontSize: "clamp(44px, 8vw, 110px)", marginTop: 24 }}>
          Nothing <em className="it">beneath</em> this one.
        </h1>
        <p style={{ marginTop: 32 }}><a className="btn btn-solid" href="/">Back to the top</a></p>
      </main>
    </>
  );
}
