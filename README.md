# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


## Assignment Questions & Answers

Q1. Core Scheduling Approach & Algorithm: How did you design and implement the monthly roster generation algorithm and overall scheduling logic?

Reasoning & Implementation: Instead of treating the roster like a blank calendar where users type manually, I used a deterministic rule-driven generation pass over the selected month, pods, brands, processes, and staff. Each day's assignment evaluates brand operating constraints, weekly offs (WO), and planned leaves (L) so baseline schedules start structured and auditable.

Trade-Off: A deterministic rule pass is predictable, fast, and easy to debug, though it is less flexible than a constraint/optimization solver when multiple competing preferences collide simultaneously.



Q2. Single-Owner (~80%) vs. Multi-Staff (~20%) Brands: How does your system handle single-owner brands (~80%) compared to multi-staff brands (~20%)?

Reasoning & Implementation: Single-owner brands carry a single point of failure—if that one person takes leave, coverage can drop to zero immediately. Multi-staff brands have shared capacity across pods/processes where load can be redistributed. My logic treats single-owner coverage drops as high-visibility risks while evaluating multi-staff brands through aggregate staffing and workload balance.

Trade-Off: Prioritizing single-owner continuity makes critical gaps obvious, while multi-staff handling relies on clear role/process mapping rather than complex skill-matrix weighting.




Q3. Brand Operating Rules & Exceptions: How are brand operating rules (365_DAYS, NO_HOLIDAYS, NO_SUN_NO_HOLIDAY) and exceptions enforced during scheduling?

Reasoning & Implementation: Different brands run on different operational calendars, so applying one uniform rule breaks real-world expectations. I modeled explicit rule checks (365_DAYS, NO_HOLIDAYS, NO_SUN_NO_HOLIDAY) alongside individual staff status so rule mismatches are surfaced explicitly rather than ignored.

Trade-Off: Keeping rule definitions clear and explicit makes validation transparent, though adding nuanced custom holiday calendars per region/brand would require extra configuration layers.



Q4. Conflict Detection Logic: How does your conflict detection logic identify invalid rosters, coverage gaps, or rule clashes?

Reasoning & Implementation: A visually clean grid is misleading if it hides broken coverage or leave/off clashes. I built conflict checks as an active validation layer that flags when required coverage isn't met or when staff availability/off states conflict with expected coverage.

Trade-Off: Surfacing clear, actionable conflict alerts favors safety and visibility over silent auto-correction, which means the operator still makes the final judgment call on how to resolve tricky cases.



Q5. Change Handling & Backup Suggestions: How does the system handle real-time changes (such as leave simulation or shift edits) and suggest backups?

Reasoning & Implementation: Real schedules change after publishing—people take sudden leaves or shifts get adjusted (W → WO → L). When a leave is simulated or a cell changes, the app re-runs validation and surfaces suggested backup candidates who are available/working and fit the context, letting operators test impact before exporting.

Trade-Off: Instant client-side re-evaluation makes "what-if" leave simulation snappy and interactive, at the cost of not persisting multi-user edit histories or approval states on a backend server.




Q6. Multi-Stakeholder Views: Why did you include separate views (Company, Pod, Brand Coverage, Process, Employee), and how does each serve a different stakeholder?

Reasoning & Implementation: One giant table forces every user to hunt for what matters to them. Splitting views into Company, Pod, Brand Coverage, Process, and Employee lets leadership/pods see macro health, brand/process leads spot coverage bottlenecks, and individual staff check their personal schedule quickly.

Trade-Off: Multiple focused views improve clarity and task speed per role, while requiring consistent state synchronization across all views so numbers never drift.




Q7. Key Trade-Offs & Assumptions: What key trade-offs and assumptions did you make while building this solution?

Reasoning & Implementation: For a focused internship assessment, I chose a fast React + Vite frontend deployed on Vercel with deterministic client-side state and CSV export, assuming clean structured input/mock operational data and prioritizing working logic, UI clarity, and rapid iteration.

Trade-Off: Skipping a heavy database, authentication layer, and complex backend API saved setup time and kept deployment frictionless, while trading away multi-user concurrency, audit logs, and persistent server storage.



Q8. Edge Cases, Limitations & Future Improvements: What edge cases or limitations remain, and what would you improve next with more time?

Reasoning & Implementation: Edge cases like overlapping leaves, zero-backup single-owner brands, and mid-month rule edits are where real-world rosters get tricky. With more time, I would add persistent database storage, role-based access and approval workflows, automated constraint/backup ranking, and richer audit trails.

Trade-Off: Keeping the current scope focused ensured all core scheduling, conflict, view, and export flows worked end-to-end reliably rather than leaving half-built backend features.

