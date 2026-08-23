/* ============================================================
   FALLBACK SAMPLE DATA — ALI & SONS LTD
   These arrays are only shown if the live database can't be
   reached. Real data lives in Supabase and is managed via the
   Admin Dashboard (/admin.html).
   ============================================================ */

const WHATSAPP_NUMBER = "2347040840578"; // no + or spaces, used for wa.me links
const PHONE_DISPLAY = "+234 704 084 0578";

function waLink(message){
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

const DEFAULT_PROPERTIES = [
  {
    id: "ak-014",
    ref: "REF-AK-014",
    title: "Residential Plot, Alagbaka Extension",
    type: "Land",
    purpose: "Sale",
    location: "Alagbaka Extension, Akure",
    price: 8500000,
    priceLabel: "₦8,500,000",
    size: "648 sqm",
    bedrooms: null,
    bathrooms: null,
    status: "Available",
    featured: true,
    desc: "A dry, fenced residential plot in a developing layout with motorable road access, suited for a family home or investment.",
    images: [
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1500534623283-312aade485b7?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200&auto=format&fit=crop"
    ],
    features: ["Governor's Consent in progress", "Fenced perimeter", "Motorable access road", "Dry, buildable terrain", "Close to Federal University of Technology"],
    docs: ["Survey Plan (sample)", "Deed of Assignment (sample)", "Governor's Consent — in progress (sample)"]
  },
  {
    id: "ak-021",
    ref: "REF-AK-021",
    title: "4-Bedroom Detached Duplex, Oda Road",
    type: "Houses",
    purpose: "Sale",
    location: "Oda Road, Akure",
    price: 95000000,
    priceLabel: "₦95,000,000",
    size: "520 sqm",
    bedrooms: 4,
    bathrooms: 5,
    status: "Available",
    featured: true,
    desc: "A modern detached duplex with a boys'-quarters, fitted kitchen and generous compound, finished to a high standard.",
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1200&auto=format&fit=crop"
    ],
    features: ["Fitted kitchen", "Boys'-quarters", "Ensuite bedrooms", "Paved compound", "Borehole & overhead tank"],
    docs: ["Certificate of Occupancy (sample)", "Building Approval (sample)"]
  },
  {
    id: "ak-033",
    ref: "REF-AK-033",
    title: "Serviced 2-Bedroom Apartment, Ijapo Estate",
    type: "Apartments",
    purpose: "Rent",
    location: "Ijapo Estate, Akure",
    price: 1800000,
    priceLabel: "₦1,800,000 / year",
    size: "110 sqm",
    bedrooms: 2,
    bathrooms: 2,
    status: "Available",
    featured: true,
    desc: "A serviced apartment within a gated estate, suitable for young professionals and small families.",
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=1200&auto=format&fit=crop"
    ],
    features: ["Gated estate", "24-hour security", "Prepaid meter", "Fitted wardrobes", "Ample parking"],
    docs: ["Tenancy Agreement (sample)"]
  },
  {
    id: "ak-040",
    ref: "REF-AK-040",
    title: "Commercial Plot, Alagbaka GRA",
    type: "Commercial",
    purpose: "Sale",
    location: "Alagbaka GRA, Akure",
    price: 42000000,
    priceLabel: "₦42,000,000",
    size: "1,200 sqm",
    bedrooms: null,
    bathrooms: null,
    status: "Under Offer",
    featured: false,
    desc: "A corner-piece commercial plot on a major road, suitable for offices, a hotel or retail development.",
    images: [
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1444858291040-58f756a3bdd6?q=80&w=1200&auto=format&fit=crop"
    ],
    features: ["Corner piece", "Dual road frontage", "High visibility", "Zoned commercial"],
    docs: ["Survey Plan (sample)", "Deed of Assignment (sample)"]
  },
  {
    id: "ak-052",
    ref: "REF-AK-052",
    title: "5-Bedroom Bungalow, FUTA Road",
    type: "Houses",
    purpose: "Sale",
    location: "FUTA Road, Akure",
    price: 68000000,
    priceLabel: "₦68,000,000",
    size: "700 sqm",
    bedrooms: 5,
    bathrooms: 5,
    status: "Sold",
    featured: false,
    desc: "A spacious all-ensuite bungalow set within a quiet, secure neighbourhood close to the university.",
    images: [
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?q=80&w=1200&auto=format&fit=crop"
    ],
    features: ["All-ensuite", "Family lounge", "Detached BQ", "Fenced & gated"],
    docs: ["Certificate of Occupancy (sample)"]
  },
  {
    id: "ak-061",
    ref: "REF-AK-061",
    title: "Estate Land, Igbatoro Road (Per Plot)",
    type: "Land",
    purpose: "Sale",
    location: "Igbatoro Road, Akure",
    price: 4200000,
    priceLabel: "₦4,200,000 / plot",
    size: "462 sqm / plot",
    bedrooms: null,
    bathrooms: null,
    status: "Available",
    featured: false,
    desc: "Affordable, verified estate land sold in full or part plots, ideal for first-time land buyers and long-term investors.",
    images: [
      "https://images.unsplash.com/photo-1464082354059-27db6ce50048?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1500534623283-312aade485b7?q=80&w=1200&auto=format&fit=crop"
    ],
    features: ["Estate layout & beacons", "Flexible payment plan", "Dry land", "Perimeter fencing ongoing"],
    docs: ["Survey Plan (sample)", "Allocation Letter (sample)"]
  },
  {
    id: "ak-070",
    ref: "REF-AK-070",
    title: "3-Bedroom Terrace, Ondo Road",
    type: "Houses",
    purpose: "Rent",
    location: "Ondo Road, Akure",
    price: 2500000,
    priceLabel: "₦2,500,000 / year",
    size: "180 sqm",
    bedrooms: 3,
    bathrooms: 3,
    status: "Rented",
    featured: false,
    desc: "A well-finished terrace unit within a small, quiet close, a short drive from the city centre.",
    images: [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1200&auto=format&fit=crop"
    ],
    features: ["Quiet close", "Modern kitchen", "Fitted wardrobes", "Shared compound"],
    docs: ["Tenancy Agreement (sample)"]
  },
  {
    id: "ak-081",
    ref: "REF-AK-081",
    title: "Mixed-Use Commercial Building, Oyemekun Road",
    type: "Commercial",
    purpose: "Sale",
    location: "Oyemekun Road, Akure",
    price: 130000000,
    priceLabel: "₦130,000,000",
    size: "890 sqm",
    bedrooms: null,
    bathrooms: null,
    status: "Available",
    featured: true,
    desc: "A three-storey mixed-use building with ground-floor retail space and upper-floor offices, on a busy commercial artery.",
    images: [
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1541976590-713941681591?q=80&w=1200&auto=format&fit=crop"
    ],
    features: ["Ground-floor retail bays", "Elevator shaft provision", "Ample parking", "Backup power provision"],
    docs: ["Certificate of Occupancy (sample)", "Building Approval (sample)"]
  }
];

