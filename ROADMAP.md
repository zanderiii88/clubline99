# Clubline 99 development priorities

Updated 3 December 2026, after the v1.194.1 recovery update.

## Current state

v1.194.1 rebuilds the background transfer market, adds completed move history and restores the Streamlined start flow. Training focus, routine renewals, matchday selection and commentary substitutions can be delegated individually. Next check recruitment pace and loans with normal play over further seasons and review delegation in the pitch view on phones.

## Earlier engine work

v1.159 adds drag and keyboard editing with fixed snapping spots in full match tests. Changes apply to shape and movement, are inherited by substitutes, and survive replaying the same fixture. The next planned milestone is reviewing career fixture and save integration before an optional pilot.

v1.158 adds per-side 4-4-2, 4-3-3 and 3-5-2 in full match tests. Database selection, position anchors and substitutions respect the chosen shape. Twenty-four full matches provide an initial check across club strength gaps. Next review the career fixture and save interfaces, then design an optional moving-match pilot.

v1.157 lets a player act sooner once a cross is settled and a shooting lane is open. Across 48 matched fixtures, goals rose from 103 to 109 and wide-gap favourites won 14 of 16, up from 11. Close fixture scoring held steady. Next test alternative formations in the developer lab before reviewing how to connect it to careers.

v1.156 restores the open-play shot tuning and adds geometry-aware header choice and a technique-based settling touch on crosses. Across 36 matched tests, headed attempts fell from 345 to 197. Total scoring and the higher-rated sides' win rate also fell. Check chance conversion and alternatives to a cross, then test different formations and review career integration.

v1.154 adds database XIs and five-player benches to the match lab for all 88 playable English and Scottish clubs. The lab uses the opening roster and a fixed 4-4-2. Next, reduce excessive favourite shot volume in wide mismatches, test alternative formations and run a separate review of career state and save integration before the optional pilot.

v1.153 lets the moving-match lab use the game's club attack and defence ratings, with a neutral or designated home venue and fictional lineups. The 24 English and Scottish fixtures cover near-equal sides and moderate and wide rating gaps. Before a career pilot, compare more seeds and venue swaps, then map career player attributes, positions, kits and substitutions into the spatial engine and validate the results.

v1.152 recalibrates background results in the English and Scottish top flights. A 200-season sample per division moves goals, draws, home advantage and table spread closer to 1998–99. The existing career match view remains in use. The spatial lab's 12 new fixtures bring its fictional elite-versus-lower evidence to 20 stronger-side wins in 20. Before a career pilot, map real club ratings into the spatial model and compare adjacent skill levels and home advantage. Review lower-division title spreads alongside that work.

v1.151 adds a highlights view to full matches in the developer lab. The match clock and stats continue between short clips. The bench and folded tactics sit beneath the pitch. An automated fixture verifies that identical manager decisions produce identical state in full play, highlights and fast-forward. Physical phone and listening checks remain open. Next run broader English and Scottish season-balance comparisons before considering a career pilot.

v1.150 improves pass selection into the box and rejects crosses to runners who cannot meet them, with a separate clear-lane requirement for cutbacks. Across 38 matched fixtures the 24 even games produced 196 to 219 close central open-play foot shots and 61 to 60 goals. Weaker squads in 14 mismatches produced 38 to 28 shots and still had two matches without an attempt. The next planned batch is mobile match presentation and highlights, with timing and decision parity checks. Larger English and Scottish season-balance tests follow before the career pilot.

v1.149 records shot outcomes and adds shots on target to the developer lab. Keepers leave clearly wide attempts and find fully stretched saves harder. The 30 matched fixtures went from 65 to 78 goals. Goalless matches rose from two to six, while three-goal margins rose from seven to nine. Next look at shot creation and chance quality by team, formation and opposition strength before further tuning keeper saves.

v1.148 refines open-play shot selection and finishing in the developer lab. Two matched batches produced 582 to 532 shots and 36 goals in each build. The twelve-fixture set also produced three more wide-margin results. Next measure how many open-play looks become blocks, saves or goals, and test any keeper changes alongside the strength mismatches before considering career integration.

