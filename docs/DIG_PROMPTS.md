# Deep Dig prompts

**Status: approved by the owner on December 3, 2026.** Facts not yet checked by a teacher. Made by `node tools/dig-prompts-doc.mjs` from `js/content/dig-prompts.js`.

Depth 1 is an answer most people give. Depth 5 is one almost nobody gives. The depths are StudyFox's own ratings. "Also" shows other spellings that count.
"Never counts" lists wrong answers that the typo check must not accept. Prompts marked "checked by code" accept every answer that fits, and the rarest is the one nobody else gave.

## Physics

### 1. Name an SI base unit.

Easy · `p1`

- **Depth 1:** meter (also metre, m); second (also s); kilogram (also kg)
- **Depth 3:** ampere (also amp, a); kelvin (also k)
- **Depth 4:** mole (also mol)
- **Depth 5:** candela (also cd)
- Never counts: newton, joule, watt, gram, liter, celsius
- Note shown to players: There are only seven. Newtons, joules and the rest are built from these.

### 2. Name a vector quantity (it has a direction).

Easy · `p2`

- **Depth 1:** velocity; force
- **Depth 2:** acceleration; displacement; momentum (also linear momentum); friction (also friction force)
- **Depth 3:** weight; impulse; tension; normal force; buoyant force (also buoyancy)
- **Depth 4:** torque; electric field; magnetic field; gravitational field; angular velocity; angular acceleration; drag (also air resistance); thrust; lift
- **Depth 5:** angular momentum; jerk; dipole moment (also electric dipole moment, magnetic dipole moment); current density
- Never counts: speed, mass, energy, distance, time

### 3. Name a scalar quantity (no direction).

Easy · `p3`

- **Depth 1:** mass; speed; time; temperature; distance; energy
- **Depth 2:** power; work; volume; density; kinetic energy; potential energy; heat; length
- **Depth 3:** pressure; charge (also electric charge); voltage (also potential difference, electric potential); resistance; frequency; period; current (also electric current)
- **Depth 4:** capacitance; wavelength; rotational inertia (also moment of inertia); coefficient of friction; specific heat (also specific heat capacity); amplitude; resistivity
- **Depth 5:** entropy; magnetic flux; electric flux; spring constant; inductance
- Never counts: velocity, force, acceleration, displacement, momentum, weight

### 4. Name a kind of force.

Easy · `p4`

- **Depth 1:** gravity (also gravitational force, weight); friction (also frictional force); push; pull
- **Depth 2:** tension (also tension force); normal force (also normal); spring force (also elastic force); air resistance (also drag, drag force); magnetic force; electric force (also electrostatic force, coulomb force); applied force
- **Depth 3:** buoyant force (also buoyancy); static friction; kinetic friction; lift; thrust
- **Depth 4:** electromagnetic force; compression
- **Depth 5:** strong nuclear force (also strong force); weak nuclear force (also weak force); van der waals force; surface tension
- Never counts: energy, power, momentum, velocity
- Note shown to players: “Centripetal” isn’t listed because it’s a job another force does, such as tension or gravity.

### 5. Name a unit that’s named after a person.

Medium · `p5`

- **Depth 1:** newton; watt; joule
- **Depth 2:** volt; ampere (also amp); ohm; hertz; pascal; kelvin; coulomb; celsius; fahrenheit
- **Depth 3:** tesla; farad
- **Depth 4:** henry; weber; becquerel; curie; gauss; bel (also decibel)
- **Depth 5:** gray; sievert; siemens; angstrom; torr; maxwell; oersted; poise; roentgen (also rontgen)
- Never counts: meter, second, gram, mole, candela

### 6. Name a type of energy.

Easy · `p6`

- **Depth 1:** kinetic (also kinetic energy); potential (also potential energy); thermal (also thermal energy, heat, heat energy); chemical (also chemical energy)
- **Depth 2:** electrical (also electric, electrical energy, electric energy); gravitational potential (also gravitational potential energy, gravitational, gravitational energy); nuclear (also nuclear energy); sound (also sound energy); mechanical (also mechanical energy); light (also light energy); solar (also solar energy)
- **Depth 3:** elastic (also elastic potential, elastic potential energy, elastic energy, spring energy); radiant (also radiant energy, electromagnetic energy)
- **Depth 4:** rotational kinetic energy (also rotational, rotational energy, rotational kinetic); internal energy (also internal); magnetic energy (also magnetic)
- **Depth 5:** rest energy (also mass energy); binding energy; ionization energy; vibrational energy (also vibrational)
- Never counts: force, power, momentum