const DEFAULT_PROJECTS = [
  {
    id: "pr-01",
    name: "Idanre View Residences",
    type: "Property Development",
    location: "Idanre Road, Akure",
    status: "Ongoing",
    desc: "A gated residential development of detached and semi-detached units designed for family living, with shared green space and estate security.",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: "pr-02",
    name: "Alagbaka Business Court",
    type: "General Contracting",
    location: "Alagbaka GRA, Akure",
    status: "Completed",
    desc: "A multi-tenant commercial complex delivered from foundation to finishing, now fully let to office and retail tenants.",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: "pr-03",
    name: "Oda Road Interior Fit-Out",
    type: "Interior Decoration",
    location: "Oda Road, Akure",
    status: "Completed",
    desc: "Full interior decoration and fit-out for a private residence, covering joinery, finishes, lighting and furnishing coordination.",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: "pr-04",
    name: "Igbatoro Estate Access Roads",
    type: "Site Development / Road Grading",
    location: "Igbatoro Road, Akure",
    status: "Ongoing",
    desc: "Grading and improvement of internal access roads for an estate layout, alongside drainage and site clearance works.",
    image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: "pr-05",
    name: "Futa Gate Apartment Block",
    type: "Property Development",
    location: "FUTA Road, Akure",
    status: "Upcoming",
    desc: "A planned block of serviced one- and two-bedroom apartments aimed at professionals and students near the university.",
    image: "https://images.unsplash.com/photo-1502672023488-70e25813eb80?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: "pr-06",
    name: "Alagbaka Extension Site Preparation",
    type: "Site Development",
    location: "Alagbaka Extension, Akure",
    status: "Completed",
    desc: "Clearing, levelling and beaconing of a residential layout ahead of plot allocation to individual buyers.",
    image: "https://images.unsplash.com/photo-1541976590-713941681591?q=80&w=1200&auto=format&fit=crop"
  }
];