v1.147 diversifies touchline exits through glancing interceptions, blocked wide deliveries and tackled balls that carry sideways. Throw-ins preserve the surrounding shape and look for a nearby outlet. Retain the matched fixture results for the next calibration pass.

v1.146 improves first boundary crossings and the momentum of rebounds, poor touches, and parries. Pressured wide players can clear up the touchline. Match detail includes goal kicks, and the seeded comparison records exits by cause.

v1.145 adds ground through balls into space and short one-twos around a pressing defender. The developer lab includes two short scenarios and match-detail attempt and completion totals. Ball exits, deflections and restart frequency remain the main match-stat priority. Ground through-ball reception also needs another pass after one completion from 17 attempts across 12 matched games.

v1.144 improves the choice and reception of ground passes and the selection and placement of open-play shots. The developer report compares both versions on held-out 90-minute fixtures and records match totals alongside the 1998/99 scoring reference. The sample improved goals, shots and pass completion. Stoppages are the next priority because the 12 fixtures averaged 84.1 minutes of live play and produced just one throw-in and one corner. Examine how the ball leaves play before further changes to passing tempo or scoring.

v1.143 measures possession length, turnover locations and quick attacks following clearances. Carriers take more time when free of immediate pressure, and defenders can bring down high balls when they have time and sufficient control. Use the new full-match observations to check the balance of open-play chances and target the next round of tuning. Highlights remain a developer-lab milestone before career integration.

v1.142 adds a full-match developer test with a half-time break and a fast-forward control that stops for key incidents and decisions. In-match tactical drafts require Apply plan. Substitutions during restart setup preserve the existing award and countdown. Next, use this full-match path to measure possession length, turnover location and repeated attacks, then compare highlights with normal playback at the same intervention times. Career integration remains a later milestone.

v1.141 continues balance work in the developer lab. It repairs indiscriminate condition drain, separates defensive spacing from attacking support, adds physically reachable ground-pass interception targets, gives defenders a choice to stay on their feet, distinguishes clean tackles from short moving loose-ball pokes, and makes keeper contact difficulty depend on timing and stretch. Fictional tier shifts are ±6 rather than ±10 across attributes, reducing compounded extremes. Three direct tests support mobile review. Fair forced-injury contact now returns immediately from the action step, preserving the injury decision stop. No career integration or public-release preparation is indicated.

Eighty-one mirrored pairs, new mechanics/condition fixtures and existing match/rules/tactics/bench checks pass. Six matched continuous 90-minute diagnostics per build record goals 5.17→1.50, shots 43.50→41.17, passing attempts 1389.67→1784.50 and completion 64.0%→56.3%. Twenty matched ten-minute passages record goals 0.80→0.25, shots 6.45→4.30 and completion 63.9%→56.2%. Scoring improves but passing volume/completion moves in the wrong direction; this is not full-match calibration.

Twelve further continuous diagnostics use two regression seeds and two additional seeds: four even games, plus eight elite/lower mismatches. The stronger side wins seven mismatches and loses one 0–1 despite dominating shots. Stronger-side shot counts remain 43–74. The even games end 1–1, 0–1, 3–1 and 0–0. Active outfield condition ends 39.0–89.8% and keepers 96.5–97.9%, with no active player at the floor in that sample. Time in play remains 76.5–85.9 minutes, and some foul totals are low. These are fictional diagnostics, not historically validated matches or seasons.

Next balance priority: possession length, pass selection/retention and contact/stoppage incidence; reduce repeated low-value shot cycles by improving the play rather than applying quotas. Inspect routine-versus-difficult shot origins and rebounds, both mismatch orientations and wider even-team samples. Highlights/presentation remains the next larger area after statistical stability is convincing. Keep historical squad/kit mapping and career consequences behind that gate.

v1.140 is the first balance/time pass after injury and bench work. Actual restarts now consume seeded retrieval/setup time, with a short initial kickoff. The phone UI shows a countdown and Skip setup; Next action crosses the entire scheduled wait. Both use normal incremental stepping; injury decisions still freeze time. Match detail/export distinguish active and stopped time. Defenders recover between tackle attempts and react to reachable shot lanes according to anticipation and physical movement. These are prototype design choices, not measured historical constants. No career integration or public-release preparation is indicated.