### 7. Name a planet in our solar system.

Easy · `p7`

- **Depth 1:** earth; mars
- **Depth 2:** jupiter; saturn; venus
- **Depth 3:** mercury
- **Depth 4:** neptune; uranus
- Never counts: pluto, moon, sun, ceres
- Note shown to players: Pluto has been called a dwarf planet since 2006.

### 8. Name a type of electromagnetic wave.

Medium · `p8`

- **Depth 1:** radio (also radio wave); microwave; visible light (also light, visible)
- **Depth 2:** x ray (also xray); ultraviolet (also uv, ultraviolet light); infrared (also ir, infrared light)
- **Depth 3:** gamma (also gamma ray)
- Never counts: sound, seismic, water

### 9. Name a particle smaller than an atom.

Medium · `p9`

- **Depth 1:** proton; electron; neutron
- **Depth 2:** quark
- **Depth 3:** neutrino; photon; positron; boson; alpha particle
- **Depth 4:** muon; gluon; higgs boson (also higgs); antiproton; up quark; down quark; lepton; hadron; meson; baryon; fermion
- **Depth 5:** tau (also tau lepton); pion; kaon; w boson; z boson; strange quark; charm quark; top quark; bottom quark; antineutrino; antineutron
- Never counts: molecule, atom, cell, ion

### 10. Name a quantity that stays the same in an isolated system.

Hard · `p10`

- **Depth 1:** energy (also total energy); momentum (also linear momentum, total momentum); mass
- **Depth 3:** angular momentum; charge (also electric charge); mass energy
- **Depth 5:** lepton number; baryon number; color charge (also colour charge); center of mass velocity (also velocity of the center of mass)
- Never counts: kinetic energy, velocity, entropy, force
- Note shown to players: Kinetic energy is only kept in elastic collisions.

### 11. Name a physicist by last name.

Medium · `p11`

- **Depth 1:** newton (also isaac newton); einstein (also albert einstein)
- **Depth 2:** galileo (also galileo galilei, galilei); hawking (also stephen hawking); tesla (also nikola tesla); curie (also marie curie, pierre curie); oppenheimer (also robert oppenheimer)
- **Depth 3:** bohr (also niels bohr); feynman (also richard feynman); faraday (also michael faraday); kepler (also johannes kepler); planck (also max planck); schrodinger (also erwin schrodinger); heisenberg (also werner heisenberg); joule (also james joule); volta (also alessandro volta); ohm (also georg ohm); rutherford (also ernest rutherford); tyson (also neil degrasse tyson, degrasse tyson); archimedes; coulomb
- **Depth 4:** maxwell (also james clerk maxwell); fermi (also enrico fermi); dirac (also paul dirac); pauli (also wolfgang pauli); hubble (also edwin hubble); bernoulli (also daniel bernoulli); hooke (also robert hooke); ampere; doppler (also christian doppler); hertz (also heinrich hertz); pascal (also blaise pascal); boltzmann; higgs (also peter higgs); kelvin (also lord kelvin); thomson (also jj thomson); huygens
- **Depth 5:** wu (also chien shiung wu); meitner (also lise meitner); noether (also emmy noether); chandrasekhar; penrose (also roger penrose); thorne (also kip thorne); born (also max born); lorentz; millikan; michelson; bose (also satyendra nath bose); goeppert mayer (also maria goeppert mayer); strickland (also donna strickland); landau; young (also thomas young); carnot; henry (also joseph henry); raman; salam (also abdus salam)
- Never counts: darwin, pasteur, mendel, freud

### 12. Name something you could put in an electric circuit.

Easy · `p12`

- **Depth 1:** battery; wire; resistor; light bulb (also bulb, lamp, light); switch
- **Depth 2:** capacitor; led (also light emitting diode); motor; cell
- **Depth 3:** diode; fuse; ammeter; voltmeter; generator; buzzer; power supply
- **Depth 4:** inductor (also coil); transistor; transformer; circuit breaker; ground; ohmmeter; speaker; solar cell (also solar panel); multimeter
- **Depth 5:** potentiometer (also variable resistor, rheostat); thermistor; relay; photoresistor (also ldr); op amp (also operational amplifier); galvanometer
- Never counts: energy, voltage

### 13. A net force of 24 N pushes an object. Give a mass (kg) and an acceleration (m/s²) that fit.

Easy · `p13` · checked by code · example: 2, 12


