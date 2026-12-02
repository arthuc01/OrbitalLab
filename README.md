# OrbitalLab

Interactive molecular orbital explorer for chemistry education. v0.2 prototype.

## Run
Enable GitHub Pages in Settings → Pages → Deploy from a branch → main / (root). Alternatively serve the folder with `python -m http.server 8000`. The viewer uses 3Dmol.js from its hosted CDN; internet access is required.

## Hückel mode
Live real symmetric Jacobi diagonalization of a π-only Hamiltonian. Carbon diagonal energies are zero relative to α; adjacent coupling is −1 in units of |β|. Formaldehyde uses an illustrative oxygen diagonal of −1. One electron per π site, closed-shell even polyenes and benzene only. Signed grids use unnormalized Slater-like p functions on idealized planar heavy-atom geometries, not quantitative wavefunctions. The threshold is in model units, not physical atomic units. Degenerate orbitals are basis-dependent. Formaldehyde π levels omit the oxygen lone pairs and are not its full frontier orbitals.

## Quantum chemistry mode
Import a single signed orbital Gaussian cube with positive atom and grid counts (Bohr geometry). Supply method/basis/orbital label manually. No live SCF, automatic conformer generation or general SMILES parsing yet. Cube files containing density rather than signed orbital amplitude are not suitable. For example, PySCF cubegen.orbital can generate supported files.

## Controls
Rotate and zoom, select Hückel orbitals, adjust threshold and opacity, toggle wireframe or hide orbitals, export PNG. Colours indicate wavefunction sign, not charge.

## Validation targets
Ethene eigenvalues −1,+1; butadiene −1.618,−0.618,+0.618,+1.618; benzene −2,−1,−1,+1,+1,+2. Browser rendering and external cube compatibility still require integration testing.

## Remaining v0.2 work
General structure editor and SMILES validation, conformer generation, live browser QM engine, full orbital energies and multi-orbital datasets, browser regression tests.

3Dmol.js: https://3dmol.org/ .

## Live RHF integration (experimental)
The Live RHF mode accepts XYZ in Angstrom, integer charge, closed-shell multiplicity 1, 2–20 atoms H–Ne, STO-3G or 6-31G. Fixed input geometry, not optimized. GANSU Lite SCF runs in a dedicated worker using its JS backend. Results are accepted only after an explicit convergence message. Molden coefficients are evaluated using normalized Cartesian s/p Gaussian functions on a 0.30 bohr grid. Orbital gaps are not excitation energies. The current grid evaluator and browser integration have not yet been independently validated. General SMILES and geometry generation remain pending.

Vendored worker and basis files originate from https://github.com/Yasuaki-Ito/GANSU-Lite/tree/58237bc616e9795f393b3d5272805ecef6d377ad ; BSD-3-Clause licence in vendor/GANSU-LICENSE.txt. Citation: Ito et al., SoftwareX 36 (2026) 103046, https://doi.org/10.1016/j.softx.2026.103046.

## Structure input for live RHF
Select Live RHF quantum chemistry, enter SMILES and use Build 3D or Build + RHF. Draw molecule opens JSME; Build drawing and Drawing + RHF use its exported SMILES. OpenChemLib JS 9.26.0 generates a conformer with explicit hydrogen atoms and minimises it with MMFF94s, then derives the charge and supplies editable XYZ to the existing SCF worker. These are force-field geometries, not RHF-optimized geometries. One connected molecule, H–Ne, 2–20 atoms including H and closed-shell even electron count only. Unsupported conformers and failed minimisations are reported, not silently substituted. External CDN dependencies must be reachable; no molecular input is sent to a geometry API. Browser integration and numerical validation remain pending.
Dependencies: https://github.com/cheminfo/openchemlib-js (BSD-3-Clause), https://jsme-editor.github.io/ (JSME).

## Expanded basis sets
The current selector includes STO-3G, STO-6G, 3-21G, 6-31G, 6-31G(d,p), cc-pVDZ, cc-pVTZ, aug-cc-pVDZ, def2-SVP and def2-TZVP, using the pinned upstream GANSU Lite Basis Set Exchange files. This supersedes earlier two-basis descriptions. The Molden grid evaluator now supports normalized Cartesian s/p/d/f components in upstream ordering; independent numerical validation of d/f grids remains pending. The SCF worker uses its basis purity convention, and upstream Molden export expands pure orbitals into Cartesian coefficients. Browser safeguards count actual Cartesian functions from GBS shell headers for the input elements, warn above 80 and reject above 160. The atom cap is 60 including hydrogen. Larger basis sets can exceed this limit even for modest molecules. Coverage depends on the selected basis file. Browser end-to-end tests remain pending.

## WebAssembly acceleration
Auto is now the default SCF backend. The upstream pinned scalar and SIMD WASM binaries are vendored under wasm/ and their Git blob hashes match upstream. The worker receives the page-relative base path for GitHub Pages. Advanced controls allow forcing JavaScript for comparison. Results display upstream reported configuration and elapsed worker SCF time (including initialization and post-SCF properties, excluding geometry preparation and grid rendering). Actual speedup and deployed browser operation remain to be benchmarked. Existing basis and atom safeguards are unchanged.

## Chemical bond display
SMILES/drawing conformers retain integer bond orders from OpenChemLib, and example/Hückel geometries include known display connectivity. RHF still uses XYZ nuclear coordinates; display connectivity is carried into orbital results only when the atom identities and indexed positions match within 0.001 Å. The viewer uses an SDF display model with explicit hydrogens and verifies atom count and bond orders. Raw XYZ or external cubes lacking matched topology fall back to distance-based bonds. The bond source is labelled; these are not quantum-mechanical bond indices. Aromatic systems may be shown as a Kekulé representation. Browser visual regression testing remains pending.

## Optional Reactivity results tab
After a successful RHF calculation, switch between Orbitals and Reactivity above the shared viewer. Frozen-orbital donor f− and acceptor f+ fields are mean squared amplitudes over frontier subspaces within 1e-5 Eh of the frontier energies; dual = f+ − f−. A separate worker generates all three common-grid fields once per resolution and result, without another SCF. Red indicates acceptor character, blue donor character, not orbital phase or electrostatic potential. Grid extent depends on the smallest Gaussian exponent and is capped for browser use; actual spacing and raw integrated densities are reported, with a warning when either integral differs from 1 by more than 0.03. Atom populations integrate the entire frontier density (including AO interference) over nearest-nucleus Voronoi regions, rather than squared AO coefficients; they are partition/grid dependent. Mulliken charges are shown separately for comparison. Global estimates use I≈−HOMO, A≈−LUMO, eta=(I−A)/2, mu=−(I+A)/2 and omega=mu²/(2eta); HF virtual energies are not reliable electron affinities. Synthetic Gaussian normalisation and degenerate rotation/phase invariance checks passed during development; independent molecular and browser tests remain pending. This is not a relaxed finite-difference Fukui calculation or a molecular electrostatic potential. Those require additional implementation and validation.