Six matched continuous 90-minute diagnostics per build record goals 6.00→5.17, shots 49.83→43.50, passing attempts 1533.17→1389.67 and completion 65.3%→64.0%. Twenty matched ten-minute comparisons record goals 0.75→0.80, shots 6.80→6.45 and completion 62.2%→63.9%; the goal improvement does not hold in every sample. Six additional 90-minute held-out tests include an even-side 0–9 and elite-versus-lower scores of 9–0, 17–0 and 18–0. Effective playing time still ranges 68.5–80.2 minutes in that set. This is **not a calibrated match engine**. Strength results establish directional separation only; scorelines, box fouls/penalties, chance quality, passing volume and stoppage incidence remain unresolved. Do not move into career matches or claim realistic seasons on this evidence.

Immediate next balance work: inspect shot and penalty origins, defensive recovery/box behaviour and possession turnover; compare wider even-side seeds and both mismatch orientations. Improve causes, with no forced scores, shot quotas or artificial stoppages. Preserve reaction/skill differences and open counterattacks. Highlights/presentation remains the next larger work area after statistical stability is convincing. Restart setup currently uses static positions; detailed setup movement, halftime and calibrated added time remain planned.

v1.139 adds forced-off contact injuries, rare fatigue/exertion-based non-contact injuries, manager injury decisions and a five-player named lab bench with up to three substitutions. Changes queue for a stoppage; injured players leave participation; replacements keep unique numbers/identities and their own attributes. Goalkeeper injury has reserve/emergency options, and ten-player continuation works. The clock waits for a Blue forced-injury decision; Red and headless diagnostic injuries are managed automatically. Four direct review scenarios support testing. This remains lab work, not career integration or public-release preparation.

Seventy-two mirrored pairs and twelve restored injury passages pass, alongside explicit decision-clock, bench, queue/cancellation, no-re-entry, no-dismissal-replacement, three-change and keeper tests. Six continuous 90-minute diagnostics all finish, including an automatic injury replacement. Scoring/chance/pass-volume and injury frequencies still need calibration; this does not establish realistic full matches or seasons.

v1.138 adds outfield-carrier challenge judgement, direct free kicks with basic wall/shot or pass choices, penalties and rejected appeals, advantage/recalled advantage, bookings/second yellows/dismissals, and temporary contact knocks. Dismissed shirts stop participating. Penalties, red cards and Blue knocks pause playback with an explanation. Six controlled demos are available. This is lab work, not career integration or public-release preparation.

The first contact-rule pass does not implement all foul types, goalkeeper challenges, handball, persistent-infringement cautions, forced-off/non-contact injuries, substitutes, discipline carry-over or complete referee judgement. Advantage is currently offered for minor uncarded fouls only. Serious injuries and substitution decisions remain a separate batch. Injury/knock risk comes from contact force/condition, not the card.

Validation: sixty mirrored pairs and eighteen restored incident-demo passages pass. Twenty matched ten-minute comparisons record goals 0.55→0.85, shots 6.65→7.2 and completion 63.8%→64.1%. Six continuous 90-minute stress passages record goals 4.33→5.5, shots 44.83→46.83 and passing attempts 1518.8→1513.7. New set-piece scoring and overall chance/pass volume still need calibration; these are not realistic season/full-match results. No outcome quotas or post-hoc score changes are used.

v1.137 updates the start-screen composition: full-viewport background, menu over the image in both orientations, readable separate portrait logo, touch-sized controls and safe-area spacing. The requested delivery baseline is now v1.131 onwards; the new Update is checked over v1.131–v1.136. The separate retro typography/button redesign remains for later. No match-engine behaviour changes in v1.137, and no public-release preparation is indicated.

v1.136 adds patient/context-aware carrier movement, earlier decisions under pressure, passing options evaluated by receiver space/lane/arrival margin, safer recycling/switch choices, midfield screening and more selective headed shots. Three build-up situations and a folded Build-up decisions explanation support phone testing. No full-match/career integration or public-release preparation is indicated.