const SERVICES = [
  { id:"land-sales", icon:"◧", title:"Land Sales", desc:"Helping clients discover suitable land for residential, commercial and investment purposes.", long:"We identify, verify and present land opportunities across Akure and its growth corridors, guiding clients through location assessment, documentation checks and pricing before any commitment is made." },
  { id:"property-sales", icon:"⌂", title:"Property Sales", desc:"Connecting buyers with suitable residential and commercial properties.", long:"From family homes to commercial premises, we match buyers with properties suited to their budget, purpose and timeline, and support the transaction through to completion." },
  { id:"property-management", icon:"⚿", title:"Property Management", desc:"Professional management of properties on behalf of owners and investors.", long:"We handle the day-to-day running of managed properties — rent collection, maintenance coordination and periodic inspection — so owners can hold property without holding the workload." },
  { id:"apartment-management", icon:"▤", title:"Apartment Management", desc:"Helping property owners manage apartments, tenants and property operations.", long:"For multi-unit apartment buildings, we coordinate tenant relations, facility upkeep and service charge administration on the owner's behalf." },
  { id:"property-development", icon:"◫", title:"Property Development", desc:"Planning and developing properties with attention to quality, functionality and long-term value.", long:"We plan and deliver developments from concept through completion, balancing design, budget and build quality for long-term value." },
  { id:"general-contracting", icon:"⚒", title:"General Contracting", desc:"Construction and project coordination services for residential and commercial developments.", long:"We coordinate construction projects end-to-end — trades, materials and timelines — for residential and commercial clients." },
  { id:"interior-decoration", icon:"❖", title:"Interior Decoration", desc:"Professional interior design and decoration solutions for homes, offices and commercial spaces.", long:"Our interior team works on finishes, furnishing and layout to bring warmth and function to homes, offices and commercial spaces." },
  { id:"site-development", icon:"▦", title:"Site Development", desc:"Site preparation, development and improvement services.", long:"We prepare raw land for development — clearing, levelling and access — ahead of building or estate layout works." },
  { id:"road-grading", icon:"═", title:"Road Grading", desc:"Road grading and site-access improvement for property developments.", long:"We grade and maintain access roads within estates and development sites, improving usability and property value." },
  { id:"consultancy", icon:"◎", title:"Real Estate Consultancy", desc:"Independent guidance on property decisions, investment options and market conditions in Akure.", long:"Whether buying, selling, developing or investing, our consultancy service gives clients an informed, independent read on their options before they commit." }
];

/* ============================================================
   LIVE DATA — reads and writes go to Supabase now, not
   localStorage. DEFAULT_PROPERTIES / DEFAULT_PROJECTS above are
   kept only as a fallback shown if the database can't be
   reached (e.g. no internet), so the site never renders empty.
   ============================================================ */