### 14. An object has exactly 100 J of kinetic energy. Give a mass (kg) and a speed (m/s) that fit.

Medium · `p14` · checked by code · example: 2, 10


### 15. A cyclist averages 15 m/s. Give a distance (m) and a time (s) that fit.

Easy · `p15` · checked by code · example: 30, 2


### 16. A cart has 36 kg·m/s of momentum. Give a mass (kg) and a speed (m/s) that fit.

Easy · `p16` · checked by code · example: 4, 9


### 17. A resistor has 12 V across it. Give a current (A) and a resistance (Ω) that fit.

Medium · `p17` · checked by code · example: 2, 6


### 18. Two resistors in parallel act like one 6 Ω resistor. Give the two resistances.

Hard · `p18` · checked by code · example: 12, 12


### 19. A car on a curve has a centripetal acceleration of 8 m/s². Give a speed (m/s) and a radius (m) that fit.

Hard · `p19` · checked by code · example: 4, 2


### 20. You push a box and do 60 J of work on it, pushing the way it moves. Give a force (N) and a distance (m) that fit.

Medium · `p20` · checked by code · example: 20, 3


## SAT math

### 1. Give a multiple of 6 between 50 and 100.

Easy · `m1` · checked by code · example: 54


### 2. Give a prime number between 30 and 80.

Easy · `m2` · checked by code · example: 37


### 3. Give a positive factor of 72.

Easy · `m3` · checked by code · example: 8


### 4. Give a number between 1/3 and 1/2.

Easy · `m4` · checked by code · example: 0.4


### 5. Give a point on the line y = 2x + 3.

Easy · `m5` · checked by code · example: 1, 5


### 6. Give a point on 2x + 3y = 24 where both x and y are whole numbers (negatives are fine).

Medium · `m6` · checked by code · example: 3, 6


### 7. Give an even perfect square between 1 and 1,000.

Easy · `m7` · checked by code · example: 16


### 8. Write an expression equal to 6x + 12 that looks different.

Medium · `m8` · checked by code · example: 6(x+2)


### 9. A line passes through (2, 5). Give a possible equation.

Medium · `m9` · checked by code · example: y = x + 3


### 10. Give a quadratic that equals 0 when x = 3.

Medium · `m10` · checked by code · example: (x-3)(x+1)


### 11. Give a quadratic whose vertex is (1, 4).

Hard · `m11` · checked by code · example: (x-1)^2+4


### 12. Give a point on the circle x² + y² = 25.

Medium · `m12` · checked by code · example: 3, 4


### 13. Give three whole-number sides of a right triangle.

Medium · `m13` · checked by code · example: 3, 4, 5


### 14. Give a line with a slope of -2.

Easy · `m14` · checked by code · example: y = -2x + 1


### 15. Give a point that satisfies both y > x + 1 and y < 7 - x.

Hard · `m15` · checked by code · example: 0, 3


### 16. Give two numbers whose mean is 10.

Easy · `m16` · checked by code · example: 8, 12


### 17. Give three numbers with a median of 6 and a mean of 8.

Hard · `m17` · checked by code · example: 5, 6, 13


### 18. Give an angle, in degrees, whose sine is 1/2.

Hard · `m18` · checked by code · example: 30


### 19. Give a value of k so that x² + kx + 9 = 0 has no real solutions.

Hard · `m19` · checked by code · example: 1


### 20. Give a number so that 20% of it is between 5 and 10.

Medium · `m20` · checked by code · example: 30


## AP and vocabulary

### 1. Name a part of a cell.

Easy · `v1`

- **Depth 1:** nucleus; mitochondria (also mitochondrion); cell membrane (also membrane, plasma membrane)
- **Depth 2:** ribosome; cell wall; chloroplast; cytoplasm
- **Depth 3:** vacuole; golgi apparatus (also golgi, golgi body, golgi complex); endoplasmic reticulum (also er); lysosome; chromosome
- **Depth 4:** cytoskeleton; centriole; flagellum (also flagella); cilia (also cilium); nucleolus; rough endoplasmic reticulum (also rough er); smooth endoplasmic reticulum (also smooth er); vesicle; nuclear envelope (also nuclear membrane); cytosol; chromatin
- **Depth 5:** peroxisome; centrosome; plasmid; microtubule; nuclear pore; thylakoid; stroma; microfilament; pilus (also pili)
- Never counts: cell, tissue, organ, atom

### 2. Name a stage of mitosis.

Medium · `v2`