Twenty matched ten-minute comparisons: v1.135 averaged 1.15 goals, 10.8 shots and 71.4% completion; v1.136 averages 0.55 goals, 6.65 shots and 63.8%. Six matched continuous 90-minute stress passages per build: goals 8.17→4.33, shots 83.33→44.83, passing attempts 983.8→1518.8, completion 69.1%→65.3%. Scoring/chance frequency and passing volume still need calibration. Continuous passages omit halftime, complete stoppages/fouls and substitutions; these are diagnostics, not historical match/season validation. No quotas, forced winners or post-hoc score adjustments apply.

Forty-two rotated/team-swapped three-minute pairs match core event ledgers and stats with positional error below 0.000000001m. Forty-eight tactical/profile recovery passages remain free of a twelve-second quiet stall; long-passage maximum quiet time is four seconds. Existing keeper, rules/support, delivery/aerial, strength and navigation checks pass.

Confirmed live checkpoint: v1.132. v1.141 is the latest prepared build; v1.133–v1.141 are not yet confirmed uploaded.

v1.135 retains keeper angle coverage/reflex delay, handling-based held/parried saves, moving rebounds with release-time offside, deeper defensive targets, blocked-lane shooting and loose-ball priority repair. The three keeper/box tests remain available.

v1.134 retains the movement/cover pass: three fullback policies, coordinated midfield cover/opposite-fullback tuck-in, runner tracking, recovery runs, independent acceleration/agility, direction-symmetry fixes and delayed-receipt accounting. Four controlled fullback situations remain available.

v1.133 adds visible underhit, overhit and off-target deliveries influenced by passing, technique, distance, pressure and energy; dedicated lofted outfield passes; early/byline crosses and cutbacks; receiver anticipation delay; landing-zone defenders/keeper reactions; basic attribute-driven aerial contests, headed shots and clearances. Five direct delivery tests, folded statistics and 2× default playback support phone testing. No career integration or public-release preparation is indicated.

v1.132 adds the match foundations pass: long keeper distribution, distinct support angles, teammate target separation, ability-driven first touches, release-time offside on received balls, indirect free kicks after flags, throw-ins, corners and goal kicks with the 1998 penalty-area exit restriction. Five direct starting tests are available in the lab. v1.132 is the confirmed live checkpoint; the lab remains experimental, not public-release preparation. Normal career simulation is unchanged.

## Agreed match-engine sequence
1. Phone-test v1.136 build-up and existing keeper/cover/delivery tests. Review tempo, pressure decisions, safe back passes/switches, screens and heading choices. Continue full-session chance/pass-volume calibration and skill/tactical comparisons. In ninety three-minute strength controls, stronger sides score 34–0 with 238–4 shots across sixty mismatches (24 wins, 36 draws, no losses); equal-tier results are Blue 4 wins, Red 3, 23 draws. Short samples do not establish season/full-match realism. Do not force scores or passing totals.
2. Consolidate post-v1.139 balance: set-piece/score/chance/pass volume and injury rates across broader seeds and skill/tactical setups. Review manager injury decisions and replacement choices on phones. Continue broader foul/keeper/handball offences, persistent fouling and delayed cautions. Injuries are still match-only prototype consequences, without diagnoses, recovery weeks or career medical effects. Research each competition's nominated bench and disciplinary rules before career integration; five named substitutes are the current lab fixture, not a universal competition claim.
3. Match presentation and time: one incremental underlying simulation/event ledger; Key Highlights (mobile default), Extended Highlights and Full Match. Readable action with modest playback speed; fewer passages for quicker completion. Between passages, advance the clock and update compact stats, text incidents and evidence-based tactical observations. Pause for tactics and important decisions; changes affect only future simulation. Do not precompute an unchangeable final result or invent stats to hit targets. Validate viewing-mode/seed equivalence and intervention behaviour.
4. Better defensive organisation, shot selection by angle/pressure/keeper position, passes/first touches, transition roles, tiredness and more complete aerial contests/animations. Validate scoring/chance frequencies and strength gaps across longer sessions; three-minute results cannot be extrapolated into 90-minute or season realism.
5. Referee judgement and media: occasional genuinely marginal offside decisions, with possible errors and no reversal. Build interviews from actual consequential match incidents: disagree, agree, did not see, move on. Responses can affect squad/supporter sentiment, disciplinary attention and manager rivalries. Do not invent controversies or imply the manager has perfect knowledge. Existing career media tools are separate from this future spatial-match link.

