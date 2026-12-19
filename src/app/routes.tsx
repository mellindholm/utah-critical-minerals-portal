import { useState, useRef, useEffect } from "react";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Compass,
  ExternalLink,
  FlaskConical,
  Gem,
  Layers3,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Menu,
  Mountain,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { Link, NavLink, Outlet, createBrowserRouter, useParams } from "react-router";
import mineralsData from "../data/minerals_v2.json";
import dnrLogo from "../assets/utah-dnr-logo.png";
import webmapScreenshot from "../assets/webmap-screenshot.png";
import utahLandscape from "../assets/pexels-matt-arellano-1239978561-23022549.jpg";
import haulTruck from "../assets/haul-truck.png";


const navItems = [
  { label: "Home", to: "/" },
  { label: "Explore the Atlas", to: "/map" },
  { label: "The Minerals", to: "/minerals" },
  { label: "Tour Mines", to: "/storymap" },
  { label: "Geology & Research", to: "/research" },
  { label: "Permitting", to: "/permitting" },
  { label: "Business", to: "/business" },
  { label: "Workforce", to: "/workforce" },
  { label: "Latest News", to: "/news", highlight: true },
];

const mineralPhotoModules = import.meta.glob(
  "../assets/minerals/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}",
  { eager: true, import: "default" }
) as Record<string, string>;

function getMineralPhoto(filename?: string, fallbackName?: string) {
  if (filename && mineralPhotoModules[`../assets/minerals/${filename}`]) {
    return mineralPhotoModules[`../assets/minerals/${filename}`];
  }

  if (fallbackName) {
    const slug = fallbackName.toLowerCase().replace(/\s+/g, "-");
    for (const ext of ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG", "WEBP"]) {
      const match = mineralPhotoModules[`../assets/minerals/${slug}.${ext}`];
      if (match) return match;
    }
  }

  return undefined;
}

type Mineral = {
  symbol: string;
  name: string;
  use: string;
  color: string;
  image?: string;
};

const minerals = [
  { symbol: "Be", name: "Beryllium", use: "Aerospace & defense", color: "#A61C1C", image: "beryllium-jameswebbtelescope.jpg" },
  { symbol: "Cu", name: "Copper", use: "Grid & electrification", color: "#A61C1C", image: "copper-wire.jpg" },
  { symbol: "U", name: "Uranium", use: "Nuclear energy", color: "#A61C1C", image: "uranium-nuclearpower.jpg" },
  { symbol: "K*", name: "Potash", use: "Fertilizer & agriculture", color: "#A61C1C", image: "potash-crop.jpg" },
  { symbol: "Li", name: "Lithium", use: "Energy storage", color: "#F5821F", image: "lithium-battery.jpg" },
  { symbol: "Re", name: "Rhenium", use: "Superalloys & jet engines", color: "#F5821F", image: "rhenium-jetengineturbine.jpg" },
];

const mineralUses: Record<string, string> = {
  // Base, industrial & energy-transition commodities
  B: "Geologic occurrences in Utah (see USGS Mineral Commodity Summaries)",
  "C*": "Metallurgical coal (past production) & graphite (no known potential)",
  "F*": "Hydrofluoric acid, aluminum, uranium, steel, glass & ceramics",
  Mg: "Lightweight aerospace/auto alloys & titanium production",
  Al: "Transportation, packaging, construction & electrical transmission",
  Si: "Critical mineral occurrence in Utah (see USGS Mineral Commodity Summaries)",
  "P*": "Ammonium phosphate fertilizers & animal feed supplements",
  Ti: "Paint pigments, aerospace components, turbines & medical uses",
  V: "High-strength steel alloys & grid-scale redox flow batteries",
  Mn: "Iron-ore refining & steel alloys",
  Co: "Jet engine superalloys, wear-resistant tools & EV batteries",
  Zn: "Known Utah resource; host mineral for byproduct indium",
  Ga: "Semiconductors, telecom, defense, fiber optics & solar",
  Ge: "Semiconductors, fiber optics, defense & solar",
  As: "Solar cell semiconductors, telecom & infrared optics",
  Zr: "Ceramics, foundry sand, refractories & nuclear reactors",
  Pd: "Automotive catalytic converters, electronics & flat-panel displays",
  Ag: "Byproduct of copper refining (anode slimes) in Utah",
  In: "Flat-panel display touchscreens (ITO) & semiconductors",
  Sn: "Solder, tinplate, alloys & touchscreen ITO coatings",
  Sb: "Flame retardants, lead-acid batteries, ammunition & semiconductors",
  Te: "Cadmium-telluride solar cells, thermoelectrics & alloys",
  "Ba*": "Oil and gas drilling fluid weighting agent & medical uses",
  Hf: "Nuclear reactors & jet engine superalloys",
  W: "Tungsten carbide cutting/drilling tools, alloys & ammunition",
  Pt: "Automotive catalytic converters, electronics & flat-panel displays",
  Pb: "Battery manufacturing (lead carbonate smelter byproduct)",
  Bi: "Pharmaceuticals (Pepto-Bismol), fusible alloys & lead alternative",

  // Rare Earth Elements & Scandium / Yttrium
  Sc: "Rare earth group: magnets, catalysts, defense & energy",
  Y: "Rare earth group: magnets, catalysts, defense & energy",
  La: "Rare earth magnets, catalysts, glass polishing & electronics",
  Ce: "Rare earth magnets, catalysts, glass polishing & electronics",
  Pr: "Rare earth magnets, alloys, energy & defense",
  Nd: "Rare earth magnets, alloys, energy & defense",
  Sm: "Rare earth magnets, catalysts, defense & energy",
  Eu: "Rare earth magnets, catalysts, defense & energy",
  Gd: "Rare earth magnets, catalysts, defense & energy",
  Tb: "Heavy rare earth oxides for permanent magnets, robotics & defense",
  Dy: "Heavy rare earth oxides for permanent magnets, robotics & defense",
  Ho: "Rare earth magnets, catalysts, defense & energy",
  Er: "Rare earth magnets, catalysts, defense & energy",
  Tm: "Rare earth magnets, catalysts, defense & energy",
  Yb: "Rare earth magnets, catalysts, defense & energy",
  Lu: "Rare earth magnets, catalysts, defense & energy",
};

function UtahMark() {
  return (
    <div
      className="brand-mark"
      style={{ width: "auto", height: "auto", background: "transparent", padding: 0 }}
    >
      <img
        src={dnrLogo}
        alt="Utah DNR Logo"
        style={{ height: "50px", width: "auto", objectFit: "contain" }}
      />
    </div>
  );
}