- **Depth 1:** prophase
- **Depth 2:** metaphase; anaphase; telophase
- **Depth 5:** prometaphase
- Never counts: interphase, cytokinesis, meiosis
- Note shown to players: Interphase comes before mitosis, and cytokinesis is when the cell splits.

### 3. Name a noble gas.

Medium · `v3`

- **Depth 1:** helium (also he); neon (also ne)
- **Depth 2:** argon (also ar)
- **Depth 3:** krypton (also kr)
- **Depth 4:** xenon (also xe); radon (also rn)
- **Depth 5:** oganesson (also og)
- Never counts: hydrogen, oxygen, nitrogen, chlorine

### 4. Name a U.S. Cabinet department.

Medium · `v4`

- **Depth 1:** education; defense (also war, defence); state
- **Depth 2:** justice; treasury; energy; transportation; homeland security (also dhs)
- **Depth 3:** agriculture (also usda); labor; health and human services (also hhs, health)
- **Depth 4:** commerce; interior; veterans affairs (also va); housing and urban development (also hud, housing)
- Never counts: fbi, cia, nasa, congress, epa
- Note shown to players: There are 15. Agencies like NASA and the EPA aren’t departments.

### 5. Name a freedom in the First Amendment.

Easy · `v5`

- **Depth 1:** speech (also freedom of speech, free speech); religion (also freedom of religion)
- **Depth 2:** press (also freedom of the press, freedom of press)
- **Depth 3:** assembly (also freedom of assembly, peaceful assembly)
- **Depth 4:** petition (also right to petition, freedom of petition, freedom to petition)
- Never counts: guns, bear arms, vote, trial, privacy

### 6. Name a U.S. Supreme Court case.

Hard · `v6`

- **Depth 1:** brown v board of education (also brown v board, brown); roe v wade (also roe); miranda v arizona (also miranda); marbury v madison (also marbury)
- **Depth 2:** plessy v ferguson (also plessy); mcculloch v maryland (also mcculloch); dred scott v sandford (also dred scott)
- **Depth 3:** gideon v wainwright (also gideon); tinker v des moines (also tinker); schenck v united states (also schenck v us, schenck); citizens united v fec (also citizens united); obergefell v hodges (also obergefell); gibbons v ogden (also gibbons); korematsu v united states (also korematsu v us, korematsu); loving v virginia (also loving); dobbs v jackson (also dobbs, dobbs v jackson womens health organization); district of columbia v heller (also dc v heller, heller); united states v nixon (also us v nixon)
- **Depth 4:** baker v carr; shaw v reno; engel v vitale (also engel); wisconsin v yoder (also yoder); united states v lopez (also us v lopez, lopez); mcdonald v chicago (also mcdonald); new york times v united states (also new york times v us); texas v johnson; mapp v ohio (also mapp); regents of the university of california v bakke (also bakke, regents v bakke); griswold v connecticut (also griswold); lawrence v texas; worcester v georgia (also worcester); new jersey v tlo
- **Depth 5:** lochner v new york (also lochner); wickard v filburn (also wickard); brandenburg v ohio (also brandenburg); buckley v valeo (also buckley); hazelwood v kuhlmeier (also hazelwood); near v minnesota; katz v united states (also katz v us); lemon v kurtzman; dartmouth college v woodward (also dartmouth v woodward); cherokee nation v georgia; heart of atlanta motel v united states (also heart of atlanta motel v us)
- Note shown to players: Type one side or both, like “Brown v. Board”.

### 7. Name a literary or rhetorical device.

Medium · `v7`

- **Depth 1:** simile; metaphor
- **Depth 2:** personification; hyperbole; imagery; alliteration; symbolism (also symbol); irony; foreshadowing; repetition; rhyme; rhetorical question
- **Depth 3:** onomatopoeia; allusion; oxymoron; flashback; motif; satire; analogy; pun; idiom; diction; syntax; sarcasm; parallelism (also parallel structure)
- **Depth 4:** juxtaposition; paradox; euphemism; assonance; consonance; understatement; allegory; anecdote; extended metaphor; caesura; enjambment
- **Depth 5:** anaphora; metonymy; synecdoche; chiasmus; litotes; asyndeton; polysyndeton; zeugma; apostrophe; antithesis; epistrophe; anadiplosis; malapropism; epigraph; hypophora; synesthesia
- Never counts: noun, verb, comma, essay

### 8. Give a word that means “happy”.

Easy · `v8`