## Management depth direction
Prioritise the mobile Streamlined flow and optional advanced panels/delegation rather than expanding two distinct interfaces. Retain the existing In-depth mode pending a deliberate review; no removal, conversion or save-mode change in v1.136. Both modes continue to use the existing career simulation.

## Later retro visual pass
User request, 17 November: revisit typography, text treatment and buttons for a more retro look. Defer visual changes until the match foundations are stronger. Explore a coherent late-1990s style, readable mobile text, clear pressed/selected/disabled states and comfortable touch targets. Prepare options for review before changing the whole interface. No redesign applied in v1.136.

## Team kits at career integration
Use the selected clubs' kit colours/patterns and squad numbers, with keeper contrast and away-kit clash handling. The lab still uses fictional Blue/Red XIs. This mapping has not been implemented yet.

## Permanent historical constraint
No VAR in CLUBLINE 99, in any season or mode: no review flow, video-check event, VAR text, replay adjudication or later overturning of decisions. The referee and assistants make the on-field decisions. Visual highlights can show play; they never become an officiating review.

## Earlier prepared builds

v1.131 adds separate fictional strength tiers for both lab XIs and handling/reflex-based goalkeeping. Across 120 ten-minute mismatch passages: stronger side 112 wins, 6 draws, 2 losses; shots 1725–382, goals 391–45. Equal-tier controls showed Blue 29 wins, Red 12, 19 draws over 60 passages. Prioritise equal-side symmetry, realistic chance/scoring rates and pass reception before historical squad mapping or career integration. These are prototype passages, not full-match or season calibration. Prepared for testing only, not public-release preparation.

v1.130 fixes a reproduced loose-ball stall at 2:30, moves optional audio out of startup and adds dribbling decisions based on attributes and space. Confirm the user-reported frozen position against the pending screenshot and assess phone opening/performance. This remains experimental lab work, not public-release preparation.

v1.129 extends the isolated match lab with four editable plans, attribute-based suitability, fictional squad profiles, individual movement instructions and more flexible support/transition movement. Review these on a phone before further rule/season integration. Upload archives omit historic notes/tests/tools; a separate Development archive retains them. This is still experimental work, not public-release preparation.

v1.128 adds the isolated Developer · Match test shortcut and a deterministic three-minute possession/spatial prototype. The next match-work priority is user feedback on movement, ball readability and mobile performance, followed by possession/pass/shot tuning and missing rules. The normal career engine is unchanged. This is an experimental prepared build, not public-release preparation.

v1.127 brings the stadium arrows into the preview frame following the supplied mobile sketch: roof above, stand left/right and material below. The larger preview and folded section map fit at 320px and 390px browser viewport widths. Physical phone/PWA interaction remains to be confirmed. This is a prepared build; publication is not automatic.

v1.126 refines the uploaded v1.125 checkpoint: multi-section stadium arrows, longer new structural quotes, gentler ambient details, requested-only calendar policies, quiet advancement and a true Stop action that clears the target. Existing paid projects retain their opening dates. Physical-device listening and narrow-screen checks remain outstanding. The build is prepared for review, not published.

v1.125 adds a continuous light recorded traffic floor, UI clicks, three date-simulation policies with recaps, the compact section-first stadium builder, 40 historical starting managers under the existing names toggle, and named passages during matches. Bounded actual-handler journeys and a desktop browser run cover the new flows. Physical-phone listening and narrow-screen interaction still need feedback. Starting-manager research remains to be extended to lower English and European clubs.

v1.124 unifies four-week cash forecasts across the full finance screen, Streamlined budget and transfer previews. It distinguishes the four-payroll allowance from the full operating forecast and shows weeks of regular bills covered. Two additional Scottish careers (83 managed matches, 27 save/backup checkpoints) and 20 controlled five-division transitions extend the reliability evidence; rates remain unchanged. The user subsequently confirmed uploading v1.125 as the checkpoint.

