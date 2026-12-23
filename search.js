// Plain-language search. Turns "boat repair for the coast gaurd in norfolk va" into
// work = boats, buyer = Coast Guard, place = Norfolk, Virginia. No exact names needed.
//
// To teach it something new, add to the lists below:
//   AGENCIES   nicknames for buyers
//   TRADES     kinds of work: the words people use, and the government's codes for it
//   FORMS      words that share a root (roof, roofing, roofer)
(function (root) {
  "use strict";

  // label | what people type | how the name looks in SAM.gov's data
  // A * before an alias means it is also an everyday word ("energy"), so it only counts as
  // the agency after "for/at/from/with", next to "department", or when typed on its own.
  const AGENCIES = `
Air Force|air force,airforce,usaf|air force
Space Force|space force,ussf|space (force|systems command)
Army Corps of Engineers|army corps,corps of engineers,army corps of engineers,usace|endist|engineer(s|ing)? (dist|div|district)|corps of eng
Army|army,us army|\\barmy\\b
Marine Corps|marines,marine corps,usmc|marine corps|\\bmarine
Navy|navy,naval,us navy,navsea,navair,navfac,navsup|navy|naval
Defense Logistics Agency|dla,defense logistics,defense logistics agency|defense logistics|\\bdla\\b
DISA|disa,defense information systems agency|defense information systems
DARPA|darpa|darpa|defense advanced research
Special Operations Command|socom,ussocom,special operations,special forces|special operations|socom
Missile Defense Agency|mda,missile defense,missile defense agency|missile defense
Defense Health Agency|dha,defense health|defense health
Department of Defense|dod,pentagon,military,department of war,*defense|department of (defense|war)|dept of defense
Veterans Affairs|va,veterans affairs,veteran affairs,veterans administration,veterans hospital,va hospital,vha,veterans|veterans affairs|veterans health
Coast Guard|coast guard,coastguard,uscg|coast guard
Border Protection|cbp,border patrol,border protection,customs|customs and border
ICE|immigration and customs,immigration enforcement|immigration and customs
TSA|tsa,airport security,transportation security|transportation security
FEMA|fema,emergency management,disaster relief agency|fema|federal emergency
Secret Service|secret service|secret service
Homeland Security|dhs,homeland,homeland security|homeland security
National Institutes of Health|nih,institutes of health,national institutes of health|national institutes of health|\\bnih\\b
CDC|cdc,disease control,centers for disease control|disease control
FDA|fda,food and drug|food and drug
Indian Health Service|ihs,indian health|indian health
Medicare and Medicaid|cms,medicare,medicaid|medicare
Health and Human Services|hhs,health department,health and human services|health and human
NASA|nasa,space agency|nasa|national aeronautics
GSA|gsa,general services|general services
Forest Service|forest service,usfs,national forest,national forests|forest service
Agriculture|usda,*agriculture|department of agriculture|agricultural
National Park Service|park service,national park,national parks,nps,parks|park service
Land Management|blm,land management|land management
Fish and Wildlife|fish and wildlife,fws,usfws|fish and wildlife
Geological Survey|usgs,geological survey|geological survey
Bureau of Reclamation|bureau of reclamation,reclamation|reclamation
Indian Affairs|bia,indian affairs|indian affairs
Interior|doi,interior department,*interior|department of the interior
Energy|doe,*energy|department of energy
EPA|epa,environmental protection|environmental protection
FAA|faa,federal aviation|federal aviation
Highway Administration|fhwa,federal highway,highway administration|highway administration
Transportation|dot,transportation department|department of transportation
IRS|irs,internal revenue,tax agency|internal revenue
Treasury|treasury|department of the treasury
State Department|state department,embassy,embassies,*state|department of state
FBI|fbi,bureau of investigation|federal bureau of investigation|\\bfbi\\b
Bureau of Prisons|bop,bureau of prisons,federal prisons,prison,prisons|prison
Marshals Service|us marshals,marshals|marshals
Justice|doj,*justice|department of justice
NOAA|noaa,weather service,national weather service|oceanic and atmospheric
Census Bureau|census,census bureau|census
Patent Office|uspto,patent office,patents|patent and trademark
NIST|nist|standards and technology
Commerce|*commerce|department of commerce
Labor|dol,*labor|department of labor
Education|*education|department of education
Housing and Urban Development|hud,housing and urban development,housing department|housing and urban
Social Security|ssa,social security|social security
Smithsonian|smithsonian|smithsonian
Library of Congress|library of congress|library of congress
National Science Foundation|nsf,science foundation|national science foundation
Capitol|capitol,architect of the capitol|architect of the capitol
Drug Enforcement Administration|dea,drug enforcement|drug enforcement
ATF|atf,alcohol tobacco,alcohol tobacco and firearms|alcohol, tobacco
Postal Service|usps,postal service,post office|postal service
Federal Prison Industries|unicor,prison industries|prison industries
Citizenship and Immigration Services|uscis,citizenship and immigration|citizenship and immigration
Contract Management Agency|dcma|contract management agency
Threat Reduction Agency|dtra,threat reduction|threat reduction
National Geospatial-Intelligence Agency|nga,geospatial intelligence|geospatial.intelligence
Commissary Agency|deca,commissary,commissaries|commissary
Office of Personnel Management|opm,personnel management|personnel management
Nuclear Regulatory Commission|nrc,nuclear regulatory|nuclear regulatory
Small Business Administration|sba,small business administration|small business administration
USAID|usaid,agency for international development|international development`.trim().split("\n").map((l) => {
    const [label, names, ...re] = l.split("|");
    return { label, names: names.split(",").map((n) => n.replace("*", "")), shy: names.split(",").filter((n) => n[0] === "*").map((n) => n.slice(1)), re: new RegExp(re.join("|").replace(/\\\\/g, "\\"), "i") };
  });

  const STATES = { AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "Washington, DC", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", PR: "Puerto Rico", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming", GU: "Guam", VI: "U.S. Virgin Islands" };
  const ST = {};
  for (const k in STATES) ST[STATES[k].toLowerCase().replace(/[.,]/g, "")] = k;
  Object.assign(ST, { "washington dc": "DC", "washington d c": "DC", "d c": "DC", "district of columbia": "DC", "washington state": "WA", "hampton roads": "VA", "tidewater": "VA", "northern virginia": "VA", "bay area": "CA", "socal": "CA", "southern california": "CA", "south florida": "FL", "upstate new york": "NY", calif: "CA", cali: "CA", tex: "TX", penn: "PA", penna: "PA", mass: "MA", "n carolina": "NC", "s carolina": "SC", "n dakota": "ND", "s dakota": "SD", "w virginia": "WV", "n mexico": "NM", "wash dc": "DC" });
  // Larger cities, so "austin" means Texas even when nothing is open there today. A shared name goes to the first one listed.
  const TOWNS = new Map();
  for (const l of "AL birmingham huntsville montgomery mobile tuscaloosa|AK anchorage fairbanks juneau|AZ phoenix tucson mesa chandler scottsdale glendale tempe yuma flagstaff|AR little_rock fayetteville fort_smith|CA camp_pendleton travis edwards los_angeles san_diego san_jose san_francisco san_fran fresno sacramento long_beach oakland bakersfield anaheim riverside stockton irvine san_bernardino modesto oxnard fontana ontario|CO denver colorado_springs aurora fort_collins boulder pueblo|CT hartford new_haven bridgeport stamford groton|DE wilmington dover|FL eglin macdill tyndall jacksonville miami tampa orlando st_petersburg hialeah tallahassee fort_lauderdale pensacola panama_city key_west cape_coral gainesville|GA robins fort_benning fort_moore fort_gordon fort_eisenhower fort_stewart atlanta augusta savannah columbus macon athens|HI honolulu pearl_harbor hilo|ID boise nampa idaho_falls|IL scott chicago naperville rockford peoria springfield|IN indianapolis fort_wayne evansville south_bend|IA des_moines cedar_rapids davenport ames|KS wichita topeka overland_park fort_riley|KY louisville lexington fort_knox|LA new_orleans baton_rouge shreveport lafayette|ME bangor|MD baltimore annapolis frederick rockville gaithersburg bethesda silver_spring aberdeen fort_meade columbia glen_burnie salisbury hagerstown|MA boston worcester lowell cambridge|MI detroit grand_rapids lansing ann_arbor flint|MN minneapolis st_paul duluth|MS jackson biloxi gulfport|MO kansas_city st_louis|MT billings missoula great_falls bozeman helena|NE offutt omaha lincoln|NV las_vegas reno henderson|NH manchester nashua concord|NJ newark jersey_city trenton camden atlantic_city|NM albuquerque santa_fe las_cruces gallup|NY new_york_city nyc brooklyn queens bronx buffalo rochester syracuse albany yonkers long_island|NC cherry_point seymour_johnson charlotte raleigh greensboro durham winston_salem asheville fort_bragg camp_lejeune|ND fargo bismarck minot|OH wright_patterson cleveland cincinnati toledo akron dayton|OK tinker fort_sill oklahoma_city tulsa lawton norman|OR portland eugene salem|PA philadelphia philly pittsburgh allentown harrisburg erie scranton|PR san_juan|RI providence newport|SC charleston greenville beaufort|SD sioux_falls rapid_city|TN nashville memphis knoxville chattanooga|TX houston san_antonio dallas austin fort_worth el_paso corpus_christi laredo lubbock plano killeen waco amarillo new_braunfels round_rock mcallen brownsville joint_base_san_antonio fort_sam_houston lackland fort_hood fort_cavazos fort_bliss dfw|UT hill salt_lake_city provo ogden|VT burlington|VA arlington norfolk virginia_beach richmond chesapeake newport_news alexandria hampton portsmouth roanoke fairfax reston herndon chantilly quantico fort_belvoir charlottesville lynchburg suffolk|WA seattle spokane tacoma vancouver bellevue everett bremerton|WV huntington morgantown martinsburg|WI milwaukee madison green_bay|WY cheyenne casper".split("|")) { const [st, ...names] = l.split(" "); for (const n of names) { const k = n.replace(/_/g, " "); if (!TOWNS.has(k)) TOWNS.set(k, st); } }
  // The first three digits of a ZIP code give the state.
  const ZIPS = "005 NY,010 MA,028 RI,030 NH,039 ME,050 VT,055 MA,056 VT,060 CT,070 NJ,100 NY,150 PA,197 DE,200 DC,201 VA,202 DC,206 MD,220 VA,247 WV,270 NC,290 SC,300 GA,320 FL,350 AL,370 TN,386 MS,398 GA,400 KY,430 OH,460 IN,480 MI,500 IA,530 WI,550 MN,570 SD,580 ND,590 MT,600 IL,630 MO,660 KS,680 NE,700 LA,716 AR,730 OK,750 TX,800 CO,820 WY,832 ID,840 UT,850 AZ,870 NM,889 NV,900 CA,967 HI,970 OR,980 WA,995 AK".split(",").map((x) => x.split(" "));
  const zipState = (z) => { let s = ""; for (const [from, st] of ZIPS) if (z.slice(0, 3) >= from) s = st; return s; };
  // Two-letter codes that are safe in small letters. The rest (in, me, or, ok, hi...) are everyday words.
  const SAFE = new Set("oh pa ia md tx fl nc sc ga ny nj va wv tn ky az nv ut nm ks mo mn wi mi il ri ct vt nh sd nd wy mt ak ar ms dc pr ca wa".split(" "));

  const ASIDE = { "small business": "small", "small businesses": "small", "8a": "a8", "8 a": "a8", "sdvosb": "sdvosb", "service disabled veteran owned": "sdvosb", "service disabled": "sdvosb", "veteran": "sdvosb", "disabled vet": "sdvosb", "vet owned": "sdvosb", vosb: "sdvosb", "woman owned small business": "wosb", "women owned small business": "wosb", "native owned": "native", "indian owned": "native", "disabled veteran": "sdvosb", "disabled veteran owned": "sdvosb", "veteran owned": "sdvosb", "women owned": "wosb", "woman owned": "wosb", "female owned": "wosb", "wosb": "wosb", "edwosb": "edwosb", "hubzone": "hub", "hub zone": "hub", "native american owned": "native", "tribal owned": "native" };

  // Contracting words for how far along a posting is.
  const STAGE = { "sources sought": "early", "source sought": "early", "presolicitation": "early", "pre solicitation": "early", "presol": "early", "rfi": "early", "request for information": "early", "industry day": "info", "special notice": "info", "special notices": "info" };

  // name | words and phrases | product or service codes | industry codes (NAICS)
  const TRADES = `
cleaning|cleaning,janitorial,janitor,custodial,custodian,housekeeping,maid,maids,disinfecting,sanitizing,sweeping,mopping,vacuuming,floor waxing,waxing,floor care,window washing,carpet cleaning,carpet,limpieza,limpiar,limpieza de casas,limpieza de oficinas,pressure washing,power washing|^(S201|S214)|^56172
laundry|laundry,linen,linens,dry cleaning,lavanderia|^S209|^8123
lawn care|lawn,lawn care,yard,yard cleanup,weeds,weed control,jardinero,zacate,cortar zacate,pasto,cesped,landscaping,landscape,grounds maintenance,groundskeeping,grass,mowing,turf,gardening,gardener,hedges,yard work,jardineria|^S208|^56173
snow removal|snow,snow removal,snow plowing,snow and ice,salting|^S218|
tree work|tree,trees,tree trimming,tree service,stump,arboles,podar arboles,tree removal,arborist,forestry,brush clearing,fuels reduction,thinning,logging,mastication|^F0(03|14|18)|^1153|^113
trash and recycling|trash,trash pickup,trash hauling,junk,junk hauling,hauling junk,bulk waste,waste removal,garbage,rubbish,refuse,dumpster,recycling,junk removal,solid waste,basura|^S205|^5621
pest control|pest,pest control,exterminator,termite|^S207|^56171
security guards|guard,guards,armed guard,security guard,security officer,security officers,patrol,bouncer,protective service,seguridad|^S206|^56161
security systems|security system,security systems,security camera,security cameras,alarm system,alarm systems,video surveillance,intercom,cctv,cameras,surveillance system,access control,badge readers,locksmith,burglar alarm|^(N063|J063|63)|^56162
fire safety|fire alarm,fire alarms,sprinkler,fire suppression,extinguisher,fire protection|^(J042|N042|S202|42)|
heating and cooling|hvac,ac,a c,air conditioning,air conditioner,air conditioners,ac repair,ac units,chiller,chillers,furnace,heat pump,refrigeration,mechanical contractor,=mechanical,heating,cooling,cooling tower,ductwork,boiler,boilers,ventilation|^(41|J041|N041|J044)|^23822
plumbing|plumbing,plumber,plumbers,pipe,pipes,pipefitting,pipe fitting,sewer,drain,water heater,plomeria|^(45|J045)|
electrical work|electrician,electricians,electrical,electric,wiring,rewiring,lighting,switchgear|^(J061|N061)|^23821
generators|generator,generators,genset|^(6115|J061)|
roofing|roof,roofing,roofer,roofers,re roof,shingles,techos||^23816
painting|painting,painter,painters,paint,repaint,coating,coatings,pintura,pintor,pintar||^23832
flooring|flooring,tile,hardwood floor,carpet install,carpet installation,vinyl floor||^23833
windows and doors|garage door,garage doors,window,windows,door,doors,glazing,glass install||^23815
welding|welding,welder,welders,metal fabrication,ironwork,soldadura|^(34|J034)|^3323
paving|paving,asphalt,concrete,parking lot,striping,road repair,sidewalk,pavement|^(Y1LB|Z1LB|Z2LB)|^23731|^32732
fencing|fence,fences,fencing,gate,gates||
demolition|demolition,wrecking,abatement,asbestos,lead paint|^P|^23891|^562910
construction|construction,=builder,general contractor,=contractor,renovation,remodeling,remodel,new building,building project,carpentry,carpenter,drywall,construccion|^(Y|Z)|^236
dredging|dredging,dredge|^(Y1KF|Z1KF|Z2KF)|
elevators|elevator,elevators,escalator|^J039|
boats and ships|boat,boats,ship,ships,vessel,vessels,cutter,cutters,uscgc,cgc,drydock,dry dock,shipyard,marine repair,marine diesel,hull,outboard,barge|^(19|20|J019|J020|J028|J998|J999)|^3366
engines|engine,engines,diesel,marine diesel,diesel engine,outboard motor,motor repair,diesel mechanic|^(28|J028)|
vehicles|car,cars,vehicle,vehicles,automobile,auto,truck repair,truck parts,auto repair,=mechanic,automotive,fleet,tires,tire,trailer,trailers|^(23|24|25|26|J023|J024|J025|J026|W023)|^(8111|3361|3362|4411|5321)
forklifts and heavy equipment|forklift,forklifts,fork lift,crane,cranes,bulldozer,excavator,heavy equipment,backhoe|^(38|39|J038|W038|W039)|
towing|towing,tow truck,wrecker,vehicle recovery||^48841
trucking and freight|=transportation,=transport,trucking,truck,trucks,trucker,freight,hauling,haul,truckload,cargo,cdl,long haul,delivery truck,drayage,camiones|^(V112|V119|V122)|^4841
moving|=transportation,=transport,moving,movers,mover,moving company,relocation,household goods,personal property move,mudanza|^(V003|V301)|^48421
passenger transport|=transportation,=transport,shuttle,bus,buses,drive a van,van driver,wheelchair van,medical transportation,passenger transportation,taxi,limo,ambulance,=driver,=drivers,=driving|^(V212|V222|V225)|^48(5|59)|^621910
flying|charter flight,pilot,aviation services,helicopter,air charter|^(V111|V121|V211|V221)|^4812
aircraft|aircraft,airplane,airplanes,plane,planes,aviation,jet|^(15|16|17|J015|J016)|^3364
drones|drone,drones,uas,uav,unmanned,suas|^1550|
rentals|rental,rentals,rent,portable restroom,portable restrooms,portable toilet,portable toilets,porta potty,equipment rental,handwash|^W|^532
property leasing|office space,lease space,real estate,lease of,landlord,building lease,warehouse space|^X|^531
computer hardware|laptop,laptops,computer,computers,notebook computer,desktop,monitors,printer,printers,toner,lenovo,dell,hp,servers,tablets,computadoras|^(70|7[B-HK])|^(3341|42343)
software|software,custom software,mobile app,app,apps,=coding,programming,programmer,=developer,=developers,web,website,websites,devsecops,devops,agile,application development,web design,low code|^(DA|7A)|^5415(11|12)|^5132
cybersecurity|cybersecurity,cyber,cyber security,information security,penetration testing,pen test,zero trust,vulnerability,network security,infosec|^(DJ|7J)|
help desk|help desk,helpdesk,service desk,it support,computer help,tech support,desktop support,it help|^DE|^541513
information technology|information technology,=tech,=technology,computers and software,sharepoint,it services,it consulting,it contracts,network,networking,cisco,cloud,cloud hosting,hosting,data center,aws,azure|^(D|7[A-Z]|70)|^(5415|5182|517|5132)
artificial intelligence|ai,artificial intelligence,machine learning,ml,ai ml,data labeling,=automation,chatbot||
data analysis|data analytics,data analysis,analytics,dashboard,dashboards,data science,statistics,data scientist,business intelligence||
program management|program management,project management,program manager,project manager,pmo,program support,management support,management consulting,=consulting,=consultant,administrative support,scheduling support|^(R408|R699|R707|R799)|^5416(11|18)
accounting and audit|accounting,accountant,bookkeeping,bookkeeper,audit,auditing,auditor,cpa,payroll,tax preparation,financial statement|^(R703|R704|R710)|^5412
legal|legal,patent,lawyer,attorney,paralegal,court reporting,court reporter|^(R418|R606)|^5411
translation|translation,translator,translators,interpreter,interpreters,interpretation,interpreting,sign language,asl,linguist,traduccion,interprete|^R608|^54193
marketing and outreach|marketing,advertising,public relations,outreach,communications,campaign,graphic design,branding,social media,public affairs|^(R701|R708|T001)|^5418
video and photo|video,photography,photographer,videography,film|^T006|^(5121|54192)
printing|printing,print shop,signs,signage,banners|^(T011|76|99)|^3231
writing|writing,writer,editing,editor,technical writing,proofreading,copywriting|^T013|
records and scanning|scanning,digitization,digitizing,records management,document scanning,shredding,archives|^R614|
training|training,trainer,teaching,teacher,instructor,instruction,classes,tutoring,tutor,=course,=courses,curriculum,workshop,workshops,facilitation,education|^U|^611
coaching|coaching,coach,leadership,executive coaching,leadership development|^U008|^611430
staffing|staffing,temp workers,temporary staff,recruiting,staffing agency,temps|^(R497|Q401)|^5613
human resources|human resources,hr,hr support,personnel services,employee relations|^R431|^541612
background checks|background check,background checks,background investigation,background investigations,fingerprinting,drug testing||
nursing|nurse,nurses,nursing,rn,lpn,cna,caregiver,home health,enfermera|^(Q401|Q402)|^6216
doctors and clinics|doctor,doctors,physician,physicians,therapist,psychologist,clinic,medical services,medical staff,telehealth,counseling,pharmacist,pharmacy,radiology,radiologist,flu shots,vaccines,vaccination,immunization|^Q|^62
dental|dental,dentist,dentures,orthodontic|^(Q503|6520)|^(6212|339116)
medical supplies|medical supplies,medical supply,medical equipment,hospital supplies,hospital bed,hospital beds,catheter,catheters,tubing,syringe,gloves,ppe,masks,bandages,wheelchairs,surgical,pharmaceuticals,medicine|^65|^(3391|3254|42345|4242)
lab equipment|lab equipment,laboratory equipment,microscope,freezer,freezers,centrifuge,spectrometer,laboratory supplies,reagents,scientific instruments|^66|^3345
research|research,=study,r and d,scientist,laboratory research,sbir,scientific|^A|^5417
engineering design|engineering services,a and e,=engineer,=engineers,=architect,=architects,=architecture,architect engineer,design services,civil engineering,structural engineer,surveyor,cad|^C|^5413
surveying and mapping|surveying,mapping,land survey,gis,lidar,aerial survey|^R404|^54137
inspection|inspection,inspections,inspector,testing services,home inspection|^H|^54138
environment|environmental,environmental services,remediation,hazardous waste,cleanup,wetlands,archaeology,archaeologist,cultural resources,wildlife,fisheries,biologist,biology|^F|^(5629|541620)
food|food,groceries,grocery,produce,fruit,fruits,vegetable,vegetables,veggies,bread,bakery,baked goods,meat,dairy,milk,meals,rations,snacks,comida,poultry,seafood,eggs|^89|^(311|4244|4245)
catering|catering,caterer,cafeteria,dining,cook,cooks,food service,restaurant,food truck|^S203|^722
clothing|clothing,clothes,uniform,uniforms,apparel,trousers,pants,shirts,shirt,coat,coats,jackets,boots,footwear,shoes,garments,sewing,textiles,ropa|^(83|84)|^(315|3162|4243)
furniture|furniture,=desk,=desks,=chair,=chairs,office furniture,cubicle,cubicles,workstations,muebles|^71|^(3371|3372)
office supplies|office supplies,paper,stationery,pens|^75|^(4241|3222)
valves|valve,valves|^48|^33291
pumps|pump,pumps,compressor,compressors|^43|^33391
bearings|bearing,bearings|^31|^332991
filters|filter,filters|^(2940|4330|4460)|
cables and electronics|cable,cables,connector,connectors,wire,electronics,circuit,semiconductor,batteries,battery|^(59|61|58)|^(3344|3359)
hardware and tools|hardware,tools,hand tools,screws,bolts,fasteners,nuts and bolts,springs,ladder,ladders|^(51|52|53|54)|^(3322|3327|4237)
aircraft parts|aircraft parts,airplane parts|^(15|16|28|29)|^3364
building materials|lumber,building materials,steel,cement,plywood|^(55|56|95)|^(3211|3312|4233)
fuel|fuel,gasoline,diesel fuel,propane,oil delivery,heating oil|^(91|S212|S204)|^(3241|4247)
child care|childcare,child care,daycare,day care,preschool,babysitting,guarderia||^6244
facilities maintenance|building maintenance,facilities maintenance,facility maintenance,facilities management,facility operations,handyman,property maintenance,o and m,operations and maintenance|^(S216|M1|Z1[A-J])|^561210
funeral and cemetery|cemetery,cemeteries,headstone,headstones,burial,funeral||^8122
events|=event,=events,conference,event planning,hotel,hotels,lodging,meeting space|^V231|^(7211|56192)
warehousing|warehouse,warehousing,=storage,logistics,=distribution,fulfillment|^(S215|R706)|^493`.trim().split("\n").map((l) => {
    const [, name, words, codes] = l.match(/^([^|]*)\|([^|]*)\|(.*)$/), [psc, ...rest] = codes.replace(/\|$/, "").split("|^");
    const n = rest.map((x) => "^" + x).join("|");
    // "=word" is understood in a search, but isn't proof of the trade when it turns up in a posting.
    return { name, words: words.split(","), psc: psc ? new RegExp(psc) : null, naics: n ? new RegExp(n) : null };
  });

  // Words with the same root. Endings are only cut for words on this list, so "paper" never becomes "pap".
  const FORMS = "roof roofs roofing roofer roofers,clean cleaning cleaner cleaners cleans,paint paints painting painter painters painted,weld welding welder welders welds,truck trucks trucking trucker truckers,repair repairs repairing repaired,plumb plumbing plumber plumbers,build building builder builders builds,train training trainer trainers,teach teaching teacher teachers,coach coaching coaches coaches,haul hauling hauler haulers hauls,mow mowing mower mowers,dredge dredging dredges,install installation installing installer installed installs installations,inspect inspection inspections inspector inspectors inspecting,maintain maintenance maintaining maintains,overhaul overhauls overhauled overhauling,replace replacement replacing replaces replaced,translate translation translations translator translators translating,interpret interpreter interpreters interpretation interpreting,audit audits auditing auditor auditors,consult consulting consultant consultants,design designs designing designer designers,develop developing developer developers development,program programs,programming programmer programmers,test testing tests tester testers tested,survey surveys surveying surveyor surveyors,janitor janitors janitorial,custodian custodians custodial,electric electrical electrician electricians,mechanic mechanics,construct construction constructing constructs,renovate renovation renovations renovating,demolish demolition demolishing,recycle recycling recycles,landscape landscaping landscaper landscapers,photograph photography photographer photographs photos photo,print printing prints,lease leasing leases leased,rent rental rentals renting rents,move moving mover movers moves,drive driving driver drivers drives,cater catering caterer caterers,cook cooks cooking,write writing writer writers,edit editing editor editors,scan scanning scans scanned,digitize digitization digitizing,analyze analysis analytics analyst analysts analyses analytical,manage management manager managers managing,account accounting accountant accountants,architect architects architecture architectural,engineer engineers engineering,nurse nurses nursing,guard guards guarding,pave paving pavement paver pavers,fence fences fencing,label labels labeling labelling,wash washing washer washes,sew sewing sewn,fabricate fabrication fabricating fabricator,calibrate calibration calibrating,transport transportation transporting transports,ship ships,shipping shipment shipments,vessel vessels,heat heating heater heaters,cool cooling cooler coolers,light lighting lights,research researching researcher researchers,forest forestry forests,environment environmental,facilitate facilitation facilitator facilitators,advertise advertising advertisement,market marketing,recruit recruiting recruitment recruiter,license licenses licence licences licensing licensed,tube tubes tubing,pipe pipes piping,dentist dentists dental,evening evenings,secure security".split(",").map((g) => g.split(" "));
  const rootOf = new Map(FORMS.flatMap((g) => g.map((w) => [w, g[0]])));
  const ODD = { feet: "foot", men: "man", women: "woman", children: "child", people: "person", lens: "lens", lenses: "lens", gas: "gas", bus: "bus", buses: "bus", axes: "axe", axles: "axle", knives: "knife", shelves: "shelf", shoes: "shoe", canoes: "canoe", movies: "movie", pies: "pie", ties: "tie", cookies: "cookie", hoes: "hoe", dies: "die", moneys: "money" };
  const single = (w) => {
    if (ODD[w]) return ODD[w];
    if (w.length < 4 || /(ss|us|is)$/.test(w) || !w.endsWith("s") || /\d/.test(w)) return w;
    if (/ies$/.test(w)) return w.slice(0, -3) + "y";
    if (/(ss|x|ch|sh|zz)es$/.test(w)) return w.slice(0, -2);
    return w.slice(0, -1);
  };
  const key = (w) => rootOf.get(w) || rootOf.get(single(w)) || single(w);

  const words = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f’']/g, "").replace(/\ba\s*\/\s*c\b/g, "ac").replace(/\b(r)\s*&\s*(d)\b/g, "r and d").replace(/&/g, " and ").split(/[^a-z0-9]+/).filter(Boolean);
  const norm = (s) => words(s).join(" ");

  // Which trades does each word or phrase belong to?
  const byPhrase = new Map(), known = new Set();
  for (const t of TRADES) {
    t.set = new Set(); t.long = [];
    for (let p of t.words) {
      const ask = p[0] === "="; if (ask) p = p.slice(1);
      const ks = words(p).map(key), k = ks.join(" ");
      (byPhrase.get(k) || byPhrase.set(k, []).get(k)).push(t);
      if (!ask) { if (ks.length === 1) t.set.add(k); else t.long.push(" " + k + " "); }
      for (const w of words(p)) if (w.length > 2) known.add(w);
    }
  }
  for (const g of FORMS) for (const w of g) known.add(w);

  // Names of particular products or methods. If any posting uses the word itself, only those are shown.
  const NARROW = new Set("cisco lenovo dell hp aws azure sharepoint devsecops devops agile lidar asbestos wheelchair forklift crane escalator toner".split(" ").map(key));
  // Words that say how, when or for whom. They help with ordering but never rule a job out.
  const SOFT = new Set("office commercial residential industrial small large big tiny crew team school schools evening night nights weekend weekends part time full cheap help beginner beginners simple easy local general professional lady man guy under over million thousand dollar dollars house home building buildings facility facilities regular daily weekly monthly emergency urgent new used best good top quality supply supplies supplier equipment part parts product products system systems support repair maintenance maintain install installation replacement replace fix unit units base bases area region pickup pick up casas no experience experienced paid pay get getting how easy administration bureau administrative command directorate hiring wanted want start started startup first contractors subcontract subcontractor subcontracting sub prime project projects program programs task order orders purchase buy buying sell selling vendor vendors provide provider providers bpa idiq".split(" ").map(key));
  const STOP = new Set("a an the of to for in at on by with from near around and or my me i we our us is are be can do does did it its that this these those what where which who how have has had im ive looking look find show need needs work works working job jobs gig gigs contract contracts contracting opportunity opportunities bid bids bidding rfp rfps rfq posting postings federal government govt gov military agency agencies department dept company companies business businesses service services some any all usa open available current please set aside setaside aside solicitation solicitations trabajo trabajos de en para la el los las".split(" "));
  const EXTRA = { ac: "hvac" };

  // How many single-letter slips apart two words are (a swap of neighbours counts as one).
  function slips(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return 99;
    let p2 = [], p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
      }
      p2 = p; p = c;
    }
    return p[b.length];
  }

  const COMMON = new Set("mobile reading orange bath media commerce enterprise independence industry surprise liberty union golden aurora marine navy commerce police energy defense justice labor state interior treasury protection police general beaver buffalo bend ordinance justice price union central summit scott hill travis edwards robins".split(" "));
  const slipsOk = (typed, w) => typed[0] === w[0] && typed.length > 3 && slips(typed, w, 2) <= (w.length >= 8 ? 2 : w.length >= 5 ? 1 : 0);
  let index = { cities: new Map(), vocab: new Map(), names: new Map() };

  function parse(text) {
    const raw = String(text).trim(), q = { agencies: [], state: "", city: "", aside: "", stage: "", terms: [], soft: [], note: null, near: false, fixed: [], either: /[,&+/]|\b(and|or|y)\b/i.test(raw), vague: false, town: "", lost: false };
    if (!raw) return q;
    const gap = "\u00b7", take = (i, n) => t.splice(i, n, gap);
    let t = words(raw).filter((w, i, all) => !((w === "city" || w === "town") && all[i + 1] === "of"));
    const CAPS = raw !== raw.toUpperCase(), up = new Set(CAPS ? raw.match(/\b[A-Z]{2}\b/g) || [] : []);
    const before = (i) => (t[i - 1] === "the" ? t[i - 2] : t[i - 1]) || "";
    const lead = (i) => /^(for|at|from|with|by)$/.test(before(i));
    const isKnown = (w) => known.has(w) || byPhrase.has(key(w)) || index.vocab.has(key(w));

    const SHORT = { dept: "department", dep: "department", natl: "national", nat: "national", svc: "service", svcs: "services", admin: "administration", adm: "administration", inst: "institute", ctr: "center" };
    t = t.map((w) => (Object.hasOwn(SHORT, w) ? SHORT[w] : w.length > 7 && slipsOk(w, "department") ? "department" : w));
    // A buyer's full name comes first, so "small business administration" isn't read as a kind of business.
    const buyer = (hit) => { if (!q.agencies.some((a) => a.label === hit.label)) q.agencies.push(hit); };
    for (let n = Math.min(9, t.length); n; n--) for (let i = 0; i + n <= t.length; i++) {
      const ph = t.slice(i, i + n).join(" "), bare = ph.replace(/^department of the /, "department of ");
      const hit = index.names.get(ph) || index.names.get(bare) || (n > 1 && AGENCIES.find((a) => a.names.includes(ph)));
      if (hit) { buyer(hit); take(i, n); const rest = /^(administration|bureau|agency|department|service|command|office|of|the|for|us|national|federal)$/; while (rest.test(t[i + 1] || "") && t[i + 1] !== "for") t.splice(i + 1, 1); while (/^(bureau|department|office|administration|of|the)$/.test(t[i - 1] || "")) { t.splice(i - 1, 1); i--; } }
    }

    for (let i = 0; i < t.length - 1; i++) if (/^(near|around|by|close)$/.test(t[i]) && (t[i + 1] === "me" || (t[i + 1] === "to" && t[i + 2] === "me"))) { q.near = true; take(i, t[i + 1] === "to" ? 3 : 2); }

    if (t.some((w) => /^[a-z]{3,}$/.test(w) && !/^(naics|nsn|psc|code|codes|the|for)$/.test(w))) for (let i = 0; i < t.length; i++) if (/^\d{5}$/.test(t[i])) { q.state = zipState(t[i]); take(i, 1); }

    // Industry, product, part and solicitation numbers.
    for (let i = 0; i < t.length; i++) if (/\d/.test(t[i]) && t[i].length > 1 && !ASIDE[t[i]] && !/^(24|7|247)$/.test(t[i])) {
      let n = 1, code = t[i];
      while (/^\d+$/.test(t[i + n] || "") && /^\d+$/.test(code)) code += t[i + n++];
      q.terms.push({ say: code.toUpperCase(), code, need: true }); take(i, n);
    }
    for (let i = t.length - 1; i >= 0; i--) if (/^(naics|nsn|psc)$/.test(t[i])) take(i, 1);

    for (let n = 4; n; n--) for (let i = 0; i + n <= t.length; i++) { const ph = t.slice(i, i + n).join(" "); if (Object.hasOwn(ASIDE, ph)) { if (!q.aside || ASIDE[ph] !== "small") q.aside = ASIDE[ph]; take(i, n); } else if (Object.hasOwn(STAGE, ph)) { q.stage = STAGE[ph]; take(i, n); } }

    // Places: "City, ST", a city we have postings in, a state's name (typos allowed), or its two letters.
    const town = (i, n) => {
      const ph = t.slice(i, i + n).join(" "); if (!TOWNS.has(ph) || index.cities.has(ph)) return;
      const nx = (t[i + n] || "").toUpperCase(), code = nx.length === 2 && STATES[nx] ? nx : ST[t[i + n]] || "", after = /^(in|near|around)$/.test(t[i - 1] || "");
      if (COMMON.has(ph) && !after && !code && !/\b(afb|air force base)\b/i.test(raw)) return;
      const vets = code === "VA" && TOWNS.get(ph) !== "VA";          // "atlanta VA" is the VA in Atlanta, not Virginia
      q.state = (vets ? "" : code) || TOWNS.get(ph); q.town = ph; take(i, n + (code && !vets ? 1 : 0));
    };
    const city = (exact) => {
      for (let n = 3; n && !q.city; n--) for (let i = 0; i + n <= t.length; i++) {
        const part = t.slice(i, i + n); if (part.includes(gap)) continue;
        const ph = part.join(" "), placed = /^(in|near|around)$/.test(t[i - 1] || "") || ST[t[i + n]] || STATES[(t[i + n] || "").toUpperCase()];
        if (ST[ph] && !placed) continue;
        const hit = exact ? (index.cities.has(ph) ? ph : "") : (ph.length > 5 && !part.every(isKnown) && [...index.cities.keys()].find((c) => c.length > 5 && slipsOk(ph, c))) || "";
        if (!hit || (COMMON.has(hit) && !placed) || (!placed && n === 1 && byPhrase.has(key(hit)))) continue;
        q.city = hit; take(i, n);
        const nx = t[i + 1] || "", code = nx.toUpperCase();
        if (nx.length === 2 && STATES[code] && !(code === "VA" && !index.cities.get(hit).has("VA") && TOWNS.get(hit) !== "VA")) { q.state = code; take(i + 1, 1); }
        return;
      }
    };
    t = t.flatMap((w, i, all) => (w === "afb" ? [] : [w])); // "robins afb"
    // A town we know: "fort sam houston", "austin". If something is open there it counts as the city.
    if (!q.state) for (let n = 4; n > 1 && !q.state; n--) for (let i = 0; i + n <= t.length && !q.state; i++) town(i, n);
    if (!q.state) city(true);
    if (!q.city && !q.state) for (let i = 0; i < t.length && !q.state; i++) town(i, 1);
    for (let n = 3; n; n--) for (let i = 0; i + n <= t.length && !q.state; i++) { const ph = t.slice(i, i + n).join(" "); if (ST[ph]) { q.state = ST[ph]; if (ph === "washington") q.note = { say: "Washington, DC", from: "\\bwashington\\b", to: "Washington DC" }; take(i, n); } }
    for (let i = 0; i < t.length && !q.state; i++) {
      const w = t[i], code = w.toUpperCase(); if (w.length !== 2 || !STATES[code]) continue;
      const after = /^(in|near|around)$/.test(t[i - 1] || ""), edge = i === t.length - 1 || i === 0;
      if (code === "VA" && !after) {        // Virginia or Veterans Affairs?
        if (i === t.length - 1 && !lead(i) && !q.city && !q.town && t.some((x, j) => j < i && x !== gap && !STOP.has(x))) { q.state = "VA"; q.note = { say: "the VA hospital system", from: "\\bva\\b", to: "Veterans Affairs" }; take(i, 1); }
        continue;
      }
      if ((after && !/^(me|it)$/.test(w)) || (after && up.has("ME")) || (up.has(code) && i === t.length - 1 && !/^(IT|ID|OR|IN|ME|OK|HI|AL)$/.test(code)) || (SAFE.has(w) && t.length > 1 && (i === t.length - 1 || (edge && !/^(ct|ms|ar|pr|mo|mt|nc|sd|il)$/.test(w))))) { q.state = code; take(i, 1); }
    }

    const LOOSE = /^(homeland|veterans|pentagon|treasury|smithsonian|medicare|reclamation|army|navy|nasa|fema)$/; // single names worth guessing at
    if (!q.state && t.length === 1 && /^[a-z]{2}$/.test(t[0]) && STATES[t[0].toUpperCase()] && !/^(it|va)$/.test(t[0]) && (raw === raw.toUpperCase() || SAFE.has(t[0]))) { q.state = t[0].toUpperCase(); take(0, 1); }
    // Buyers: exact names first (longest first), then near misses such as "coast gaurd".
    const alone = t.filter((w) => w !== gap && !STOP.has(w)).length;
    for (const exact of [true, false]) for (let n = 5; n; n--) for (let i = 0; i + n <= t.length; i++) {
      const part = t.slice(i, i + n); if (part.includes(gap)) continue;
      const ph = part.join(" "); if (!exact && (byPhrase.has(part.map(key).join(" ")) || (n === 1 && isKnown(ph)))) continue;
      const hit = AGENCIES.find((a) => a.names.some((nm) => {
        if (exact ? ph !== nm : !((n > 1 || LOOSE.test(nm)) && nm !== ph + "s" && nm.length > 3 && nm.split(" ").length === n && (slipsOk(ph, nm) || (nm.length === 4 && ph.length === 5 && ph[0] === nm[0] && slips(ph, nm, 1) === 1)))) return false;
        if (!a.shy.includes(nm)) return true;
        return lead(i) || (alone === 1 && !byPhrase.has(key(nm))) || /^(department|dept)$/.test(t[i + n] || "") || /^(department|dept)$/.test(t[i - 1] || "") || (t[i - 1] === "of" && /^(department|dept)$/.test(t[i - 2] || ""));
      }));
      if (hit) {
        if (!q.agencies.includes(hit)) q.agencies.push(hit);
        if (ph === "va") q.note = { say: "Virginia", from: "\\bva\\b", to: "Virginia" };
        take(i, n);
      }
    }
    if (!q.city) city(false);
    if (!q.state) for (let n = 2; n; n--) for (let i = 0; i + n <= t.length && !q.state; i++) {
      const part = t.slice(i, i + n); if (part.includes(gap) || part.every(isKnown)) continue;
      const ph = part.join(" "), hit = Object.keys(ST).find((s) => s.length > 5 && slipsOk(ph, s));
      if (hit) { q.state = ST[hit]; take(i, n); }
    }

    // What's left is the work itself: known phrases first, then single words.
    const add = (say, k, trades) => { if (!q.terms.some((x) => x.k === k)) q.terms.push({ say, k, trades, need: true }); };
    for (let n = 4; n > 1; n--) for (let i = 0; i + n <= t.length; i++) {
      const part = t.slice(i, i + n); if (part.includes(gap)) continue;
      const exact = part.map(key).join(" "), k = byPhrase.has(exact) ? exact : part.some((w) => w.length > 5 && !isKnown(w)) ? [...byPhrase.keys()].find((p) => p.length > 7 && p.split(" ").length === n && slipsOk(exact, p)) : "";
      if (k) { add(part.join(" "), k, byPhrase.get(k)); take(i, n); }
    }
    if (/\bIT\b/.test(raw) && CAPS && t.includes("it")) { add("IT", "information technology", byPhrase.get("information technology")); t[t.indexOf("it")] = gap; }
    t.forEach((w, i) => {
      if (w === gap || STOP.has(w) || (w.length < 2)) return;
      let k = key(EXTRA[w] || w);
      if (!byPhrase.has(k) && !index.vocab.has(k) && !SOFT.has(k) && w.length > 3) {
        const typing = i === t.length - 1 && [...index.vocab.keys(), ...known].some((v) => v.startsWith(w));
        if (!typing) {
          let best = "", bd = 3, bn = -1;
          for (const v of [...known, ...index.vocab.keys()]) if (slipsOk(w, v)) { const d = slips(w, v, 2), n = (known.has(v) ? 1e6 : 0) + (index.vocab.get(v) || 0); if (d < bd || (d === bd && n > bn)) { bd = d; bn = n; best = v; } }
          if (best && key(best) !== k) { q.fixed.push([w, best]); w = best; k = key(best); }
        } else { const full = [...known].find((v) => v.startsWith(w) && byPhrase.has(key(v))); return void q.terms.push({ say: w, k: w, start: true, trades: full ? byPhrase.get(key(full)) : null, need: true }); }
      }
      if (byPhrase.has(k)) add(w, k, byPhrase.get(k));
      else if (SOFT.has(k)) q.soft.push({ say: w, k });
      else add(w, k, null);
    });
    if (!q.terms.length && t.includes("it")) add("IT", "information technology", byPhrase.get("information technology"));
    if (!q.terms.length && q.soft.some((x) => /^(supply|supplier|product|equipment|part)$/.test(x.k))) { q.terms.push({ say: "products", k: "product", trades: [{ psc: /^\d/, naics: null, set: new Set(), long: [] }], need: true }); q.soft = []; }
    q.lost = !q.terms.length && !q.soft.length && !q.agencies.length && !q.aside && !q.state && !q.city && !q.stage && !q.near && !/[a-z]{3}/i.test(raw);
    q.vague = !q.terms.length && q.soft.length > 0 && !q.agencies.length && !q.aside && !q.state && !q.city && !q.stage;
    return q;
  }

  // Gives each row the text it is searched by. Call once when the list loads.
  function prepare(rows) {
    const cities = new Map(), vocab = new Map();
    for (const r of rows) {
      r.who = (r.dept + " | " + r.sub + " | " + (r.office || "")).toLowerCase();
      const line = (s) => " " + words(s).map(key).join(" ") + " ";
      const plain = (s) => line(String(s).replace(/coast guard/gi, "coastguard").replace(/marine corps/gi, "marinecorps"));
      r.kT = plain(r.title); r.kS = r.ai ? line(r.skills.join(" . ")) : " "; r.kB = plain(r.blurb + " " + (r.tags || ""));  r.kW = plain(r.who);
      r.cityKey = norm(r.city);
      if (r.cityKey) { const m = cities.get(r.cityKey) || cities.set(r.cityKey, new Map()).get(r.cityKey); m.set(r.state, (m.get(r.state) || 0) + 1); }
      for (const w of (r.kT + r.kS + r.kB).split(" ")) if (w.length > 2 && !/\d/.test(w)) vocab.set(w, (vocab.get(w) || 0) + 1);
    }
    // Every department, agency and office in the data, by its full name, its short form and any initials in brackets.
    const names = new Map(), put = (k, name, kind) => { const w = k.split(" "); if (k && (w.length > 1 || (/^[a-z]{3,6}$/.test(k) && kind === "initials")) && !names.has(k) && !byPhrase.has(w.map(key).join(" ")) && !Object.hasOwn(ASIDE, k) && !ST[k] && !cities.has(k)) names.set(k, name); };
    for (const field of ["dept", "sub", "office"]) for (const name of new Set(rows.map((r) => r[field]).filter(Boolean))) {
      const full = norm(name.replace(/\([^)]*\)/g, " ")), hit = { label: name, re: { test: (who) => who.split(" | ").includes(name.toLowerCase()) } };
      put(full, hit); put(full.replace(/^(us|u s) /, ""), hit);
      if (field === "dept") put(full.replace(/^department of (the )?/, "department of "), hit);
      for (const m of name.matchAll(/\(([A-Za-z]{3,6})\)/g)) put(m[1].toLowerCase(), hit, "initials");
    }
    index = { cities, vocab, names };
    return index;
  }

  // How well one term fits one posting. 3 or more is a real match, 1 is a passing mention.
  function match(r, x) {
    if (x.code) {
      const c = x.code, digits = /^\d+$/.test(c);
      if (digits && c.length <= 6 && r.naics.startsWith(c)) return 7;
      if (r.psc.toLowerCase().startsWith(c)) return 7;
      if ((r.sol || "").toLowerCase().replace(/[^a-z0-9]/g, "").includes(c)) return 9;
      return (r.title + " " + r.blurb).toLowerCase().replace(/[-\s]/g, "").includes(c) ? 5 : 0;
    }
    // For a trade, the government's own codes are the best evidence, then the words. A matching word on a
    // posting that is coded as other work ("help desk" for "desk") counts for much less.
    const p = " " + x.k + (x.start ? "" : " "), title = r.kT.includes(p), coded = r.psc || r.naics;
    let b = title ? 8 : r.kS.includes(p) ? 5 : r.kB.includes(p) ? 4 : 0;
    if (x.trades) {
      let best = 0;
      for (const t of x.trades) {
        const any = (line) => t.long.some((l) => line.includes(l)) || line.split(" ").some((w) => t.set.has(w));
        const code = (t.psc && t.psc.test(r.psc)) || (t.naics && t.naics.test(r.naics)), other = (t.psc || t.naics) && coded && !code;
        best = Math.max(best, code ? (title ? 11 : any(r.kT) ? 10 : 7) : title ? (other ? 6 : 8) : any(r.kT) ? (other ? 3.5 : 7) : any(r.kS) ? 3.4 : any(r.kB) ? 3 : 0);
      }
      b = title ? best : Math.max(b, best);
    }
    return b || (r.kW.includes(p) ? (x.trades ? 1 : 4) : 0);
  }

  const abroad = (r) => !r.state && !!r.cityKey;
  // Returns {hits: [{r, rank}], where: "city"|"state"|"any", dropped: [words with no match], loose}
  function run(rows, q, can) {
    const first = attempt(rows, q, can);
    if (first.hits.length || !q.terms.length) return first;
    if (q.agencies.length) { const f = attempt(rows, { ...q, agencies: [] }, can); if (f.hits.length) return { ...f, noBuyer: q.agencies.map((a) => a.label).join(" or ") }; }
    const long = q.terms.find((x) => /^\d{8,}$/.test(x.code || ""));
    if (long) { const f = attempt(rows, { ...q, terms: q.terms.map((x) => (x === long ? { ...x, code: x.code.slice(0, 4), say: x.code.slice(0, 4) } : x)) }, can); if (f.hits.length) return { ...f, stock: [long.say, long.code.slice(0, 4)] }; }
    return first;
  }
  function attempt(rows, q, can) {
    let pool = rows;
    if (q.agencies.length) pool = pool.filter((r) => q.agencies.some((a) => a.re.test(r.who)));
    if (q.aside) pool = pool.filter((r) => can(r, [q.aside]));
    if (q.stage) pool = pool.filter((r) => r.stage === q.stage);
    const literal = (r, x) => [r.kT, r.kS, r.kB].some((l) => l.includes(" " + x.k + " "));
    const score = (list, terms) => {
      const out = [], strict = new Set(terms.filter((x) => NARROW.has(x.k) && list.some((r) => literal(r, x))));
      for (const r of list) {
        let rank = 0, ok = true;
        for (const x of terms) { const b = match(r, x); if (b < 3 || (strict.has(x) && !literal(r, x))) { ok = false; break; } rank += b; }
        if (!ok) continue;
        const weak = terms.some((x) => x.trades && x.trades.some((t) => t.psc || t.naics) && match(r, x) < 6 && !(strict.has(x)));
        if (!q.vague) for (const x of q.soft) rank += Math.min(2, match(r, x) / 4);
        if (abroad(r)) rank -= 6;
        if (q.aside && r.asideG === q.aside) rank += 3;
        out.push({ r, rank, weak });
      }
      // Passing mentions ("clean the headstones") only count when there is nothing better.
      return out.some((x) => !x.weak) ? out.filter((x) => !x.weak) : out;
    };
    // Every word if we can. If not, let go of the words that match least, but keep the trade.
    let clash = false, terms = q.terms, dropped = [], base = score(pool, terms);
    // Two trades at once ("landscaping and painting") means either one.
    const trades = terms.filter((x) => x.trades);
    let either = false;
    const apart = trades.length > 1 && !trades.slice(1).some((x) => x.trades.some((t) => trades[0].trades.includes(t)));
    if (trades.length > 1 && (q.either || !base.length || (apart && base.every((h) => h.weak)))) {
      const best = new Map(base.map((h) => [h.r.id, h])), lists = trades.map((x) => score(pool, [x]));
      for (const l of lists) for (const h of l) { const old = best.get(h.r.id); if (!old || old.rank < h.rank) best.set(h.r.id, old && !old.weak ? { ...h, rank: Math.max(old.rank, h.rank) + 3 } : h); }
      if (best.size > base.length) { either = true; base = [...best.values()]; dropped = trades.filter((_, i) => !lists[i].length); terms = trades.filter((_, i) => lists[i].length); }
    }
    if (!base.length && terms.length > 1) {
      const each = terms.map((x) => ({ x, n: score(pool, [x]).length }));
      dropped = each.filter((e) => !e.n).map((e) => e.x); terms = each.filter((e) => e.n).map((e) => e.x);
      base = terms.length ? score(pool, terms) : [];
      if (!base.length && terms.length > 1) {
        const lead = terms.find((x) => x.trades) || each.filter((e) => e.n).sort((a, b) => a.n - b.n)[0].x;
        clash = true; dropped = q.terms.filter((x) => x !== lead); terms = [lead]; base = score(pool, terms);
      }
    }
    // Words nobody uses, next to a buyer or place we do know: keep the buyer or place.
    if (!base.length && q.terms.length && !q.terms.some((x) => x.trades || x.code) && (q.agencies.length || q.state || q.city)) { dropped = q.terms; terms = []; base = score(pool, []); }
    // The place, widening from city to state to everywhere instead of coming up empty.
    const homes = q.city && index.cities.get(q.city);
    const state = q.state || (homes ? [...homes].sort((a, b) => b[1] - a[1])[0][0] : "");
    const inState = state ? base.filter((x) => x.r.state === state) : base, unplaced = state ? base.filter((x) => !x.r.state && !x.r.cityKey) : [];
    const inCity = q.city ? base.filter((x) => x.r.cityKey === q.city && (!q.state || x.r.state === q.state)) : [];
    const where = !state && !q.city ? "all" : inCity.length ? "city" : inState.length ? "state" : "any";
    return { hits: where === "city" ? inCity : where === "state" ? inState : base, where, state, wider: where === "city" ? inState.length - inCity.length : 0, unplaced: where === "city" || where === "state" ? unplaced : [], dropped, clash, terms, either, weak: base.length > 0 && base.every((x) => x.weak) };
  }

  // The parts of a skill that can be compared: its trades and its own words.
  const cache = new Map();
  function essence(s) {
    if (cache.has(s)) return cache.get(s);
    const ks = words(s).filter((w) => !STOP.has(w)).map((w) => key(EXTRA[w] || w)), trades = new Set(), rest = [];
    let i = 0;
    while (i < ks.length) {
      let hit = 0;
      for (let n = Math.min(4, ks.length - i); n && !hit; n--) { const t = byPhrase.get(ks.slice(i, i + n).join(" ")); if (t) { t.forEach((x) => trades.add(x)); hit = n; } }
      if (!hit && !SOFT.has(ks[i])) rest.push(ks[i]);
      i += hit || 1;
    }
    const e = { trades, rest, all: ks };
    cache.set(s, e);
    return e;
  }

  root.Find = { parse, run, prepare, match, essence, key, words, norm, slips, AGENCIES, STATES, TRADES };
})(globalThis);