- **Depth 1:** glad; joyful; cheerful
- **Depth 2:** excited; pleased; content; delighted; jolly; merry; smiling
- **Depth 3:** elated; ecstatic; upbeat; overjoyed; thrilled; joyous; contented
- **Depth 4:** jubilant; jovial; gleeful; blissful; euphoric; radiant; tickled; on cloud nine
- **Depth 5:** exuberant; exultant; buoyant; rapturous; beatific; mirthful; jocund; felicitous
- Never counts: sad, angry, unhappy, happy

### 9. Give a word that means “using few words”.

Medium · `v9`

- **Depth 1:** brief; short
- **Depth 2:** concise; to the point
- **Depth 3:** compact; condensed; abbreviated
- **Depth 4:** succinct; terse; curt; crisp; reticent
- **Depth 5:** laconic; pithy; taciturn; compendious; sententious; epigrammatic; aphoristic
- Never counts: wordy, verbose, long, garrulous

### 10. Give a word that means “hardworking”.

Medium · `v10`

- **Depth 1:** dedicated; determined; motivated; busy
- **Depth 2:** diligent; persistent; driven; committed; productive; ambitious
- **Depth 3:** industrious; tireless; studious; persevering; devoted
- **Depth 4:** conscientious; tenacious; painstaking; enterprising; unflagging
- **Depth 5:** assiduous; sedulous; indefatigable; laborious
- Never counts: lazy, idle, indolent, smart

### 11. Give a verb that means “to make worse”.

Hard · `v11`

- **Depth 1:** worsen
- **Depth 3:** aggravate; intensify; heighten; escalate
- **Depth 4:** exacerbate; compound; inflame; impair; degrade; amplify; magnify
- **Depth 5:** vitiate; debase; fan the flames (also fan the flames of)
- Never counts: improve, alleviate, ameliorate, mitigate, fix, exaggerate

### 12. Give a word that means “hard to understand” or “not clear”.

Medium · `v12`

- **Depth 1:** vague; confusing; unclear; complicated
- **Depth 2:** ambiguous; fuzzy; blurry; foggy; cloudy; puzzling
- **Depth 3:** obscure; hazy; murky; baffling; perplexing; mysterious
- **Depth 4:** cryptic; opaque; enigmatic; indistinct; muddled; unintelligible; indefinite; convoluted; esoteric
- **Depth 5:** nebulous; equivocal; inscrutable; abstruse; recondite; oblique; arcane; incomprehensible; turbid; impenetrable
- Never counts: clear, lucid, obvious, simple

### 13. Give a word or phrase that signals contrast, like in an essay.

Easy · `v13`

- **Depth 1:** but; however
- **Depth 2:** yet; although; though; even though; on the other hand; in contrast
- **Depth 3:** nevertheless; instead; while; still; despite; unlike; by contrast; except
- **Depth 4:** nonetheless; conversely; whereas; even so; on the contrary; rather; in spite of; alternatively; regardless; otherwise; contrarily
- **Depth 5:** notwithstanding; that said; having said that; be that as it may; then again; all the same; albeit
- Never counts: therefore, furthermore, because, moreover, also, and, so

### 14. Name a U.S. president who took office before 1865. (A last name is enough.)

Medium · `v14`

- **Depth 1:** washington (also george washington); lincoln (also abraham lincoln); jefferson (also thomas jefferson); adams (also john adams)
- **Depth 2:** madison (also james madison); jackson (also andrew jackson)
- **Depth 3:** monroe (also james monroe); john quincy adams (also jq adams, quincy adams)
- **Depth 4:** van buren (also martin van buren); harrison (also william henry harrison, william harrison); tyler (also john tyler); polk (also james polk, james k polk); buchanan (also james buchanan)
- **Depth 5:** taylor (also zachary taylor); fillmore (also millard fillmore); pierce (also franklin pierce)
- Never counts: hamilton, franklin, grant, johnson, roosevelt
- Note shown to players: Andrew Johnson took office in April 1865, so he’s just too late.

### 15. Name a part of the brain.

Medium · `v15`