v1.123 integrates 31 edited clips from 22 approved recorded sources. Background sounds follow the current screen; goals, saves and match whistles follow newly displayed events. Both-mode real-engine event tests and desktop controls/training navigation are covered. Next audio work is in-game listening on phones and mix refinement, not a return to the rejected synthesized palette.

v1.122 withdraws the rejected v1.121 synthesized sound palette. The approved catalogue is empty; ambience controls are unavailable. Next audio step: audition a couple of real recorded candidates using the FIFA Soccer Manager reference for screen context. See AUDIO-REVIEW.md.

v1.121 adds a first synthesized ambience palette: sparse ordinary-day clips, a soft matchday crowd bed, context changes and fades, independent volume/mute controls, menu-only music by default, and offline media ranges. Timing/codec/cache checks and desktop control persistence are covered; physical-device listening and further palette tuning remain.

v1.120 adds connected Scottish ground approaches, grass outside the current stadium footprint, construction-aware path clearance, clearer scaffolds and low-stand floodlight framing. Coverage now includes all 56 Scottish defaults and active-work variants in source-render checks; a new browser journey remains outstanding.

Scottish surroundings repaired in v1.119.0: five shared SVG districts now place buildings in road-free plots, with the stadium reserve protected. Aberdeen and four other default stadium scenes checked as assembled source renders. Individual real-world neighbourhood recreations and a broader browser/site-layout pass remain future work.

Implemented: manager/media responses and follow-ups, personal rivalry context, history-aware questions, squad succession and youth opportunity reviews, tactical match timelines, buyer/seller safeguards and annual AI funds, saved stadium blueprints and separate paid phases, active works and project history, searchable league news, the 14/30-day match-week planner, consistent wage obligations across financial screens, generated-player identity repair, the read-only Season stories view, and stadium comparison/section-state review.

v1.116 exercises three careers over two seasons each with optional transfers, loans, renewals and youth decisions, alongside fee-ledger and save checks. This is bounded interaction/accounting evidence; extreme spending, all clubs and all promotion/relegation paths remain outside the tested scope. Desktop browser checks confirm loan payroll consistency and repaired fictional identities. v1.115 retains the construction-to-match browser journey; two separately paid stadium phases remain verified in both modes at code level.

## Next larger batches
1. Match presentation and balance: review and improve the v1.128 isolated spatial prototype before integration; retain the existing career engine and its named passages until the new model is ready. Calibrate managed and background scores across many seeds. The v1.125 background-score diagnostic finds Premier scoring somewhat high; it does not establish full historical realism. See MATCH-VIEW-PLAN.md.
2. Extend browser coverage to the full In-depth journey and more club/site layouts. Two separately paid phases are now covered in the Streamlined browser journey; physical Android and real offline upgrades remain outstanding.
3. Extend career balance coverage to more divisions, aggressive spending and promotion/relegation paths. Preserve the new mixed-choice career checks and avoid changing rates solely to fit one strategy.
4. Expand the new recorded Season stories with further distinct achievements and longer-running manager narratives, retaining explicit source context and optional/no-comment press choices.
5. Further stadium-detail polish and broader visual coverage, retaining site/capacity/booking safeguards and separate confirmation of each paid phase.
6. Audio listening pass: assess the v1.123 recorded excerpts and mix on real phones and through full matches. Tune levels, loop seam, intervals and screen transitions from feedback. Retain a default intro theme, followed by quieter ambient, atmospheric main-game music/sound because prominent tracks distract. Preserve source credits, event-triggered reactions, no replay on reload, no reaction queues in fast simulation, and the withdrawn synthesized-palette block.
7. Pending public-release checkpoint: review names, branding, databases, artwork/music and other asset/code licences using current guidance. See RELEASE-PLANNING.md. This is not yet a release candidate or public-release preparation milestone.

## Release cadence
Group related changes and their verification into coherent larger batches. Avoid one release per small panel or wording change. Preserve existing careers and stable save keys. Do not publish automatically.