function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const q = query.trim().toLowerCase();

  const mineralMatches = q
    ? mineralsData.elements
      .filter(
        (el) =>
          el.name.toLowerCase().includes(q) ||
          el.symbol.toLowerCase().includes(q) ||
          (el.utahLocations ?? "").toLowerCase().includes(q) ||
          (el.summary ?? "").toLowerCase().includes(q)
      )
      .slice(0, 6)
    : [];

  const resourceMatches = q
    ? (Object.entries(pageData) as [keyof typeof pageData, (typeof pageData)[keyof typeof pageData]][]).filter(
      ([, data]) =>
        data.title.toLowerCase().includes(q) ||
        data.intro.toLowerCase().includes(q) ||
        data.items.some(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.text.toLowerCase().includes(q)
        )
    )
    : [];

  return (
    <>
      <div className="state-bar">
        <div className="shell flex items-center justify-between">
          <span>Put something here</span>
        </div>
      </div>
      <header className="site-header">
        <div className="shell header-main">
          <Link to="/" className="brand" onClick={() => setOpen(false)}>
            <UtahMark />
            <span>
              <strong style={{ fontSize: "2rem" }}>Utah Critical Minerals</strong>
            </span>
          </Link>
          <div className="header-actions">
            <button
              type="button"
              className="icon-button"
              aria-label="Search"
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen((prev) => !prev);
                setOpen(false);
              }}
            >
              {searchOpen ? <X size={20} /> : <Search size={20} />}
            </button>
            <Link className="primary-button compact" to="/map">
              Open the Atlas <ArrowRight size={16} />
            </Link>
            <button
              className="menu-button"
              aria-label="Toggle navigation"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        <nav className={`main-nav ${open ? "open" : ""}`}>
          <div className="shell nav-inner">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setOpen(false)}
                //   className={({ isActive }) => (isActive ? "active" : "")}
                // >
                //   {item.label}
                // </NavLink>
                className={({ isActive }) =>
                  [isActive ? "active" : "", item.highlight ? "nav-highlight" : ""]
                    .filter(Boolean)
                    .join(" ")
                }
              >
                {item.highlight && <span className="nav-dot" aria-hidden="true" />}
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
        {searchOpen && (
          <div className="search-panel">
            <div className="shell">
              <div className="search-input-row">
                <Search size={18} />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search this site (to search for a location on the map, use the Search tool in the Atlas)"
                />
              </div>

              {q && (
                <div className="search-results">
                  {mineralMatches.map((el) => (
                    <Link
                      key={el.symbol}
                      to={`/minerals/${encodeURIComponent(el.symbol)}`}
                      className="search-result-item"
                      onClick={() => {
                        setSearchOpen(false);
                        setQuery("");
                      }}
                    >
                      <span
                        className="search-badge"
                        style={{
                          background: el.color,
                          color: el.statusTier === "mined_processed" ? "#fff" : "#18241e",
                        }}
                      >
                        {el.symbol}
                      </span>
                      <div>
                        <strong>{el.name}</strong>
                        <small>{el.statusLabel} · {el.utahLocations}</small>
                      </div>
                      <ArrowRight size={15} />
                    </Link>
                  ))}

                  {resourceMatches.map(([key, data]) => (
                    <Link
                      key={key}
                      to={`/${key}`}
                      className="search-result-item"
                      onClick={() => {
                        setSearchOpen(false);
                        setQuery("");
                      }}
                    >
                      <span className="search-badge page-badge">{data.eyebrow}</span>
                      <div>
                        <strong>{data.title}</strong>
                        <small>{data.intro}</small>
                      </div>
                      <ArrowRight size={15} />
                    </Link>
                  ))}

                  {mineralMatches.length === 0 && resourceMatches.length === 0 && (
                    <p className="search-empty">No matching minerals or guides found for "{query}".</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>
      {/* {location.pathname !== "/" && (
        <div className="breadcrumb">
          <div className="shell">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>{navItems.find((n) => n.to === location.pathname)?.label ?? "Resource"}</span>
          </div>
        </div>
      )} */}
    </>
  );
}

function SiteFooter() {
  return (
    <footer id="footer">
      <div className="shell footer-grid">
        <div>
          <div className="brand footer-brand">
            <UtahMark />
            <span>
              <strong>Utah Critical Minerals</strong>
              <small>State of Utah</small>
            </span>
          </div>
          <p>
            A coordinated resource for mineral exploration, responsible development, research, and
            investment in Utah.
          </p>
        </div>
        <div>
          <h4>Explore</h4>
          <Link to="/map">Interactive Atlas</Link>
          <Link to="/minerals">Critical minerals</Link>
          <Link to="/research">Research</Link>
        </div>
        <div>
          <h4>Develop</h4>
          <Link to="/permitting">Permitting</Link>
          <Link to="/business">Business incentives</Link>
          <Link to="/workforce">Workforce</Link>
        </div>
        <div>
          <h4>State partners</h4>
          <a href="https://gis.utah.gov/">Utah Geospatial Resource Center</a>
          <a href="https://ogm.utah.gov/">Division of Oil, Gas and Mining</a>
          <a href="https://geology.utah.gov/">Utah Geological Survey</a>
          <a href="https://energy.utah.gov/">Office of Energy Development</a>
          <a href="https://governor.utah.gov/">Governor's Office of Economic Opportunity</a>
          <a href="https://trustlands.utah.gov/">Utah Trust Lands Administration</a>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© 2025 State of Utah</span>
        <span>Data shown in this prototype is illustrative.</span>
      </div>
    </footer>
  );
}

function Root() {
  return (
    <div className="app">
      <SiteHeader />
      <main>
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}

function HomePage() {
  return (
    <>
      <section className="hero">
        <img
          // src="/images/utah-landscape.png"
          src={utahLandscape}
          alt="Layered red rock cliffs and desert basins in Utah"
        />
        <div className="hero-shade" />
        <div className="shell hero-content">
          <div className="eyebrow light">Opportunity is in our geology</div>
          <h1>
            Minerals that move
            <br />
            the world forward.
          </h1>
          <p>
            Discover Utah's resources and clear pathways for responsible critical mineral
            development.
          </p>
          <div className="hero-actions">
            <Link to="/map" className="primary-button light-button">
              Explore Utah's Critical Mineral Atlas <ArrowRight size={18} />
            </Link>
            <Link to="/permitting" className="text-link light-link">
              Start a project <ChevronRight size={17} />
            </Link>
          </div>
        </div>
        <div className="hero-stat">
          <span>Utah has</span>
          <strong>50</strong>
          <span>
            of the 60
            <br />
            federally designated
            <br />
            critical minerals
          </span>
        </div>
      </section>

      <section className="intro section">
        <div className="shell intro-grid">
          <div>
            <div className="eyebrow">Why Utah</div>
            <h2>
              Rich in resources.
              <br />
              Ready for business.
            </h2>
          </div>
          <div className="intro-copy">
            <p>
              From the beryllium and fluorspar belts of western Utah to the uranium and rare earth districts of the Colorado Plateau, our geology holds materials essential to energy, defense, and advanced manufacturing.
            </p>
            <Link to="/research" className="text-link">
              Explore Geologic Data & Research <ArrowRight size={17} />
            </Link>
          </div>
        </div>
        <div className="shell stat-row">
          <div>
            <strong>10</strong>
            <span>Minerals currently produced</span>
          </div>
          <div>
            <strong>24</strong>
            <span>Minerals currently processed</span>
          </div>
          <div>
            <strong>50</strong>
            <span>Minerals known to occur</span>
          </div>
          <div>
            <strong>1st</strong>
            <span>Nationally in beryllium production</span>
          </div>
        </div>
      </section>
      <StoryMapBanner />
      <section className="map-feature section">
        <div className="shell map-feature-grid">
          <div className="mini-map">
            <img src={webmapScreenshot} alt="Image of the Critical Mineral Atlas" className="webmap-screenshot" />
            <div className="map-float-card">
              <Layers3 size={20} />
            </div>
          </div>
          <div className="feature-copy">
            <div className="eyebrow">Plan with confidence</div>
            <h2>See the full picture.</h2>
            <p>
              Explore mining districts, operating and historic mines, technical reports, existing
              infrastructure, watershed boundaries, restricted lands, and more in one place.
            </p>
            <ul className="check-list">
              <li>
                <Check size={17} /> Overlay mineral occurrences with environmental constraints
              </li>
              <li>
                <Check size={17} /> Identify surface and mineral ownership
              </li>
              <li>
                <Check size={17} /> Find nearby infrastructure
              </li>
            </ul>
            <Link to="/map" className="primary-button">
              Launch Interactive Critical Mineral Atlas <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <section className="pathways section">
        <div className="shell">
          <div className="section-heading">
            <div>
              <div className="eyebrow">Navigate your next step</div>
              <h2>From prospect to production.</h2>
            </div>
            <p>Practical resources for every phase of critical mineral development.</p>
          </div>
          <div className="path-grid">
            {[
              {
                icon: ShieldCheck,
                n: "01",
                title: "Permitting",
                text: "Understand state and federal reviews, requirements, and agency contacts.",
                to: "/permitting",
              },
              {
                icon: Building2,
                n: "02",
                title: "Business & incentives",
                text: "Explore tax credits, opportunity zones, financing, and site resources.",
                to: "/business",
              },
              {
                icon: Users,
                n: "03",
                title: "Workforce",
                text: "Connect with Utah's skilled workforce, universities, and training programs.",
                to: "/workforce",
              },
              {
                icon: FlaskConical,
                n: "04",
                title: "Research",
                text: "Meet the institutions advancing extraction, processing, and recovery.",
                to: "/research",
              },
            ].map((item) => (
              <Link to={item.to} className="path-card" key={item.title}>
                <span className="card-number">{item.n}</span>
                <item.icon size={27} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <ArrowRight size={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="minerals-section section">
        <div className="shell">
          <div className="section-heading">
            <div>
              <div className="eyebrow">Know the materials</div>
              <h2>Critical to modern life.</h2>
            </div>
            <Link className="text-link" to="/minerals">
              View all minerals <ArrowRight size={17} />
            </Link>
          </div>
          <div className="mineral-grid">
            {minerals.map((mineral) => {
              const photo = getMineralPhoto(mineral.image);
              const elementMatch = mineralsData.elements.find(
                (el) => el.symbol === mineral.symbol
              );
              const isLightText = elementMatch?.statusTier === "mined_processed";

              return (
                <Link
                  to={`/minerals/${encodeURIComponent(mineral.symbol)}`}
                  className="mineral-card"
                  key={mineral.name}
                >
                  <div className="mineral-card-media">
                    {photo ? (
                      <img
                        src={photo}
                        alt={`${mineral.name} mineral specimen`}
                        className="mineral-card-photo"
                      />
                    ) : (
                      <div
                        className="mineral-symbol large"
                        style={{
                          backgroundColor: mineral.color,
                          color: isLightText ? "#ffffff" : "#18241e",
                        }}
                      >
                        {mineral.symbol}
                      </div>
                    )}
                  </div>

                  <div className="mineral-card-body">
                    <div>
                      <h3>{mineral.name}</h3>
                      <p>{mineral.use}</p>
                    </div>
                    <ChevronRight size={18} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* <section className="cta-band">
        <div className="shell">
          <div>
            <span className="eyebrow light">Build in Utah</span>
            <h2>Ready to explore what's possible?</h2>
          </div>
          <Link to="/map" className="primary-button light-button">
            Start with the Atlas <ArrowRight size={17} />
          </Link>
        </div>
      </section> */}
    </>
  );
}

type MapLayer = {
  id: string;
  label: string;
  color: string;
  group: string;
};

const mapLayers: MapLayer[] = [
  { id: "ownership", label: "Surface ownership", color: "#d4b068", group: "Land & access" },
  { id: "restricted", label: "Restricted lands", color: "#658466", group: "Land & access" },
  { id: "districts", label: "Mining districts", color: "#a8634d", group: "Mineral activity" },
  { id: "active", label: "Operating mines", color: "#d4843f", group: "Mineral activity" },
  { id: "historic", label: "Historic mine locations", color: "#5d5148", group: "Mineral activity" },
  { id: "geology", label: "Geologic units", color: "#9b7864", group: "Geology" },
];

function UtahMapGraphic({
  active = mapLayers.map((l) => l.id),
  compact = false,
}: {
  active?: string[];
  compact?: boolean;
}) {
  return (
    <svg
      className="utah-map"
      viewBox="0 0 720 660"
      role="img"
      aria-label="Illustrative map of Utah mineral data"
    >
      <defs>
        <clipPath id={compact ? "utahClipSmall" : "utahClip"}>
          <path d="M186 64h267l12 80 68 7 16 399-346 31-17-517Z" />
        </clipPath>
        <pattern id="topo" width="60" height="60" patternUnits="userSpaceOnUse">
          <path
            d="M-10 25 Q15 5 35 25 T80 25M-10 50 Q15 30 35 50 T80 50"
            fill="none"
            stroke="#7f8e82"
            strokeOpacity=".18"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="720" height="660" fill="#dce2dc" />
      <g stroke="#b9c3bc" strokeWidth="1" opacity=".65">
        <path d="M0 115h720M0 220h720M0 325h720M0 430h720M0 535h720" />
        <path d="M110 0v660M235 0v660M360 0v660M485 0v660M610 0v660" />
      </g>
      <g clipPath={`url(#${compact ? "utahClipSmall" : "utahClip"})`}>
        <rect x="150" y="50" width="430" height="550" fill="#efe8d7" />
        {active.includes("ownership") && (
          <g opacity=".72">
            <path d="M190 65h145v170H188z" fill="#d7bf84" />
            <path d="M335 65h123l35 165H335z" fill="#d9d1a7" />
            <path d="M190 235h180v170H195z" fill="#c7d0af" />
            <path d="M370 230h160v180H370z" fill="#e5c695" />
            <path d="M200 405h155v175H200z" fill="#d4c7a5" />
            <path d="M355 410h195v170H355z" fill="#ceb889" />
          </g>
        )}
        {active.includes("geology") && (
          <g opacity=".43" fill="none" stroke="#9a6758" strokeWidth="18">
            <path d="M175 160Q300 240 490 160" />
            <path d="M170 330Q360 240 555 350" />
            <path d="M190 500Q340 420 550 505" />
          </g>
        )}
        {active.includes("restricted") && (
          <g fill="#608365" opacity=".75">
            <path d="m405 208 43-34 37 28-18 48-52 5z" />
            <path d="m260 425 57-36 36 30-16 61-68 8z" />
            <path d="m450 438 65-15 20 48-38 52-52-35z" />
          </g>
        )}
        {active.includes("districts") && (
          <g fill="none" stroke="#a44f3c" strokeWidth="3" strokeDasharray="8 6">
            <ellipse cx="276" cy="198" rx="52" ry="34" />
            <ellipse cx="420" cy="343" rx="63" ry="45" />
            <ellipse cx="318" cy="510" rx="48" ry="31" />
          </g>
        )}
        <rect x="145" y="45" width="430" height="555" fill="url(#topo)" />
      </g>
      <path
        d="M186 64h267l12 80 68 7 16 399-346 31-17-517Z"
        fill="none"
        stroke="#35463d"
        strokeWidth="4"
      />
      <g fill="none" stroke="#bbc4bd" strokeWidth="4">
        <path d="M212 271 520 260M354 71l8 500M203 424l332-35" />
      </g>
      {active.includes("historic") && (
        <g fill="#554c46" opacity=".85">
          {[
            [260, 160],
            [310, 285],
            [443, 280],
            [475, 400],
            [280, 470],
            [390, 520],
            [230, 360],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="5" />
          ))}
        </g>
      )}
      {active.includes("active") && (
        <g fill="#c96535" stroke="white" strokeWidth="3">
          {[
            [298, 215],
            [408, 320],
            [337, 455],
            [469, 475],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="10" />
          ))}
        </g>
      )}
      <g fill="#3d4c43" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="700">
        <text x="214" y="127">
          GREAT SALT LAKE
        </text>
        <text x="400" y="291">
          UINTA BASIN
        </text>
        <text x="250" y="552">
          COLORADO PLATEAU
        </text>
      </g>
    </svg>
  );
}
function StoryMapBanner() {
  return (
    <Link
      to="/storymap"
      // target="_blank"
      // rel="noopener noreferrer"
      className="storymap-banner"
    >
      <img
        src={haulTruck}
        alt="Ore haul truck operating in a Utah critical minerals mine"
        className="storymap-banner-img"
      />
      <div className="storymap-banner-copy">
        <span className="eyebrow light">Explore Utah's Mines</span>
        <strong>Learn how critical minerals are mined and how they power modern products</strong>
      </div>
      <span className="storymap-banner-cta">
        Open StoryMap <ExternalLink size={16} />
      </span>
    </Link>
  );
}

function StoryMapPage() {
  return (
    <div className="storymap-page-embed">
      <iframe
        title="Utah Critical Minerals Mines StoryMap"
        src="https://storymaps.arcgis.com/stories/2906f42c54e3495c89f7968590ea0852"
        allowFullScreen
      />
    </div>
  );
}
function MapPage() {
  const [isFullScreen, setIsFullScreen] = useState(false);
  const embedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onFullScreenChange = () => {
      setIsFullScreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", onFullScreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullScreenChange);
  }, []);

  const handleFullScreen = () => {
    if (embedRef.current) {
      if (!document.fullscreenElement) {
        embedRef.current.requestFullscreen();
      } else {
        document.exitFullscreen();
      }
    }
  };

  return (
    <div className="map-page">
      <Link
        to="/storymap"
        target="_blank"
        rel="noopener noreferrer"
        className="storymap-banner"
      >
        <img
          src={haulTruck}
          alt="Ore haul truck operating in a Utah critical minerals mine"
          className="storymap-banner-img"
        />
        <div className="storymap-banner-copy">
          <span className="eyebrow light">Explore Utah Mines</span>
          <strong>Learn how critical minerals are mined and how they power modern products</strong>
        </div>
        <span className="storymap-banner-cta">
          Open StoryMap <ExternalLink size={16} />
        </span>
      </Link>
      <div className="map-toolbar">
        <div className="map-toolbar-inner">
          <div>
            <span className="eyebrow">Explore Utah&apos;s potential</span>
            <h1>Utah Critical Minerals Atlas</h1>
          </div>
          <div className="map-tools">
            <button type="button" onClick={handleFullScreen}>
              <Maximize2 size={16} /> Full screen
            </button>
          </div>
        </div>
      </div>



      <div ref={embedRef} className="experience-builder-embed">
        {isFullScreen && (
          <button
            type="button"
            onClick={handleFullScreen}
            className="exit-fullscreen-btn"
          >
            ✕ Exit full screen
          </button>
        )}

        <iframe
          title="Utah Critical Minerals Atlas"
          src="https://experience.arcgis.com/experience/a6bccb886e0145848f88808d49987701"
          allowFullScreen
          allow="geolocation; fullscreen"
        />
      </div>
    </div>
  );
}

const pageData: Record<
  string,
  {
    eyebrow: string;
    title: string;
    intro: string;
    icon: typeof ShieldCheck;
    items: { title: string; text: string }[];
  }
> = {
  permitting: {
    eyebrow: "A clear path forward",
    title: "Permitting & regulatory guidance",
    intro:
      "Understand the agencies, reviews, and requirements that may apply to mineral exploration and development in Utah.",
    icon: ShieldCheck,
    items: [
      {
        title: "State permitting",
        text: "Coordinate mining, water, air quality, and reclamation requirements with Utah agencies.",
      },
      {
        title: "Federal permitting",
        text: "Navigate NEPA, BLM, Forest Service, and other federal land management processes.",
      },
      {
        title: "Exploration activities",
        text: "Learn which notices, plans, and financial assurances may apply before field work begins.",
      },
    ],
  },
  business: {
    eyebrow: "Invest in Utah",
    title: "Business incentives & infrastructure",
    intro:
      "Connect your project to Utah's competitive tax structure, strategic locations, and expanding advanced industry ecosystem.",
    icon: Building2,
    items: [
      {
        title: "Tax credits & zones",
        text: "Explore rural economic development incentives, opportunity zones, and targeted tax credits.",
      },
      {
        title: "Project financing",
        text: "Find state and regional financing programs for infrastructure and business expansion.",
      },
      {
        title: "Sites & infrastructure",
        text: "Evaluate rail, roads, power, water, and industrial sites near mineral resources.",
      },
    ],
  },
  workforce: {
    eyebrow: "Talent for the work ahead",
    title: "Workforce development",
    intro:
      "Build teams with support from Utah's universities, technical colleges, and industry-aligned training programs.",
    icon: Users,
    items: [
      {
        title: "Technical education",
        text: "Partner with Utah's technical colleges on skilled trades and custom workforce training.",
      },
      {
        title: "Higher education",
        text: "Connect with engineering, geology, metallurgy, and data science programs across the state.",
      },
      {
        title: "Employer resources",
        text: "Access recruiting, apprenticeship, and training support for new and expanding operations.",
      },
    ],
  },
  research: {
    eyebrow: "Science into solutions",
    title: "Geology, data & research",
    intro:
      "Use Utah's deep geoscience record and research network to advance exploration, processing, and mineral recovery.",
    icon: FlaskConical,
    items: [
      {
        title: "Geologic information",
        text: "Access maps, publications, samples, and datasets from the Utah Geological Survey.",
      },
      {
        title: "University research",
        text: "Discover work in direct lithium extraction, rare earth recovery, and mine waste valorization.",
      },
      {
        title: "Core & sample libraries",
        text: "Study decades of subsurface material, field records, and historic exploration data.",
      },
    ],
  },
};

function ResourcePage({ type }: { type: keyof typeof pageData }) {
  const data = pageData[type];
  const Icon = data.icon;
  return (
    <>
      <section className="page-hero">
        <div className="shell">
          <div>
            <span className="eyebrow">{data.eyebrow}</span>
            <h1>{data.title}</h1>
            <p>{data.intro}</p>
          </div>
          <div className="page-hero-icon">
            <Icon size={54} />
          </div>
        </div>
      </section>
      <section className="resource-body section">
        <div className="shell">
          <div className="resource-aside">
            <span>In this section</span>
            {data.items.map((item, i) => (
              <a href={`#section-${i}`} key={item.title}>
                {item.title}
              </a>
            ))}
          </div>
          <div className="resource-content">
            {data.items.map((item, i) => (
              <article id={`section-${i}`} key={item.title}>
                <span>0{i + 1}</span>
                <h2>{item.title}</h2>
                <p>{item.text}</p>
                <a href="#">
                  Explore resources <ArrowRight size={16} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="contact-strip">
        <div className="shell">
          <div>
            <h2>Not sure where to begin?</h2>
            <p>Connect with a state resource specialist for project-specific guidance.</p>
          </div>
          <button className="primary-button">
            Contact a specialist <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </>
  );
}
// Static (non-clickable) tiles: [atomicNumber, symbol, name, row, col, "gray" | "white"]
// "gray" = No known potential; "white" = Not a critical mineral
const INACTIVE_TILES: [number | string, string, string, number, number, "gray" | "white"][] = [
  [1, "H", "Hydrogen", 1, 1, "white"], [2, "He", "Helium", 1, 18, "white"],
  [7, "N", "Nitrogen", 2, 15, "white"], [8, "O", "Oxygen", 2, 16, "white"], [10, "Ne", "Neon", 2, 18, "white"],
  [11, "Na", "Sodium", 3, 1, "white"], [16, "S", "Sulfur", 3, 16, "white"], [17, "Cl", "Chlorine", 3, 17, "white"], [18, "Ar", "Argon", 3, 18, "white"],
  [20, "Ca", "Calcium", 4, 2, "white"], [24, "Cr", "Chromium", 4, 6, "gray"], [26, "Fe", "Iron", 4, 8, "white"], [28, "Ni", "Nickel", 4, 10, "gray"], [34, "Se", "Selenium", 4, 16, "white"], [35, "Br", "Bromine", 4, 17, "white"], [36, "Kr", "Krypton", 4, 18, "white"],
  [37, "Rb", "Rubidium", 5, 1, "gray"], [38, "Sr", "Strontium", 5, 2, "white"], [41, "Nb", "Niobium", 5, 5, "gray"], [42, "Mo", "Molybdenum", 5, 6, "white"], [43, "Tc", "Technetium", 5, 7, "white"], [44, "Ru", "Ruthenium", 5, 8, "gray"], [45, "Rh", "Rhodium", 5, 9, "gray"], [48, "Cd", "Cadmium", 5, 12, "white"], [53, "I", "Iodine", 5, 17, "white"], [54, "Xe", "Xenon", 5, 18, "white"],
  [55, "Cs", "Cesium", 6, 1, "gray"], ["57-71", "", "Lanthanides", 6, 3, "white"], [73, "Ta", "Tantalum", 6, 5, "gray"], [76, "Os", "Osmium", 6, 8, "white"], [77, "Ir", "Iridium", 6, 9, "gray"], [79, "Au", "Gold", 6, 11, "white"], [80, "Hg", "Mercury", 6, 12, "white"], [81, "Tl", "Thallium", 6, 13, "white"], [84, "Po", "Polonium", 6, 16, "white"], [85, "At", "Astatine", 6, 17, "white"], [86, "Rn", "Radon", 6, 18, "white"],
  [87, "Fr", "Francium", 7, 1, "white"], [88, "Ra", "Radium", 7, 2, "white"], ["89-103", "", "Actinides", 7, 3, "white"], [104, "Rf", "Rutherfordium", 7, 4, "white"], [105, "Db", "Dubnium", 7, 5, "white"], [106, "Sg", "Seaborgium", 7, 6, "white"], [107, "Bh", "Bohrium", 7, 7, "white"], [108, "Hs", "Hassium", 7, 8, "white"], [109, "Mt", "Meitnerium", 7, 9, "white"], [110, "Ds", "Darmstadtium", 7, 10, "white"], [111, "Rg", "Rg", 7, 11, "white"], [112, "Cn", "Cn", 7, 12, "white"], [113, "Nh", "Nihonium", 7, 13, "white"], [114, "Fl", "Flerovium", 7, 14, "white"], [115, "Mc", "Moscovium", 7, 15, "white"], [116, "Lv", "Livermorium", 7, 16, "white"], [117, "Ts", "Tennessine", 7, 17, "white"], [118, "Og", "Oganesson", 7, 18, "white"],
  [61, "Pm", "Promethium", 9, 8, "white"],
  [89, "Ac", "Actinium", 10, 4, "white"], [90, "Th", "Thorium", 10, 5, "white"], [91, "Pa", "Protactinium", 10, 6, "white"], [93, "Np", "Neptunium", 10, 8, "white"], [94, "Pu", "Plutonium", 10, 9, "white"], [95, "Am", "Americium", 10, 10, "white"], [96, "Cm", "Curium", 10, 11, "white"], [97, "Bk", "Berkelium", 10, 12, "white"], [98, "Cf", "Californium", 10, 13, "white"], [99, "Es", "Einsteinium", 10, 14, "white"], [100, "Fm", "Fermium", 10, 15, "white"], [101, "Md", "Mendelevium", 10, 16, "white"], [102, "No", "Nobelium", 10, 17, "white"], [103, "Lr", "Lawrencium", 10, 18, "white"]
];

function PeriodicTable() {
  return (
    <div className="ptable-wrap">
      <div className="ptable-header">
        <div>
          <span className="eyebrow">Utah Geological Survey</span>
          <h2>Critical Mineral Periodic Table</h2>
          <p>Select any colored critical mineral tile to view information on the mineral, including its uses and where it occurs and/or is produced in Utah.</p>
        </div>
        <div className="ptable-legend">
          {mineralsData.statusLegend.map((item) => (
            <span key={item.tier} className="ptable-legend-item">
              <i style={{ background: item.color }} /> {item.label}
            </span>
          ))}
          <span className="ptable-legend-item">
            <i style={{ background: "#bdbdbd" }} /> No known potential
          </span>
          <span className="ptable-legend-item">
            <i style={{ background: "#ffffff", border: "1px solid #999" }} /> Not a critical mineral
          </span>
        </div>
      </div>

      <div className="ptable-scroll">
        <div className="ptable-grid" role="region" aria-label="Utah Critical Minerals Periodic Table">
          {mineralsData.elements.map((el) => {
            const isLightText = el.statusTier === "mined_processed";
            const isCarbonSplit = el.symbol === "C*";
            return (
              <Link
                key={el.symbol}
                to={`/minerals/${encodeURIComponent(el.symbol)}`}
                className={`ptable-cell is-active ${isCarbonSplit ? "is-split-carbon" : ""}`}
                style={{
                  gridRow: el.gridRow,
                  gridColumn: el.gridCol,
                  backgroundColor: isCarbonSplit ? undefined : el.color,
                  color: isLightText ? "#ffffff" : "#18241e",
                }}
                title={`${el.name} (${el.symbol}) — ${el.statusLabel}`}
              >
                <span className="ptable-num">{el.atomicNumber}</span>
                <strong className="ptable-sym">{el.symbol}</strong>
                <span className="ptable-name">{el.name}</span>
              </Link>
            );
          })}

          {INACTIVE_TILES.map(([num, sym, name, row, col, tone]) => (
            <div
              key={`${row}-${col}-${sym}`}
              className={`ptable-cell is-inactive is-${tone}`}
              style={{ gridRow: row, gridColumn: col }}
              aria-hidden="true"
            >
              <span className="ptable-num">{num}</span>
              <strong className="ptable-sym">{sym}</strong>
              <span className="ptable-name">{name}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="ptable-footnote">
        * Asterisked tiles represent mineral commodities: C* = Graphite (no known potential) / Metallurgical Coal (past production), F* = Fluorspar, P* = Phosphate, K* = Potash, Ba* = Barite.
      </p>
    </div>
  );
}
function MineralsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTier, setSelectedTier] = useState("all");
  const q = searchQuery.trim().toLowerCase();

  const filteredMinerals = mineralsData.elements.filter((el) => {
    const matchesTier = selectedTier === "all" || el.statusTier === selectedTier;
    if (!matchesTier) return false;
    if (!q) return true;

    return (
      el.name.toLowerCase().includes(q) ||
      el.symbol.toLowerCase().includes(q) ||
      (el.utahLocations ?? "").toLowerCase().includes(q) ||
      (el.summary ?? "").toLowerCase().includes(q) ||
      (el.commodityNote ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <>
      <section className="page-hero minerals-hero">
        <div className="shell">
          <div>
            <span className="eyebrow">Materials that matter</span>
            <h1>Utah's critical minerals</h1>
            <p>
              Learn what these minerals are, where they occur, and why they matter to the nation.
            </p>
          </div>
          <div className="page-hero-icon">
            <Gem size={54} />
          </div>
        </div>
      </section>
      <StoryMapBanner />
      <section className="section mineral-library">
        <div className="shell">
          <PeriodicTable />

          <div className="library-tools">
            <div>
              <Search size={18} />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search all 50 minerals, their Utah locations, or uses"
              />
            </div>

            <select
              aria-label="Filter by Utah mineral status"
              value={selectedTier}
              onChange={(e) => setSelectedTier(e.target.value)}
            >
              <option value="all">All status tiers ({mineralsData.elements.length})</option>
              {mineralsData.statusLegend.map((tier) => (
                <option key={tier.tier} value={tier.tier}>
                  {tier.label}
                </option>
              ))}
            </select>
          </div>

          {filteredMinerals.length > 0 ? (
            <div className="mineral-detail-grid">
              {mineralsData.elements.map((el, i) => {
                const matched = minerals.find((m) => m.symbol === el.symbol);
                const photo = getMineralPhoto(matched?.image, el.name);
                const isLightText = el.statusTier === "mined_processed";

                return (
                  <article key={el.symbol}>
                    <div className="mineral-card-media">
                      {photo ? (
                        <img
                          src={photo}
                          alt={`${el.name} mineral specimen`}
                          className="mineral-card-photo"
                        />
                      ) : (
                        <div
                          className="mineral-symbol large"
                          style={{
                            backgroundColor: el.color,
                            color: isLightText ? "#ffffff" : "#18241e",
                          }}
                        >
                          {el.symbol}
                        </div>
                      )}
                    </div>
                    <div className="mineral-index">{String(i + 1).padStart(2, "0")}</div>
                    <h2>{el.name}</h2>
                    <p>{matched?.use ?? mineralUses[el.symbol] ?? el.summary}</p>
                    <span className="mineral-tag">{el.statusLabel}</span>
                    <Link to={`/minerals/${encodeURIComponent(el.symbol)}`}>
                      Mineral profile <ArrowRight size={15} />
                    </Link>
                  </article>
                );
              })}
            </div>
          ) : (
            <p style={{ color: "#64726a", fontSize: "14px" }}>
              No critical minerals match "{searchQuery}".
            </p>
          )}
        </div>
      </section>
    </>
  );
}

function MineralDetailPage() {
  const { symbol } = useParams();
  const decoded = symbol ? decodeURIComponent(symbol) : "";
  const el = mineralsData.elements.find(
    (item) => item.symbol.toLowerCase() === decoded.toLowerCase()
  );

  if (!el) return <NotFound />;

  return (
    <>
      <section className="page-hero minerals-hero">
        <div className="shell">
          <div>
            <Link to="/minerals" className="text-link" style={{ marginBottom: "18px" }}>
              ← Back to Periodic Table
            </Link>
            <span className="eyebrow">{el.statusLabel}</span>
            <h1>{el.name} ({el.symbol})</h1>
            <p>{el.summary}</p>
          </div>
          <div
            className="mineral-symbol large"
            style={{ background: el.color, color: el.statusTier === "mined_processed" ? "#fff" : "#18241e" }}
          >
            {el.symbol}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="stat-row" style={{ marginTop: 0, borderTop: 0, paddingTop: 0 }}>
            <div><strong>{el.atomicNumber}</strong><span>Atomic Number</span></div>
            <div><strong>{el.usImportReliance}</strong><span>U.S. Net Import Reliance</span></div>
            <div><strong>{el.topGlobalProducer}</strong><span>Top Global Producer</span></div>
            <div><strong>{el.utahLocations}</strong><span>Notable Utah Locations</span></div>
          </div>
          <div style={{ marginTop: "48px" }}>
            <Link to="/map" className="primary-button">
              Explore {el.name} on the Atlas Map <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}


const investmentNews = [
  {
    scope: "Utah · Salt Lake County",
    date: "December 2026",
    title: "Rio Tinto Commits $2.9B to Extend Kennecott Operations Through 2041",
    summary:
      "Rio Tinto committed $2.9B over nine years to its Apex project at Bingham Canyon, extending Utah copper and critical mineral byproduct production until at least 2041.",
    source: "PoliticIt",
    url: "https://politicit.com/kennecott-mine-receives-2-9-billion-to-operate-until-at-least-2041/",
  },
  {
    scope: "Utah · Great Salt Lake",
    date: "December 17, 2026",
    title: "Utah Signs First Direct Lithium Extraction (DLE) Royalty Agreement",
    summary:
      "Utah FFSL executed its first non-evaporative DLE royalty agreement with Lilac Solutions subsidiary Waterleaf Resources for Project Elk, targeting 5,000 tonnes/year of lithium carbonate by 2028.",
    source: "MINING.COM",
    url: "https://www.mining.com/utah-backs-great-salt-lake-lithium-project-that-could-double-us-output/",
  },
  {
    scope: "Utah · San Juan County",
    date: "December 15, 2026",
    title: "DISA Raises Over $150M for Utah Critical Mineral Recycling Facility",
    summary:
      "DISA Uranium upsized its private placement past $150M to build a Critical Mineral Recycling Facility at the Lisbon Valley Mill site alongside a state MOU to recover uranium from legacy mine waste.",
    source: "World Nuclear News",
    url: "https://world-nuclear-news.org/articles/disa-raises-capital-for-new-us-uranium-processing-facility",
  },
  {
    scope: "Utah · Emery County",
    date: "September 10, 2026",
    title: "A1 Lithium Announces $714M Green River Plant With State Tax Incentive",
    summary:
      "Utah GOED awarded a post-performance REDTIF tax incentive for A1 Lithium's planned $714M+ Paradox Basin lithium carbonate facility in Green River, projected to add 138 jobs.",
    source: "Utah GOED",
    url: "https://business.utah.gov/tax-credits/a1-lithium-inc-announces-major-investment-in-emery-county/",
  },
  {
    scope: "Utah · San Juan County",
    date: "July 29, 2026",
    title: "Energy Fuels Begins Construction on Heavy Rare Earth Plant at White Mesa Mill",
    summary:
      "Construction began on a ~$104M commercial-scale heavy rare earth (dysprosium and terbium) separation circuit near Blanding for simultaneous uranium and rare earth oxide production.",
    source: "Energy Fuels",
    url: "https://investors.energyfuels.com/2026-07-29-Commercial-Scale-Heavy-Rare-Earth-Plant-Now-Under-Construction-in-Utah",
  },
  {
    scope: "Utah · Beaver County",
    date: "September 9, 2026",
    title: "USDA Awards $25M Loan Guarantee to Milford Mining Company Utah",
    summary:
      "USDA Rural Development awarded a $25M Business and Industry Guaranteed Loan to expand copper mining and critical mineral processing in Milford.",
    source: "USDA Rural Development",
    url: "https://www.rd.usda.gov/newsroom/news-release/usda-invests-25m-milford-mining-company-utah-advance-minerals-production-rural-utah",
  },
  {
    scope: "Utah · University of Utah",
    date: "Dec & May 2026",
    title: "U of U Wins $5M DOE PROSPECT Workforce Prize & Launches DARPA Testbed",
    summary:
      "The University of Utah won a $5M DOE PROSPECT Implementation Prize to build a statewide minerals workforce pipeline and partnered with DARPA to launch the SMART extraction testbed.",
    source: "@theU (University of Utah)",
    url: "https://attheu.utah.edu/facultystaff/u-selected-for-prospect-prize-to-strengthen-critical-minerals-workforce/",
  },
  {
    scope: "National · Federal Funding",
    date: "2026",
    title: "DOE Commits $732M+ in Supply Chain, Byproduct & Workforce Awards; $10B Reserve",
    summary:
      "DOE announced $500M for domestic battery/mineral processing, $162M for industrial byproduct recovery, and $70M for university workforce training, alongside the $10B Project Vault strategic reserve.",
    source: "U.S. Department of Energy",
    url: "https://www.energy.gov/articles/energy-department-announces-500-million-secure-americas-critical-mineral-and-battery",
  },
];

const federalFeaturedAct = {
  badge: "Enacted Law · Signed December 3, 2026",
  title: "Bipartisan American Affordability and Jobs Act of 2026 (BAAJA, H.R. 2347)",
  summary:
    "Co-authored by Utah Sen. Mike Lee, BAAJA is the most sweeping federal permitting reform in decades—setting binding agency decision clocks, narrowing NEPA litigation, protecting issued permits, and resolving hardrock mill-site limits on federal land.",
  highlights: [
    "45 / 90 / 120-day post-EIS decision deadlines (and 1-year cap when no environmental review is required)",
    "150-day litigation filing window with remand without vacatur",
    "10-year NPDES / Clean Water Act Section 404 permits",
    "Statutory Rosemont fix allowing necessary hardrock mill sites + Abandoned Hardrock Mine Fund",
  ],
  source: "Snell & Wilmer Mining Analysis",
  url: "https://www.swlaw.com/publication/congress-sends-sweeping-permitting-reform-to-the-president-what-the-bipartisan-american-affordability-and-jobs-act-of-2026-means-for-the-mining-industry/",
};

const federalBills = [
  {
    status: "Passed House · Sep 2, 2026",
    title: "Protecting Domestic Mining Act (H.R. 1501)",
    summary:
      "Codifies domestic mining and mineral processing infrastructure as covered projects under the federal FAST-41 permitting dashboard.",
    source: "House Natural Resources Committee",
    url: "https://naturalresources.house.gov/news/documentsingle.aspx?DocumentID=419016",
  },
  {
    status: "Passed House · Mar 3, 2026",
    title: "Critical Mineral Consistency Act (H.R. 755 / S. 714)",
    summary:
      "Aligns DOE's Critical Materials List with USGS's Critical Minerals List—extending federal tax credit and financing eligibility to copper and other key commodities.",
    source: "Office of Rep. Susie Lee",
    url: "https://susielee.house.gov/media/press-releases/passed-unanimously-congresswoman-lees-bipartisan-bill-strengthen-domestic",
  },
  {
    status: "Passed House · Nov 18, 2026",
    title: "Earth MRI Reauthorization Act (H.R. 9640)",
    summary:
      "Reauthorizes the USGS Earth Mapping Resources Initiative (Earth MRI) through 2031 to expand airborne geophysical and geologic mapping.",
    source: "House Natural Resources Committee",
    url: "https://naturalresources.house.gov/news/documentsingle.aspx?DocumentID=419138",
  },
];

const stateLegislation = [
  {
    status: "Enacted Law · Effective May 6, 2026",
    title: "S.B. 254 — Extracted Natural Resources Amendments",
    summary:
      "Directs DEQ and DOGM to prioritize and issue critical minerals permits in parallel rather than sequentially, establishes the Critical Minerals Council and Critical Minerals Zones, creates the Critical Minerals Development Account, funds the Critical Minerals Atlas, and updates exploration tax credits.",
    source: "Utah Legislature (S.B. 254)",
    url: "https://le.utah.gov/~2026/bills/static/SB0254.html",
  },
  {
    status: "2026 Concurrent Resolution",
    title: "S.C.R. 9 — Critical Minerals Development & Funding",
    summary:
      "Highlights that Utah hosts 50 of the 60 USGS critical minerals, endorses the proposed MINES commercialization and workforce center, and urges federal block grants and a critical minerals national lab designation in Utah.",
    source: "Utah Legislature (S.C.R. 9)",
    url: "https://le.utah.gov/~2026/bills/static/SCR009.html",
  },
];

function LatestNewsPage() {
  return (
    <>
      <section className="page-hero">
        <div className="shell">
          <div>
            <span className="eyebrow">Updated December 2026</span>
            <h1>Latest News</h1>
            <p>
              Federal permitting reform legislation, Utah state policy milestones, and recent
              critical minerals investments.
            </p>
          </div>
        </div>
      </section>

      <section className="section news-federal-band">
        <div className="shell">
          <div className="news-section-head">
            <span className="eyebrow">Congress &amp; Permitting Reform</span>
            <h2>Federal Legislation</h2>
          </div>

          <article className="federal-spotlight">
            <span className="federal-badge">{federalFeaturedAct.badge}</span>
            <h3>{federalFeaturedAct.title}</h3>
            <p>{federalFeaturedAct.summary}</p>
            <ul className="federal-highlights">
              {federalFeaturedAct.highlights.map((point) => (
                <li key={point}>
                  <Check size={16} /> {point}
                </li>
              ))}
            </ul>
            <a href={federalFeaturedAct.url} target="_blank" rel="noopener noreferrer">
              {federalFeaturedAct.source} <ExternalLink size={15} />
            </a>
          </article>

          <div className="federal-bills-grid">
            {federalBills.map((bill) => (
              <article className="legislation-col" key={bill.title}>
                <span className="legislation-status">{bill.status}</span>
                <h3>{bill.title}</h3>
                <p>{bill.summary}</p>
                <a href={bill.url} target="_blank" rel="noopener noreferrer">
                  {bill.source} <ExternalLink size={14} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section news-state-band">
        <div className="shell">
          <div className="news-section-head">
            <span className="eyebrow">Utah Capitol</span>
            <h2>State Legislation</h2>
          </div>
          <div className="news-grid">
            {stateLegislation.map((item) => (
              <article className="news-card" key={item.title}>
                <div className="news-meta">
                  <span className="news-category">{item.status}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-link">
                  {item.source} <ExternalLink size={15} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="news-section-head">
            <span className="eyebrow">Capital &amp; Projects</span>
            <h2>Investment News</h2>
          </div>
          <div className="news-grid">
            {investmentNews.map((item) => (
              <article className="news-card" key={item.title}>
                <div className="news-meta">
                  <span className="news-category">{item.scope}</span>
                  <span className="news-date">{item.date}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-link">
                  {item.source} <ExternalLink size={15} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
function NotFound() {
  return (
    <div className="not-found">
      <Mountain size={50} />
      <h1>That trail ends here.</h1>
      <p>We couldn't find the page you're looking for.</p>
      <Link to="/" className="primary-button">
        Return home
      </Link>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: HomePage },
      { path: "map", Component: MapPage },
      { path: "permitting", element: <ResourcePage type="permitting" /> },
      { path: "business", element: <ResourcePage type="business" /> },
      { path: "workforce", element: <ResourcePage type="workforce" /> },
      { path: "storymap", Component: StoryMapPage },
      { path: "research", element: <ResourcePage type="research" /> },
      { path: "minerals", Component: MineralsPage },
      { path: "minerals/:symbol", Component: MineralDetailPage },
      { path: "news", Component: LatestNewsPage },
      { path: "*", Component: NotFound },
    ],
  },
],
  {
    basename: import.meta.env.BASE_URL,
  }
);