- **Depth 1:** cerebellum; cerebrum; frontal lobe; brain stem (also brainstem)
- **Depth 2:** hippocampus; amygdala; temporal lobe; occipital lobe; parietal lobe; left hemisphere (also left brain); right hemisphere (also right brain)
- **Depth 3:** hypothalamus; thalamus; medulla (also medulla oblongata); cerebral cortex (also cortex); prefrontal cortex; pituitary gland (also pituitary)
- **Depth 4:** pons; corpus callosum; midbrain; brocas area (also broca area); wernickes area (also wernicke area); motor cortex; limbic system; visual cortex
- **Depth 5:** basal ganglia; reticular formation; somatosensory cortex; cingulate cortex (also cingulate gyrus); substantia nigra; nucleus accumbens; pineal gland; insula; fusiform face area; auditory cortex; suprachiasmatic nucleus; ventral tegmental area
- Never counts: skull, spine, heart, neuron

### 16. Name something that shifts the demand curve for a product.

Hard · `v16`

- **Depth 1:** income (also consumer income, change in income); tastes (also taste, preferences, preference, tastes and preferences)
- **Depth 2:** price of substitutes (also substitutes, price of related goods, related goods, price of a substitute, substitute goods); advertising; trends (also fads, popularity)
- **Depth 3:** price of complements (also complements, complementary goods, price of a complement); number of buyers (also population, number of consumers, more buyers); season (also weather, seasons)
- **Depth 4:** expectations (also consumer expectations, expected prices, future prices, expected future prices, expectations of future prices); demographics
- Never counts: price, price of the product, supply, cost of production, technology
- Note shown to players: The product’s own price moves you along the curve. It doesn’t shift it.

### 17. Name a world religion or belief system.

Easy · `v17`

- **Depth 1:** christianity; islam; judaism
- **Depth 2:** hinduism; buddhism; catholicism; atheism
- **Depth 3:** sikhism; taoism (also daoism); protestantism; mormonism; paganism
- **Depth 4:** confucianism; shinto (also shintoism); animism; eastern orthodoxy (also orthodox christianity); agnosticism
- **Depth 5:** jainism; zoroastrianism; bahai (also bahai faith); rastafari (also rastafarianism); wicca; druze; manichaeism; santeria; voodoo (also vodou)
- Never counts: greek, latin, capitalism

### 18. Name a chemical bond or an attraction between particles.

Medium · `v18`

- **Depth 1:** ionic (also ionic bond); covalent (also covalent bond)
- **Depth 2:** metallic (also metallic bond); hydrogen (also hydrogen bond, hydrogen bonding)
- **Depth 3:** dipole dipole (also dipole dipole force, dipole dipole interaction, dipole); london dispersion (also london dispersion force, dispersion, dispersion force, london force, ldf); polar covalent (also polar covalent bond); nonpolar covalent (also nonpolar covalent bond); double bond; single bond; triple bond
- **Depth 4:** van der waals (also van der waals force); ion dipole (also ion dipole force); pi bond; sigma bond; peptide bond (also peptide)
- **Depth 5:** dipole induced dipole; coordinate covalent bond (also coordinate bond, dative bond, coordinate covalent); disulfide bond (also disulfide bridge, disulfide); glycosidic bond (also glycosidic); phosphodiester bond (also phosphodiester); ester bond; ion induced dipole
- Never counts: atom, proton, james bond

### 19. Name a biome or ecosystem type.

Easy · `v19`

- **Depth 1:** desert; rainforest (also tropical rainforest, tropical rain forest); tundra; grassland; forest; ocean
- **Depth 2:** savanna (also savannah); taiga (also boreal forest, coniferous forest); temperate forest (also deciduous forest, temperate deciduous forest); marine
- **Depth 3:** coral reef; wetland (also swamp, marsh); freshwater; lake (also pond); prairie; river (also stream)
- **Depth 4:** chaparral; temperate rainforest; estuary; steppe; shrubland; arctic tundra
- **Depth 5:** alpine (also alpine tundra); mangrove (also mangrove forest); intertidal zone (also intertidal); bog; benthic zone; salt marsh; kelp forest; tropical dry forest (also tropical seasonal forest)
- Never counts: texas, africa, city, mountain lion

### 20. Name a data type or data structure in programming.

Medium · `v20`

- **Depth 1:** integer (also int); string (also str)
- **Depth 2:** boolean (also bool); double; float (also floating point); character (also char); array; list
- **Depth 3:** long; object; arraylist (also array list); dictionary (also dict, map, hashmap, hash map); number
- **Depth 4:** short; byte; set; tuple; stack; queue; hash table (also hashtable); 2d array (also two dimensional array, matrix)
- **Depth 5:** tree (also binary tree, binary search tree); linked list; enum (also enumeration); null (also none, nulltype); graph; complex (also complex number); pointer; struct; heap; trie; bitset; deque
- Never counts: loop, java, python, function
