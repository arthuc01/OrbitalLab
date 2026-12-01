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