// Supabase rows use snake_case; the front-end expects camelCase
// (priceLabel, desc). These two helpers translate between them.
function rowToProperty(r){
  return {
    id: r.id, ref: r.ref, title: r.title, type: r.type, purpose: r.purpose,
    location: r.location, price: r.price, priceLabel: r.price_label, size: r.size,
    bedrooms: r.bedrooms, bathrooms: r.bathrooms, status: r.status, featured: r.featured,
    desc: r.description, images: r.images || [], features: r.features || [], docs: r.docs || []
  };
}
function propertyToRow(p){
  return {
    id: p.id, ref: p.ref, title: p.title, type: p.type, purpose: p.purpose,
    location: p.location, price: p.price, price_label: p.priceLabel, size: p.size,
    bedrooms: p.bedrooms, bathrooms: p.bathrooms, status: p.status, featured: p.featured,
    description: p.desc, images: p.images, features: p.features, docs: p.docs
  };
}
function rowToProject(r){
  return { id: r.id, name: r.name, type: r.type, location: r.location, status: r.status, image: r.image, desc: r.description };
}
function projectToRow(p){
  return { id: p.id, name: p.name, type: p.type, location: p.location, status: p.status, image: p.image, description: p.desc };
}

async function getProperties(){
  try{
    const { data, error } = await supabaseClient.from("properties").select("*").order("created_at", { ascending: false });
    if(error) throw error;
    return (data || []).map(rowToProperty);
  }catch(e){
    console.error("Could not load properties from database, showing sample data:", e);
    return DEFAULT_PROPERTIES;
  }
}
async function getProjects(){
  try{
    const { data, error } = await supabaseClient.from("projects").select("*").order("created_at", { ascending: false });
    if(error) throw error;
    return (data || []).map(rowToProject);
  }catch(e){
    console.error("Could not load projects from database, showing sample data:", e);
    return DEFAULT_PROJECTS;
  }
}

async function saveProperty(property){
  const row = propertyToRow(property);
  const { error } = await supabaseClient.from("properties").upsert(row);
  if(error) throw error;
}
async function deletePropertyRemote(id){
  const { error } = await supabaseClient.from("properties").delete().eq("id", id);
  if(error) throw error;
}
async function saveProject(project){
  const row = projectToRow(project);
  const { error } = await supabaseClient.from("projects").upsert(row);
  if(error) throw error;
}
async function deleteProjectRemote(id){
  const { error } = await supabaseClient.from("projects").delete().eq("id", id);
  if(error) throw error;
}
async function submitInquiryRemote(data){
  const row = {
    full_name: data.fullName, phone: data.phone, email: data.email || null,
    property_interest: data.propertyInterest || data.propertyRef || null,
    budget: data.budget || null, message: data.message || null
  };
  const { error } = await supabaseClient.from("inquiries").insert(row);
  if(error) throw error;
}
async function getInquiries(){
  const { data, error } = await supabaseClient.from("inquiries").select("*").order("created_at", { ascending: false });
  if(error) throw error;
  return data || [];
}

/* ---------- Image uploads (Supabase Storage) ---------- */
// Uploads a single file into the "property-images" bucket, under a folder
// named after the property/project id, and returns its public URL.
async function uploadImageFile(id, file){
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `${id}/${Date.now()}-${Math.random().toString(36).slice(2,7)}.${ext}`;
  const { error } = await supabaseClient.storage.from("property-images").upload(path, file);
  if(error) throw error;
  const { data } = supabaseClient.storage.from("property-images").getPublicUrl(path);
  return data.publicUrl;
}
// Best-effort cleanup when an image is removed — safe to fail silently
// (e.g. if the image was one of the original sample/URL-based ones).
async function deleteStorageImageByUrl(url){
  try{
    const marker = "/property-images/";
    const idx = url.indexOf(marker);
    if(idx === -1) return;
    const path = url.slice(idx + marker.length);
    await supabaseClient.storage.from("property-images").remove([path]);
  }catch(e){ console.error("Could not remove stored image:", e); }
}
