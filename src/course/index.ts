import { lazy } from 'react'
import type { Course } from '../kit/types'

export const COURSE: Course = {
  id: 'how-gps-works',
  title: 'How GPS Works',
  highlight: 'GPS',
  tagline: 'How a phone works out where it is from satellites 20,000 km away: orbits, timing, trilateration, errors, Einstein and maps, animated and interactive.',
  intro: 'Seven chapters from the constellation overhead to the blue dot on your map. Watch satellites cross a live sky plot, find a signal buried in noise by correlation, drag a receiver and solve for position and clock error yourself, see why bunched satellites hurt accuracy, why relativity matters, and how navigation apps route you around traffic.',
  heroScene: lazy(() => import('./scenes/Hero')),
  heroCaption: 'Around 31 GPS satellites circle the Earth twice a day; signals from at least four pin down where you are and what time it is.',
  disclaimer: 'Educational illustrations: orbits, error sizes and counts are simplified and approximate. Not affiliated with any GNSS operator.',
  facts: [{ value: '7', label: 'chapters' }, { value: 'live', label: 'position solver' }],
  chapters: [
    {
      id: 'satellites',
      tag: 'ORBITS',
      title: 'The Satellites Overhead',
      summary: 'One-way broadcasts, medium Earth orbit, the 6-plane constellation, ground tracks, the sky plot and the three segments.',
      minutes: 8,
      sceneTitle: 'A constellation built for coverage',
      sceneHint: 'Watch satellites rise and set; change the elevation mask',
      scene: lazy(() => import('./scenes/Orbits')),
      steps: [
        { title: 'Receivers only listen', body: 'GPS satellites **broadcast** continuously; your phone **only receives**. Nothing is sent back, so there is no limit on users, no subscription, and the satellites have no idea who is listening.' },
        { title: 'Medium Earth orbit', body: 'The satellites fly about **20,200 km** up, far above the space station and well below geostationary satellites, and circle the Earth **twice a day** at ~3.9 km/s.' },
        { title: 'The constellation', body: '24 baseline slots sit in **6 orbital planes** tilted 55°. With ~31 satellites in service, at least four are always above the horizon **anywhere on Earth**.' },
        { title: 'Ground tracks', body: 'The point below each satellite traces a wave between 55°N and 55°S. Because each orbit takes half a sidereal day, the tracks **repeat every day**.' },
        { title: 'Your sky right now', body: 'A **sky plot** shows where satellites are: centre = overhead, edge = horizon. Typically 8–12 GPS satellites are up. Receivers often ignore those very low in the sky: raise the **elevation mask**.' },
        { title: 'Space, control, user', body: 'The **space segment** broadcasts; the **control segment** (monitor stations and a master control station) tracks the satellites and uploads clock and orbit corrections; the **user segment** is every receiver on Earth.' },
      ],
      deepDive: `**GPS** (Navstar Global Positioning System) was developed by the US Department of Defense from 1973. The first satellite launched in 1978, it reached full operational capability in 1995, and the deliberate degradation of civilian accuracy ("Selective Availability") was switched off in May 2000, which overnight improved civilian accuracy from ~100 m to ~10 m.

**Orbit facts**: semi-major axis ~26,560 km; period 11 h 58 min (half a sidereal day); inclination 55°; nearly circular orbits. The constellation uses 6 planes (A–F) with at least 4 slots each, plus expandable slots and on-orbit spares.

**Visibility**: from a high-altitude orbit, a satellite is above the horizon for roughly 5 hours at a time from any given place. Receivers commonly apply a 5–15° elevation mask because low signals pass through more atmosphere and are more prone to multipath.

**Generations**: Block IIR, IIR-M (adding the L2C civil signal), IIF (adding L5) and **GPS III** (adding L1C, which is interoperable with Galileo), with stronger signals and longer design life.

**Control segment**: a master control station at Schriever Space Force Base, an alternate, monitor stations around the world and ground antennas. They estimate each satellite's orbit and clock and upload new navigation data, normally daily.

**One-way ranging is what makes GPS scalable**: like a lighthouse, it serves any number of users. This is also why it is passive and private by design. Your phone may share its location through apps, but GPS itself never learns it.`,
      keyPoints: [
        'Satellites **broadcast**; receivers are passive and unlimited in number.',
        '~31 satellites in **6 planes**, **20,200 km** up, two orbits a day.',
        'At least **4 satellites** are visible anywhere, any time.',
        'Space, control and user **segments** work together.',
      ],
      quiz: [
        { q: 'Does your phone transmit anything to GPS satellites?', options: ['Yes, its position', 'Yes, a request for time', 'No, it only receives', 'Only when navigating'], answer: 2, explain: 'GPS is one-way: satellites broadcast and receivers listen.' },
        { q: 'Roughly how high do GPS satellites orbit?', options: ['400 km', '2,000 km', '20,200 km', '35,786 km'], answer: 2, explain: 'Medium Earth orbit, about 20,200 km above the surface.' },
        { q: 'What does the control segment do?', options: ['Sells GPS subscriptions', 'Tracks satellites and uploads orbit and clock corrections', 'Sends your position to apps', 'Builds phone chips'], answer: 1, explain: 'Ground stations keep the broadcast data accurate.' },
      ],
    },
    {
      id: 'signals-timing',
      tag: 'SIGNALS',
      title: 'Signals and Time',
      summary: 'What is broadcast, light-speed travel time, atomic clocks, pseudo-random codes, correlation and digging the signal out of noise.',
      minutes: 9,
      sceneTitle: 'Measuring distance with time',
      sceneHint: 'Slide the clock error; watch the correlation peak appear',
      scene: lazy(() => import('./scenes/Signals')),
      steps: [
        { title: 'What a satellite says', body: 'Each satellite repeats: **who** it is, **when** the signal left (very precisely), and **where** it is (its orbit, the “ephemeris”), plus health and clock corrections. Just **50 bits per second**.' },
        { title: 'Distance = time × light speed', body: 'The signal takes ~**67 ms** to arrive. Multiply the travel time by the speed of light to get distance. But **1 microsecond of error = 300 m**. Slide the clock error.' },
        { title: 'Atomic clocks', body: 'Satellites carry **caesium and rubidium clocks** stable to about a nanosecond per day. Your phone’s quartz clock drifts by milliseconds, which would mean thousands of km. We deal with that in chapter 3.' },
        { title: 'Pseudo-random codes', body: 'All satellites share one frequency. Each modulates its signal with its own **pseudo-random code** (1,023 chips, repeating every millisecond), so a receiver can tell them apart.' },
        { title: 'Correlation finds the delay', body: 'The receiver slides its own copy of the code against what it hears. Where they line up, the **match spikes**. The shift needed is the **signal delay**, measured to a tiny fraction of a chip.' },
        { title: 'Below the noise', body: 'GPS signals arrive **weaker than the background noise**. Averaging over many repetitions of the code makes the noise cancel while the code adds up, so a phone can lock on.' },
      ],
      deepDive: `**Signals**: legacy **L1 C/A** at 1575.42 MHz, a BPSK-modulated 1.023 Mchip/s code with a 1 ms period and a 50 bit/s navigation message. Modern signals include **L2C**, **L5** (1176.45 MHz, aviation safety band, 10.23 Mchip/s) and **L1C**. Military P(Y) and M-code signals are encrypted.

**Gold codes**: C/A codes are a family of 1,023-chip Gold sequences with low cross-correlation, allowing **CDMA**: all satellites transmit on the same frequency and are separated by code.

**Acquisition**: the receiver searches over code phase (1,023 possibilities) and Doppler shift (satellites move at up to ±~800 m/s relative to you, shifting frequency by several kHz). Modern chips run thousands of correlators in parallel. **Tracking loops** (delay-locked and phase/frequency-locked loops) then follow the signal continuously.

**Signal strength**: about −130 dBm at the antenna (around 10⁻¹⁶ W), well below the thermal noise in a 2 MHz bandwidth. Correlating over 1 ms gives ~30 dB of processing gain, and longer coherent or non-coherent integration lets high-sensitivity receivers work indoors (weakly).

**Pseudorange**: measured travel time × c includes the receiver's clock error, so it is a "pseudo" range: ρ = r + c·δt_receiver − c·δt_satellite + atmospheric delays + noise. The satellite clock term comes from the broadcast clock correction.

**Timekeeping**: GPS time started in 1980 and is not adjusted for leap seconds; it is currently 18 seconds ahead of UTC (the offset is broadcast).`,
      keyPoints: [
        'Range = **travel time × speed of light**; 1 ns ≈ 30 cm.',
        'Satellites carry **atomic clocks**; receivers have cheap clocks.',
        'Each satellite has a unique **pseudo-random code** on a shared frequency.',
        '**Correlation** measures the delay and lifts the signal out of noise.',
      ],
      quiz: [
        { q: 'A 1 microsecond timing error corresponds to about…', options: ['30 cm', '3 m', '300 m', '300 km'], answer: 2, explain: 'Light travels ~300 m in a microsecond.' },
        { q: 'How can many satellites share one frequency?', options: ['They take turns', 'Each uses a different pseudo-random code', 'They use different colours of light', 'Only one is heard at a time'], answer: 1, explain: 'Code-division multiple access separates them by code.' },
        { q: 'Why is the measurement called a “pseudorange”?', options: ['It is guessed', 'It includes the unknown receiver clock error', 'It is measured in pseudo-metres', 'It is only used in simulations'], answer: 1, explain: 'The receiver’s clock offset contaminates every range equally.' },
      ],
    },
    {
      id: 'trilateration',
      tag: 'POSITION',
      title: 'Trilateration: Turning Ranges into a Position',
      summary: 'Circles from one, two and three satellites, spheres in 3-D, the receiver clock problem and solving for position and time together.',
      minutes: 9,
      sceneTitle: 'Where the circles meet',
      sceneHint: 'Drag the receiver; add a clock error and watch the solver fix it',
      scene: lazy(() => import('./scenes/Trilateration')),
      steps: [
        { title: 'One distance', body: 'Knowing you are 40 km from one satellite puts you **anywhere on a circle** around it (a sphere in 3-D). Drag the cross to move the receiver.' },
        { title: 'Two distances', body: 'A second distance gives a second circle. They cross at **two points**: you are at one of them.' },
        { title: 'Three distances', body: 'A third circle passes through only one of those points: **your position**. This is **trilateration** (not triangulation: it uses distances, not angles).' },
        { title: 'Spheres in 3-D', body: 'In space the same idea uses **spheres**. Three spheres meet at two points, and one is usually absurd (deep in space), so it is discarded.' },
        { title: 'The clock problem', body: 'Your phone’s clock is off, so **every** range is wrong by the **same amount**. The circles no longer meet. Slide the clock error.' },
        { title: 'Solve for the clock too', body: 'Treat the clock error as **one more unknown**. With one more satellite than dimensions (4 in 3-D), the receiver solves for position and time together by iterating. Watch it converge.' },
      ],
      deepDive: `**The navigation equations**: for each satellite i, ρᵢ = ‖sᵢ − x‖ + b, where sᵢ is the satellite position (from the ephemeris), x = (x, y, z) is the receiver position and b = c·δt is the receiver clock bias in metres. That is **four unknowns**, hence at least **four satellites** for a 3-D fix. In this 2-D demonstration there are three unknowns (x, y, b), and a fourth satellite adds redundancy.

**Solving**: the equations are non-linear. Receivers linearise around a guess and apply **least squares** (Gauss–Newton), as animated here, converging in a few iterations, or use a **Kalman filter** that also tracks velocity and clock drift over time. Bancroft's method gives a closed-form solution.

**Redundancy**: with more than four satellites the system is over-determined. Least squares averages out noise, and **RAIM** (Receiver Autonomous Integrity Monitoring) checks for consistency to detect a faulty satellite, which is crucial for aviation.

**Time as a by-product**: solving for b gives the receiver **GPS time to tens of nanoseconds**. This is why GPS is the world's most widely used time-distribution system (chapter 7).

**Coordinates**: the solution is in Earth-centred, Earth-fixed (ECEF) Cartesian coordinates, then converted to latitude, longitude and height on the **WGS 84** ellipsoid. GPS height is relative to the ellipsoid and must be corrected with a geoid model to get height above sea level.

**Velocity**: receivers measure **Doppler shifts** to compute velocity directly, to centimetres per second, which is more accurate than differencing positions.`,
      keyPoints: [
        'Each range defines a circle (2-D) or sphere (3-D) of possible positions.',
        'Ranges meet at one point: **trilateration**.',
        'An unknown receiver clock makes all ranges wrong by the **same amount**.',
        'Solving for the clock as an extra unknown needs **4 satellites** in 3-D.',
      ],
      quiz: [
        { q: 'Why does a 3-D GPS fix need at least four satellites?', options: ['One is always broken', 'Four unknowns: x, y, z and the receiver clock error', 'Satellites only work in groups of four', 'For colour accuracy'], answer: 1, explain: 'Clock bias is the fourth unknown.' },
        { q: 'What does a receiver clock error do to the ranges?', options: ['Shifts only one range', 'Adds the same error to every range', 'Has no effect', 'Makes ranges negative'], answer: 1, explain: 'One clock is used for all measurements, so the error is common.' },
        { q: 'Trilateration uses…', options: ['Angles to landmarks', 'Distances to known points', 'Compass bearings', 'Star positions'], answer: 1, explain: 'It intersects distance circles/spheres.' },
      ],
    },
    {
      id: 'errors',
      tag: 'ACCURACY',
      title: 'Why GPS Is Off by a Few Metres',
      summary: 'The error budget, ionosphere, multipath, satellite geometry (DOP), the wandering fix and urban canyons.',
      minutes: 9,
      sceneTitle: 'Where the metres go',
      sceneHint: 'Change elevation, geometry, building height',
      scene: lazy(() => import('./scenes/Errors')),
      steps: [
        { title: 'The error budget', body: 'Each range carries small errors: the **ionosphere** (the biggest), satellite clock and orbit, **multipath**, troposphere and receiver noise. Together, a few metres.' },
        { title: 'The ionosphere', body: 'Charged gas 50–1,000 km up **slows** the signal. The delay is worst by day and for **low satellites** whose signals cross more of it. Slide the elevation; toggle night.' },
        { title: 'Multipath', body: 'Signals **bounce** off buildings. A reflected copy arrives late; if the direct path is blocked, the receiver may lock on to the reflection alone and be tens of metres off.' },
        { title: 'Geometry: DOP', body: 'Range errors become position errors through **geometry**. Satellites spread across the sky give a small overlap; bunched satellites stretch it. This multiplier is the **Dilution of Precision**. Switch layouts.' },
        { title: 'The wandering dot', body: 'Even standing still, fixes **scatter**. A phone is typically within ~5 m 95% of the time in open sky. **Dual-frequency** (L1 + L5) receivers remove most ionospheric error.' },
        { title: 'Urban canyons', body: 'Tall buildings hide most of the sky, leaving a narrow strip of satellites: poor geometry plus reflections. That is why your dot jumps around downtown. Raise the buildings.' },
      ],
      deepDive: `**User Equivalent Range Error (UERE)** combines independent error sources in quadrature. Typical single-frequency values: ionosphere 2–10 m (strongly dependent on solar activity, time of day and latitude; the broadcast Klobuchar model removes ~50%), troposphere ~0.5 m after modelling (mostly from water vapour), satellite clock and ephemeris ~1 m each in modern GPS, multipath 0.5–several metres, receiver noise decimetres.

**Position error ≈ DOP × UERE.** Variants: GDOP (geometric), PDOP (3-D position), HDOP (horizontal), VDOP (vertical) and TDOP (time). Vertical errors are typically ~1.5× horizontal, because all satellites are above you and none below.

**Ionosphere and frequency**: delay ∝ 1/f². Measuring on two frequencies (L1 + L5, or L1 + L2) lets the receiver compute the "ionosphere-free" combination, eliminating >99% of the first-order delay. Many phones since 2018 have dual-frequency GNSS chips.

**Multipath mitigation**: choke-ring antennas, narrow correlators, signal-to-noise weighting, 3-D city models (shadow matching) and using signal-strength patterns to infer which satellites are line-of-sight.

**Accuracy specifications**: the US government's GPS Standard Positioning Service performance standard commits to a global average user range error well under 1 m; real-world smartphone accuracy is usually limited by antennas and the environment rather than by the satellites.`,
      keyPoints: [
        'The **ionosphere** is the largest error source; it depends on elevation and time of day.',
        '**Multipath** reflections cause big errors in cities.',
        'Position error ≈ **DOP × range error**: geometry matters.',
        'Dual-frequency and more satellites reduce errors.',
      ],
      quiz: [
        { q: 'Why are low-elevation satellites less accurate?', options: ['They are older', 'Their signals pass through more atmosphere and suffer more multipath', 'They move faster', 'They use a different code'], answer: 1, explain: 'A long slant path through the ionosphere and troposphere adds delay.' },
        { q: 'High DOP means…', options: ['Many satellites', 'Satellites bunched in one part of the sky, so poor geometry', 'Strong signals', 'Dual-frequency'], answer: 1, explain: 'Bunched satellites amplify range errors into position errors.' },
        { q: 'How do dual-frequency receivers remove most ionospheric error?', options: ['They are twice as powerful', 'The delay depends on frequency, so comparing two frequencies measures it', 'They ignore the ionosphere', 'They use the internet'], answer: 1, explain: 'Ionospheric delay scales with 1/f², so two frequencies reveal it.' },
      ],
    },
    {
      id: 'relativity',
      tag: 'EINSTEIN',
      title: 'Einstein in Your Pocket',
      summary: 'Special and general relativity, the net 38 µs/day, what would happen uncorrected, and how GPS compensates.',
      minutes: 7,
      sceneTitle: 'Clocks that tick at different rates',
      sceneHint: 'Slide the hours; toggle the relativity correction',
      scene: lazy(() => import('./scenes/Relativity')),
      steps: [
        { title: 'Speed slows clocks', body: '**Special relativity**: a moving clock ticks slower. At 3.9 km/s, a GPS satellite clock **loses ~7 microseconds per day** compared with one on the ground.' },
        { title: 'Gravity slows clocks', body: '**General relativity**: clocks deeper in a gravity well tick slower. Up at 20,200 km gravity is weaker, so the satellite clock **gains ~45 µs per day**.' },
        { title: 'The net effect', body: 'Gravity wins: the satellite clock runs **~38 µs/day fast**. With 1 µs = 300 m, that matters enormously.' },
        { title: 'If nobody corrected it', body: 'Position errors would grow by roughly **11 km per day**. Slide the hours to see the error circle grow over Hyderabad; then toggle the correction.' },
        { title: 'The correction', body: 'Before launch, satellite clocks are tuned **slightly slow**: 10.229 999 995 43 MHz instead of 10.23 MHz. In orbit, relativity speeds them up to exactly the right rate.' },
        { title: 'A daily test of Einstein', body: 'Relativity was confirmed by flying atomic clocks in 1971 and by the first GPS satellites. Every phone fix today relies on it.' },
      ],
      deepDive: `**Special relativity (velocity)**: time dilation factor ≈ 1 − v²/(2c²). With v ≈ 3.87 km/s, that gives −8.3 × 10⁻¹¹, about **−7.2 µs/day**.

**General relativity (gravitational potential)**: the fractional rate difference ≈ ΔΦ/c², with Φ = −GM/r. Between the ground (r ≈ 6,371 km) and orbit (r ≈ 26,560 km) this gives +5.3 × 10⁻¹⁰, about **+45.7 µs/day**.

**Net**: ≈ +4.465 × 10⁻¹⁰, **+38.6 µs/day**. The satellites' 10.23 MHz fundamental frequency is offset by this fraction before launch.

**Eccentricity correction**: GPS orbits are slightly elliptical (e ≈ 0.01). The satellite speeds up and descends near perigee, so its clock rate varies periodically, by up to ~45 ns peak. Receivers apply Δt_r = F · e · √a · sin E using broadcast orbital parameters.

**Sagnac effect**: Earth rotates during the ~70 ms signal flight time, so receivers compute ranges in an Earth-centred inertial frame or apply a correction of up to ~100 ns (tens of metres).

**History**: the first Navstar satellite (1977) carried a frequency synthesiser that could switch the offset on or off. Some engineers doubted relativity would matter; measurements matched the predicted 38 µs/day shift, and the correction was switched on.

**Why it matters**: GPS is the most widespread practical application of both of Einstein's theories, and also a precise testbed for physics.`,
      keyPoints: [
        'Speed makes satellite clocks **lose ~7 µs/day** (special relativity).',
        'Weaker gravity makes them **gain ~45 µs/day** (general relativity).',
        'Net **+38 µs/day** would cause **~11 km/day** of error.',
        'Clocks are tuned **slightly slow** before launch to compensate.',
      ],
      quiz: [
        { q: 'Overall, do GPS satellite clocks run fast or slow compared with ground clocks?', options: ['Slow by 7 µs/day', 'Fast by about 38 µs/day', 'Exactly the same', 'Fast by 1 second/day'], answer: 1, explain: 'The gravitational speed-up outweighs the velocity slow-down.' },
        { q: 'Without relativity corrections, GPS errors would grow by roughly…', options: ['1 cm per day', '10 m per day', '11 km per day', 'nothing'], answer: 2, explain: '38 µs × 300 m/µs ≈ 11 km.' },
        { q: 'How is the main relativistic effect corrected?', options: ['By software in your phone only', 'By setting the satellite clock frequency slightly low before launch', 'By flying satellites lower', 'It is ignored'], answer: 1, explain: 'The clock is pre-offset so it runs at the right rate in orbit.' },
      ],
    },
    {
      id: 'augmentation',
      tag: 'PRECISION',
      title: 'Faster and More Precise',
      summary: 'Cold starts, assisted GPS, differential corrections, centimetre RTK, multi-constellation GNSS and sensor fusion.',
      minutes: 9,
      sceneTitle: 'From minutes to seconds, metres to centimetres',
      sceneHint: 'Compare cold start and A-GPS; toggle constellations',
      scene: lazy(() => import('./scenes/Augment')),
      steps: [
        { title: 'The cold start', body: 'A receiver with no memory must search every code and Doppler shift, then download each satellite’s orbit at **50 bits/s**: from 30 seconds to minutes before the first fix.' },
        { title: 'Assisted GPS', body: 'Your phone downloads the satellite orbits and the approximate time **over mobile data**, and guesses a rough position from cell towers. The first fix takes **seconds**.' },
        { title: 'Differential corrections', body: 'A **reference station** at a precisely known spot sees the same errors as nearby receivers. It broadcasts corrections, removing most atmospheric and orbit error. Aircraft use satellite-based versions (WAAS, EGNOS, GAGAN).' },
        { title: 'RTK: centimetres', body: 'Tracking the **carrier wave** (19 cm cycles) instead of just the code, and resolving the whole number of cycles with a base station, gives **1–2 cm** accuracy: surveying, tractors, drones.' },
        { title: 'More constellations', body: 'Phones also receive **Galileo, GLONASS and BeiDou** (and regional QZSS, NavIC). More satellites: better geometry, faster fixes, more robust in cities. Toggle them.' },
        { title: 'Sensor fusion', body: 'In a tunnel there are no satellites. Phones and cars **blend** GNSS with accelerometers, gyroscopes, Wi-Fi, barometers and the road map, using a **Kalman filter**. Toggle dead reckoning.' },
      ],
      deepDive: `**Time to first fix (TTFF)**:

**Cold start**: no almanac, position or time; tens of seconds to minutes.
**Warm start**: almanac, approximate time and position known; ~30 s.
**Hot start**: valid ephemeris; ~1 s.

The full navigation message cycle (frames of 1,500 bits, 25 pages for the almanac) takes 12.5 minutes.

**A-GPS** (3GPP / OMA SUPL standards) delivers ephemeris, time, approximate location and Doppler predictions. **Predicted ephemeris** (days of orbit predictions downloaded in advance) helps offline devices.

**Differential GNSS**: ground networks (DGPS beacons, CORS networks) or **SBAS**: WAAS (USA), EGNOS (Europe), MSAS (Japan) and **GAGAN** (India) broadcast corrections and integrity information from geostationary satellites, enabling vertically guided aircraft approaches.

**PPP** (Precise Point Positioning) uses precise orbit and clock products (from IGS, or broadcast by Galileo's High Accuracy Service) to reach decimetre-to-centimetre accuracy without a local base, after a convergence time.

**RTK** uses double-differenced carrier-phase observations between rover and base (typically within 10–30 km) and solves the **integer ambiguity** (number of whole cycles), e.g. with the LAMBDA method. Network RTK spreads this over regions.

**GNSS systems**: GPS (USA), GLONASS (Russia, FDMA signals), Galileo (EU, civil-controlled, with OSNMA authentication and a free High Accuracy Service), BeiDou (China, global since 2020), QZSS (Japan, regional) and NavIC (India, regional).

**Sensor fusion**: inertial measurement units (IMUs) drift quadratically in position over time, so GNSS corrects them while they bridge outages. Wi-Fi positioning uses databases of access-point locations; barometers give floor-level altitude. Smartphone "fused location" APIs combine all of these.`,
      keyPoints: [
        '**A-GPS** cuts first-fix time from minutes to seconds.',
        '**Differential / SBAS** corrections remove shared errors.',
        '**RTK** carrier-phase tracking reaches centimetres.',
        '**Multi-GNSS** and **sensor fusion** keep phones accurate in cities and tunnels.',
      ],
      quiz: [
        { q: 'How does A-GPS speed up the first fix?', options: ['Stronger satellites', 'The phone downloads satellite orbit data over the internet', 'It skips the clock', 'It uses a bigger antenna'], answer: 1, explain: 'It avoids waiting for the slow 50 bit/s broadcast.' },
        { q: 'What makes RTK reach centimetre accuracy?', options: ['More satellites only', 'Measuring the carrier-wave phase and resolving whole cycles with a nearby base station', 'Faster processors', 'Turning off relativity'], answer: 1, explain: 'The 19 cm carrier wavelength allows millimetre-level phase measurements.' },
        { q: 'How does a phone keep track of position in a tunnel?', options: ['It cannot', 'Dead reckoning with motion sensors and the road map', 'Satellites see through rock', 'It asks the driver'], answer: 1, explain: 'Inertial sensors and map matching bridge GNSS outages.' },
      ],
    },
    {
      id: 'navigation',
      tag: 'MAPS',
      title: 'From a Position to Navigation',
      summary: 'Coordinates, map projections, map matching, route search with Dijkstra and A*, live traffic, and GPS as the world’s clock.',
      minutes: 9,
      sceneTitle: 'The blue dot and the route',
      sceneHint: 'Compare Dijkstra and A*; cause a traffic jam',
      scene: lazy(() => import('./scenes/Navigation')),
      steps: [
        { title: 'Latitude and longitude', body: 'A fix becomes **latitude and longitude** on the WGS 84 ellipsoid. Each extra decimal place is 10× more precise: 5 decimals ≈ **1 metre**.' },
        { title: 'Flattening the globe', body: 'Web maps use the **Mercator projection**, which keeps local shapes and angles right but **inflates areas near the poles**. Every red circle is the same size on Earth.' },
        { title: 'Map matching', body: 'Raw fixes wander off the road. Navigation apps **snap** them to the most likely road using direction, speed and which turns are possible.' },
        { title: 'Finding a route', body: 'Roads form a graph. **Dijkstra’s algorithm** explores outward until it reaches the goal; **A*** adds a straight-line estimate and heads towards the goal, exploring far less. Switch algorithms.' },
        { title: 'Live traffic', body: 'Phones anonymously report their speeds. Slow phones = jam, so routes and arrival times update live. Toggle the accident.' },
        { title: 'The world’s clock (and its weakness)', body: 'Phone networks, power grids and stock exchanges use GPS for **precise time**. Because the signals are so weak, **jamming** and **spoofing** are real threats. Toggle a spoofer.' },
      ],
      deepDive: `**Datums and coordinates**: GPS uses **WGS 84**. Local maps may use other datums, so mixing them can shift positions by hundreds of metres. Heights from GPS are ellipsoidal; maps show heights above the geoid (≈ mean sea level), which differ by up to ~100 m.

**Projections**: Web Mercator (EPSG:3857) is conformal. It preserves angles, which suits zoomable tiles and navigation, but area scales by sec²(latitude). Equal-area projections suit thematic maps. No flat map preserves both area and shape.

**Map matching**: hidden Markov models treat candidate road segments as hidden states, with emission probabilities from GPS distance and transition probabilities from route plausibility; the Viterbi algorithm picks the best path.

**Routing at scale**: plain Dijkstra on a continent-sized graph is too slow for interactive use. Production routers precompute structure, using **contraction hierarchies**, multi-level partitions (customisable route planning) and **A*** with landmarks (ALT), to answer queries in milliseconds while allowing live traffic weights.

**Traffic and ETA**: speeds come from probe data (phones, fleets), historical patterns and incidents. Modern ETA models are machine-learned (graph neural networks have been used in production) and predict how conditions will change along the route.

**Timing and resilience**: GPS-disciplined oscillators provide UTC to within ~100 ns for cellular base stations (needed for handovers and 5G TDD), synchrophasors in power grids, and financial timestamping. Jamming (deliberate or accidental) and spoofing incidents affect shipping and aviation; mitigations include **Galileo OSNMA** authentication, multi-constellation and multi-frequency checks, controlled-reception-pattern antennas, holdover clocks and alternative positioning, navigation and timing sources such as eLoran.`,
      keyPoints: [
        'Positions are **lat/long on WGS 84**; 5 decimals ≈ 1 m.',
        '**Mercator** keeps shapes but inflates areas near the poles.',
        '**Map matching**, **A*** and **live traffic** turn a dot into navigation.',
        'GPS is a critical **time source**; jamming and spoofing are real risks.',
      ],
      quiz: [
        { q: 'Why does A* usually explore fewer roads than Dijkstra?', options: ['It ignores road lengths', 'It uses an estimate of the remaining distance to guide the search', 'It only uses highways', 'It is random'], answer: 1, explain: 'The heuristic focuses the search towards the destination.' },
        { q: 'On a Mercator map, Greenland looks…', options: ['Correct size', 'Much larger than it really is', 'Smaller than it is', 'Upside down'], answer: 1, explain: 'Area is inflated towards the poles.' },
        { q: 'What is GPS spoofing?', options: ['Losing signal in a tunnel', 'Broadcasting fake GPS signals to mislead receivers', 'Using two frequencies', 'Downloading maps'], answer: 1, explain: 'Counterfeit signals can make a receiver report a false position or time.' },
      ],
    },
  ],
}
